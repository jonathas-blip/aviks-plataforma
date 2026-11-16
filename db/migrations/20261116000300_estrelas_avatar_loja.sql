-- AVIKs — Migration: calendário de estrelas, avatar e lojinha.
--
-- Estrela do dia (derivada de study_assignments, sem tabela própria):
--   4 seções concluídas = ouro (10 moedas) · 3 = prata (6) · 2 = bronze (3) · 1 = azul (1).
-- Saldo = moedas ganhas − preço pago nas compras. O catálogo de itens fica no código
-- (src/lib/gamificacao/catalogo.ts); o banco guarda o avatar, as compras e o preço pago.

create or replace function public.star_coins(p_done integer)
returns integer
language sql
immutable
as $$
  select case when p_done >= 4 then 10 when p_done = 3 then 6 when p_done = 2 then 3 when p_done = 1 then 1 else 0 end;
$$;

create table public.avatars (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  base       text not null default 'homem' check (base in ('homem', 'mulher')),
  skin       text not null default 'media' check (skin in ('clara', 'media', 'morena', 'escura')),
  equipped   jsonb not null default '{}'::jsonb,  -- {"cabeca": "gorro-noel", "roupa": "...", "acessorio": "...", "fundo": "..."}
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger avatars_updated_at before update on public.avatars
  for each row execute function public.set_updated_at();

create table public.avatar_purchases (
  user_id      uuid not null references auth.users (id) on delete cascade default auth.uid(),
  item_slug    text not null check (item_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  price        integer not null check (price >= 0),
  purchased_at timestamptz not null default now(),
  primary key (user_id, item_slug)
);

alter table public.avatars          enable row level security;
alter table public.avatar_purchases enable row level security;

create policy "avatar: próprio" on public.avatars for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Compras: a pessoa vê e registra as próprias; não altera nem apaga (o saldo depende delas).
create policy "compras: próprias" on public.avatar_purchases for select using (user_id = auth.uid());
create policy "compras: registrar" on public.avatar_purchases for insert with check (user_id = auth.uid());

-- Moedas ganhas, gastas e saldo da pessoa conectada.
create or replace function public.star_balance()
returns table (earned integer, spent integer, balance integer)
language sql
stable
security invoker
as $$
  with days as (
    select count(*) filter (where completed_at is not null)::int as done
    from public.study_assignments where user_id = auth.uid()
    group by study_date
  ),
  e as (select coalesce(sum(public.star_coins(done)), 0)::int as v from days),
  s as (select coalesce(sum(price), 0)::int as v from public.avatar_purchases where user_id = auth.uid())
  select e.v, s.v, e.v - s.v from e, s;
$$;

grant execute on function public.star_coins(integer) to educacao_app;
grant execute on function public.star_balance() to educacao_app;
