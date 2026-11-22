-- Nome único do Vicks, busca de amigos pelo nome, presentes entre amigos e caixa de mensagens (sino).

-- ---------------------------------------------------------------------------
-- Nome do Vicks (único, sem diferenciar maiúsculas)
-- ---------------------------------------------------------------------------
create table if not exists public.vicks_names (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  name       text not null check (char_length(name) between 2 and 20 and name ~ '^[[:alnum:]À-ÿ ._-]+$'),
  created_at timestamptz not null default now()
);
create unique index if not exists vicks_names_unique on public.vicks_names (lower(name));
alter table public.vicks_names enable row level security;
drop policy if exists "nome do vicks: próprio" on public.vicks_names;
create policy "nome do vicks: próprio" on public.vicks_names for select using (user_id = auth.uid());
grant select on public.vicks_names to educacao_app;

-- Dar ou trocar o nome (devolve 'ok', 'repetido' ou 'invalido').
create or replace function public.vicks_set_name(p_name text)
returns text
language plpgsql volatile security definer set search_path = public as $$
declare n text := regexp_replace(trim(p_name), '\s+', ' ', 'g');
begin
  if auth.uid() is null or n is null or char_length(n) not between 2 and 20 or n !~ '^[[:alnum:]À-ÿ ._-]+$' then return 'invalido'; end if;
  if exists (select 1 from public.vicks_names where lower(name) = lower(n) and user_id <> auth.uid()) then return 'repetido'; end if;
  insert into public.vicks_names (user_id, name) values (auth.uid(), n)
    on conflict (user_id) do update set name = excluded.name;
  return 'ok';
exception when unique_violation then return 'repetido';
end $$;

-- O nome já está em uso? (para avisar enquanto a pessoa digita)
create or replace function public.vicks_name_taken(p_name text)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.vicks_names where lower(name) = lower(regexp_replace(trim(p_name), '\s+', ' ', 'g')) and user_id <> auth.uid());
$$;

-- Busca de amigos: pelo nome do Vicks ou da pessoa, com semelhança (começo do nome primeiro).
create or replace function public.friend_search(p_term text)
returns table (user_id uuid, vicks_name text, full_name text, base text, hair text, color text, hair_color text, equipped jsonb, relation text)
language plpgsql stable security definer set search_path = public as $$
declare t text := lower(trim(p_term)); me uuid := auth.uid();
begin
  if me is null or char_length(t) < 2 then return; end if;
  return query
  select u.id, vn.name, coalesce(p.full_name, split_part(u.email, '@', 1)),
    av.base::text, av.hair::text, av.color::text, av.hair_color::text, av.equipped::jsonb,
    coalesce((select case when f.status = 'aceita' then 'amigo' when f.requester = me then 'enviado' else 'recebido' end
              from public.friendships f where least(f.requester, f.addressee) = least(me, u.id) and greatest(f.requester, f.addressee) = greatest(me, u.id)), 'nenhuma')
  from auth.users u
  join public.vicks_names vn on vn.user_id = u.id
  left join public.profiles p on p.id = u.id
  left join public.avatars av on av.user_id = u.id
  where u.id <> me and u.disabled_at is null
    and (lower(vn.name) like '%' || t || '%' or lower(coalesce(p.full_name, '')) like '%' || t || '%'
         or lower(vn.name) like left(t, 3) || '%')
  order by (lower(vn.name) = t) desc, (lower(vn.name) like t || '%') desc, (lower(coalesce(p.full_name, '')) like t || '%') desc, vn.name
  limit 20;
end $$;

-- ---------------------------------------------------------------------------
-- Caixa de mensagens (sino)
-- ---------------------------------------------------------------------------
create table if not exists public.inbox_messages (
  id            bigint generated always as identity primary key,
  recipient     uuid not null references auth.users (id) on delete cascade,
  sender        uuid references auth.users (id) on delete set null,
  kind          text not null check (kind in ('mensagem', 'presente', 'amizade', 'sistema')),
  title         text not null check (char_length(title) <= 120),
  body          text check (char_length(body) <= 1000),
  gift_id       bigint,
  friendship_id bigint,
  created_at    timestamptz not null default now(),
  read_at       timestamptz
);
create index if not exists inbox_recipient_idx on public.inbox_messages (recipient, created_at desc);
alter table public.inbox_messages enable row level security;
drop policy if exists "mensagens: as minhas" on public.inbox_messages;
create policy "mensagens: as minhas" on public.inbox_messages for select using (recipient = auth.uid());
drop policy if exists "mensagens: marcar lida" on public.inbox_messages;
create policy "mensagens: marcar lida" on public.inbox_messages for update using (recipient = auth.uid()) with check (recipient = auth.uid());
grant select, update (read_at) on public.inbox_messages to educacao_app;

