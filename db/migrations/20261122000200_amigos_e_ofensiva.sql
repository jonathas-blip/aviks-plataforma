-- Amigos dentro da plataforma e ofensiva em dupla (como no Duolingo).
-- Amizade: um convida (por e-mail ou pelo link de convite) e o outro aceita.
-- Ofensiva: dias seguidos em que OS DOIS fizeram algo da rotina (estudo concluído, treino ou leitura).
-- Prêmios em Vicoins: 5 por amizade aceita e 5/10/20/40 ao chegar a 3/7/14/30 dias de ofensiva.

create table if not exists public.friendships (
  id           bigint generated always as identity primary key,
  requester    uuid not null references auth.users (id) on delete cascade,
  addressee    uuid not null references auth.users (id) on delete cascade,
  status       text not null default 'pendente' check (status in ('pendente', 'aceita')),
  created_at   timestamptz not null default now(),
  accepted_at  timestamptz,
  check (requester <> addressee)
);
create unique index if not exists friendships_pair_idx on public.friendships (least(requester, addressee), greatest(requester, addressee));
alter table public.friendships enable row level security;
drop policy if exists "amizades: as minhas" on public.friendships;
create policy "amizades: as minhas" on public.friendships for select using (auth.uid() in (requester, addressee));
grant select on public.friendships to educacao_app;

create table if not exists public.friend_rewards (
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('amizade', 'ofensiva')),
  ref        text not null,
  coins      integer not null check (coins between 0 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, ref)
);
alter table public.friend_rewards enable row level security;
drop policy if exists "prêmios de amigos: próprio" on public.friend_rewards;
create policy "prêmios de amigos: próprio" on public.friend_rewards for select using (user_id = auth.uid());
grant select on public.friend_rewards to educacao_app;

-- Dias em que a pessoa fez algo da rotina (horário de São Paulo).
create or replace function public.active_days(p_user uuid, p_from date)
returns table (day date)
language sql stable security definer set search_path = public as $$
  select study_date from public.study_assignments where user_id = p_user and completed_at is not null and study_date >= p_from
  union select checkin_date from public.workout_checkins where user_id = p_user and checkin_date >= p_from
  union select log_date from public.reading_logs where user_id = p_user and log_date >= p_from;
$$;
revoke all on function public.active_days(uuid, date) from public;

-- Ofensiva da dupla: dias seguidos com os dois ativos, terminando hoje (ou ontem, se hoje ainda falta alguém).
create or replace function public.friend_streak(a uuid, b uuid)
returns table (streak int, started date, both_today boolean)
language plpgsql stable security definer set search_path = public as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  d date;
  n int := 0;
  inicio date := null;
  ambos boolean;
begin
  create temp table if not exists _dias (u int, day date) on commit drop;
  delete from _dias;
  insert into _dias select 1, x.day from public.active_days(a, hoje - 400) x;
  insert into _dias select 2, x.day from public.active_days(b, hoje - 400) x;
  ambos := exists (select 1 from _dias where u = 1 and day = hoje) and exists (select 1 from _dias where u = 2 and day = hoje);
  d := case when ambos then hoje else hoje - 1 end;
  loop
    exit when not (exists (select 1 from _dias where u = 1 and day = d) and exists (select 1 from _dias where u = 2 and day = d));
    n := n + 1; inicio := d; d := d - 1;
  end loop;
  return query select n, inicio, ambos;
end $$;
revoke all on function public.friend_streak(uuid, uuid) from public;

-- Procura alguém pelo e-mail exato (para convidar). Não lista usuários.
create or replace function public.friend_find(p_email text)
returns table (user_id uuid, full_name text)
language sql stable security definer set search_path = public as $$
  select u.id, coalesce(p.full_name, split_part(u.email, '@', 1))
  from auth.users u left join public.profiles p on p.id = u.id
  where u.email = lower(trim(p_email)) and u.id <> auth.uid() and u.disabled_at is null;
$$;

-- Nome de quem mandou o link de convite (para a tela "Fulano quer ser seu amigo").
create or replace function public.friend_name(p_user uuid)
returns text
language sql stable security definer set search_path = public as $$
  select coalesce(p.full_name, split_part(u.email, '@', 1)) from auth.users u left join public.profiles p on p.id = u.id
  where u.id = p_user and u.disabled_at is null;
$$;

-- Convidar: cria o pedido; se a outra pessoa já tinha convidado, vira amizade na hora.
create or replace function public.friend_request(p_user uuid)
returns text
language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid(); f public.friendships;
begin
  if me is null or p_user is null or p_user = me then return 'invalido'; end if;
  if not exists (select 1 from auth.users where id = p_user and disabled_at is null) then return 'invalido'; end if;
  select * into f from public.friendships where least(requester, addressee) = least(me, p_user) and greatest(requester, addressee) = greatest(me, p_user);
  if f.id is null then
    insert into public.friendships (requester, addressee) values (me, p_user);
    return 'enviado';
  elsif f.status = 'aceita' then
    return 'ja_amigos';
  elsif f.addressee = me then
    update public.friendships set status = 'aceita', accepted_at = now() where id = f.id;
    return 'aceita';
  end if;
  return 'ja_enviado';
end $$;

-- Aceitar ou recusar um pedido recebido; desfazer amizade ou cancelar pedido enviado.
create or replace function public.friend_respond(p_id bigint, p_accept boolean)
returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if p_accept then
    update public.friendships set status = 'aceita', accepted_at = now() where id = p_id and addressee = auth.uid() and status = 'pendente';
  else
    delete from public.friendships where id = p_id and auth.uid() in (requester, addressee);
  end if;
end $$;

-- Lista de amigos e pedidos, com o Vicks, o que cada um faz e a ofensiva. Também entrega os prêmios devidos.
create or replace function public.friends_overview()
returns table (
  friendship_id bigint, kind text, friend_id uuid, full_name text,
  base text, hair text, color text, hair_color text, equipped jsonb,
  course_slug text, language text, lang_level smallint, min_cursos int, min_idiomas int,
  done_today int, last_active date, streak int, both_today boolean, since timestamptz
)
language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid(); r record; s record; m int; c int; hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if me is null then return; end if;
  -- Prêmios: amizade aceita e marcos da ofensiva (uma vez por sequência).
  for r in select f.id, case when f.requester = me then f.addressee else f.requester end as fid
           from public.friendships f where f.status = 'aceita' and me in (f.requester, f.addressee) loop
    insert into public.friend_rewards (user_id, kind, ref, coins) values (me, 'amizade', r.fid::text, 5) on conflict do nothing;
    select * into s from public.friend_streak(me, r.fid);
    foreach m in array array[3, 7, 14, 30] loop
      if s.streak >= m then
        c := case m when 3 then 5 when 7 then 10 when 14 then 20 else 40 end;
        insert into public.friend_rewards (user_id, kind, ref, coins)
          values (me, 'ofensiva', r.fid::text || ':' || s.started::text || ':' || m, c) on conflict do nothing;
      end if;
    end loop;
  end loop;

  return query
  select f.id,
    case when f.status = 'aceita' then 'amigo' when f.addressee = me then 'recebido' else 'enviado' end,
    o.id, coalesce(p.full_name, split_part(o.email, '@', 1)),
    av.base::text, av.hair::text, av.color::text, av.hair_color::text, av.equipped::jsonb,
    sp.course_slug, sp.language,
    (select e.level::smallint from public.english_enrollment e where e.user_id = o.id and e.language = coalesce(sp.language, 'ingles')),
    sp.financeiro_minutes::int, sp.idiomas_minutes::int,
    (select count(*)::int from public.study_assignments a where a.user_id = o.id and a.study_date = hoje and a.completed_at is not null),
    (select max(x.day) from public.active_days(o.id, hoje - 60) x),
    case when f.status = 'aceita' then (select st.streak from public.friend_streak(me, o.id) st) else 0 end,
    case when f.status = 'aceita' then (select st.both_today from public.friend_streak(me, o.id) st) else false end,
    coalesce(f.accepted_at, f.created_at)
  from public.friendships f
  join auth.users o on o.id = case when f.requester = me then f.addressee else f.requester end
  left join public.profiles p on p.id = o.id
  left join public.avatars av on av.user_id = o.id
  left join public.study_plans sp on sp.user_id = o.id
  where me in (f.requester, f.addressee)
  order by (f.status = 'aceita') , f.created_at desc;
end $$;

revoke all on function public.friend_find(text) from public;
revoke all on function public.friend_name(uuid) from public;
revoke all on function public.friend_request(uuid) from public;
revoke all on function public.friend_respond(bigint, boolean) from public;
revoke all on function public.friends_overview() from public;
grant execute on function public.friend_find(text), public.friend_name(uuid), public.friend_request(uuid),
  public.friend_respond(bigint, boolean), public.friends_overview() to educacao_app;

-- Saldo de Vicoins passa a somar os prêmios de amigos.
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
              + coalesce((select sum(coins) from public.friend_rewards where user_id = auth.uid()), 0))::int as v),
  s as (
    select (coalesce((select sum(price) from public.avatar_purchases where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.course_switches where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.vicks_uses where user_id = auth.uid()), 0))::int as v
  )
  select e.v + w.v + r.v + a.v + b.v + c.v, s.v, e.v + w.v + r.v + a.v + b.v + c.v - s.v from e, w, r, a, b, c, s;
$$;
grant execute on function public.star_balance() to educacao_app;