-- ---------------------------------------------------------------------------
-- Presentes
-- ---------------------------------------------------------------------------
create table if not exists public.gifts (
  id         bigint generated always as identity primary key,
  sender     uuid not null references auth.users (id) on delete cascade,
  recipient  uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('vicoins', 'item')),
  coins      integer not null default 0 check (coins between 0 and 200),  -- Vicoins enviados (kind vicoins)
  item_slug  text check (item_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  cost       integer not null check (cost between 1 and 500),            -- quanto saiu do saldo de quem mandou
  message    text check (char_length(message) <= 300),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  check (sender <> recipient)
);
create index if not exists gifts_recipient_idx on public.gifts (recipient, created_at desc);
create index if not exists gifts_sender_idx on public.gifts (sender, created_at desc);
alter table public.gifts enable row level security;
drop policy if exists "presentes: enviados ou recebidos" on public.gifts;
create policy "presentes: enviados ou recebidos" on public.gifts for select using (auth.uid() in (sender, recipient));
grant select on public.gifts to educacao_app;

create or replace function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.friendships f where f.status = 'aceita'
    and least(f.requester, f.addressee) = least(a, b) and greatest(f.requester, f.addressee) = greatest(a, b));
$$;
revoke all on function public.are_friends(uuid, uuid) from public;

-- Mandar presente (o preço do item vem do catálogo, validado pelo servidor do app).
-- Devolve 'ok', 'nao_amigo', 'sem_saldo', 'ja_tem', 'limite' ou 'invalido'.
create or replace function public.gift_send(p_to uuid, p_kind text, p_coins int, p_item text, p_price int, p_message text)
returns text
language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid(); custo int; saldo int; g bigint; quem text; oque text;
begin
  if me is null or p_to is null or p_to = me then return 'invalido'; end if;
  if not public.are_friends(me, p_to) then return 'nao_amigo'; end if;
  if (select count(*) from public.gifts where sender = me and created_at > now() - interval '24 hours') >= 10 then return 'limite'; end if;
  if p_kind = 'vicoins' then
    if p_coins is null or p_coins not between 1 and 200 then return 'invalido'; end if;
    custo := p_coins;
  elsif p_kind = 'item' then
    if p_item is null or p_price is null or p_price not between 1 and 500 then return 'invalido'; end if;
    if exists (select 1 from public.avatar_purchases where user_id = p_to and item_slug = p_item)
       or exists (select 1 from public.gifts where recipient = p_to and item_slug = p_item and claimed_at is null) then return 'ja_tem'; end if;
    custo := p_price;
  else
    return 'invalido';
  end if;
  select balance into saldo from public.star_balance();
  if saldo < custo then return 'sem_saldo'; end if;
  insert into public.gifts (sender, recipient, kind, coins, item_slug, cost, message)
    values (me, p_to, p_kind, case when p_kind = 'vicoins' then p_coins else 0 end, case when p_kind = 'item' then p_item end, custo, nullif(trim(p_message), ''))
    returning id into g;
  select coalesce(vn.name, coalesce(p.full_name, 'Um amigo')) into quem
    from auth.users u left join public.vicks_names vn on vn.user_id = u.id left join public.profiles p on p.id = u.id where u.id = me;
  oque := case when p_kind = 'vicoins' then p_coins || ' Vicoins' else 'uma roupinha para o seu Vicks' end;
  insert into public.inbox_messages (recipient, sender, kind, title, body, gift_id)
    values (p_to, me, 'presente', '🎁 ' || quem || ' te mandou ' || oque || '!', nullif(trim(p_message), ''), g);
  return 'ok';
end $$;

-- Abrir (resgatar) um presente recebido: Vicoins entram no saldo; item vai para o armário.
create or replace function public.gift_claim(p_gift bigint)
returns text
language plpgsql volatile security definer set search_path = public as $$
declare g public.gifts;
begin
  select * into g from public.gifts where id = p_gift and recipient = auth.uid() for update;
  if g.id is null then return 'invalido'; end if;
  if g.claimed_at is not null then return 'ja_aberto'; end if;
  update public.gifts set claimed_at = now() where id = g.id;
  if g.kind = 'item' then
    insert into public.avatar_purchases (user_id, item_slug, price) values (g.recipient, g.item_slug, 0) on conflict do nothing;
  end if;
  update public.inbox_messages set read_at = coalesce(read_at, now()) where gift_id = g.id and recipient = g.recipient;
  return 'ok';
end $$;

-- Mensagem curta para um amigo (vai para a caixa dele).
create or replace function public.message_send(p_to uuid, p_body text)
returns text
language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid(); b text := trim(p_body); quem text;
begin
  if me is null or b is null or char_length(b) not between 1 and 1000 then return 'invalido'; end if;
  if not public.are_friends(me, p_to) then return 'nao_amigo'; end if;
  if (select count(*) from public.inbox_messages where sender = me and kind = 'mensagem' and created_at > now() - interval '1 hour') >= 20 then return 'limite'; end if;
  select coalesce(vn.name, coalesce(p.full_name, 'Um amigo')) into quem
    from auth.users u left join public.vicks_names vn on vn.user_id = u.id left join public.profiles p on p.id = u.id where u.id = me;
  insert into public.inbox_messages (recipient, sender, kind, title, body) values (p_to, me, 'mensagem', '💬 Mensagem de ' || quem, b);
  return 'ok';
end $$;

-- Avisos de amizade na caixa: pedido recebido e pedido aceito.
create or replace function public.inbox_friendship()
returns trigger
language plpgsql security definer set search_path = public as $$
declare quem text;
begin
  if tg_op = 'INSERT' and new.status = 'pendente' then
    select coalesce(vn.name, coalesce(p.full_name, 'Alguém')) || coalesce(' (' || p.full_name || ')', '') into quem
      from auth.users u left join public.vicks_names vn on vn.user_id = u.id left join public.profiles p on p.id = u.id where u.id = new.requester;
    insert into public.inbox_messages (recipient, sender, kind, title, body, friendship_id)
      values (new.addressee, new.requester, 'amizade', '🤝 ' || quem || ' quer ser seu amigo', 'Aceite em Amigos para começarem uma parceria de estudos.', new.id);
  elsif tg_op = 'UPDATE' and new.status = 'aceita' and old.status <> 'aceita' then
    select coalesce(vn.name, coalesce(p.full_name, 'Seu amigo')) into quem
      from auth.users u left join public.vicks_names vn on vn.user_id = u.id left join public.profiles p on p.id = u.id where u.id = new.addressee;
    insert into public.inbox_messages (recipient, sender, kind, title, body, friendship_id)
      values (new.requester, new.addressee, 'amizade', '🎉 ' || quem || ' aceitou sua amizade!', 'Vocês ganharam Vicoins. Estudem no mesmo dia para fazer a parceria crescer.', new.id);
  end if;
  return new;
end $$;
drop trigger if exists friendships_inbox on public.friendships;
create trigger friendships_inbox after insert or update on public.friendships for each row execute function public.inbox_friendship();

revoke all on function public.vicks_set_name(text), public.vicks_name_taken(text), public.friend_search(text),
  public.gift_send(uuid, text, int, text, int, text), public.gift_claim(bigint), public.message_send(uuid, text) from public;
grant execute on function public.vicks_set_name(text), public.vicks_name_taken(text), public.friend_search(text),
  public.gift_send(uuid, text, int, text, int, text), public.gift_claim(bigint), public.message_send(uuid, text) to educacao_app;

-- Saldo: + presentes de Vicoins abertos; − presentes mandados.
create or replace function public.star_balance()
returns table (earned integer, spent integer, balance integer)
language sql
stable
security invoker
as $$
  with e as (select coalesce(sum(public.star_coins(done)), 0)::int as v from public.day_stars()),
  w as (select (count(*) * public.workout_coins())::int as v from public.workout_checkins where user_id = auth.uid()),
  r as (
    select (count(*) * public.reading_coins())::int as v from (
      select log_date from public.reading_logs where user_id = auth.uid()
      group by log_date having sum(pages) >= max(goal)
    ) d
  ),
  a as (select coalesce(sum(coins), 0)::int as v from public.achievement_claims where user_id = auth.uid()),
  b as (select coalesce(sum(coins), 0)::int as v from public.weekly_bonus where user_id = auth.uid()),
  c as (select (coalesce((select sum(coins) from public.vicks_care_rewards where user_id = auth.uid()), 0)
              + coalesce((select sum(coins) from public.vicks_play_rewards where user_id = auth.uid()), 0)
              + coalesce((select sum(coins) from public.friend_rewards where user_id = auth.uid()), 0)
              + coalesce((select sum(coins) from public.gifts where recipient = auth.uid() and kind = 'vicoins' and claimed_at is not null), 0))::int as v),
  s as (
    select (coalesce((select sum(price) from public.avatar_purchases where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.course_switches where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.vicks_uses where user_id = auth.uid()), 0)
          + coalesce((select sum(cost) from public.gifts where sender = auth.uid()), 0))::int as v
  )
  select e.v + w.v + r.v + a.v + b.v + c.v, s.v, e.v + w.v + r.v + a.v + b.v + c.v - s.v from e, w, r, a, b, c, s;
$$;
grant execute on function public.star_balance() to educacao_app;
