-- AVIKs — Migration: Vicks bichinho virtual.
--
-- Barras de 0 a 100 (fome, energia, alegria, saúde) gravadas no último cuidado; o app calcula o estado atual
-- pelas horas que passaram (src/lib/gamificacao/pet.ts). Comidas do mercado e remédios da farmácia custam
-- Vicoins e entram no saldo como gasto.

create table public.vicks_state (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  fome       numeric(5, 1) not null default 80 check (fome between 0 and 100),
  energia    numeric(5, 1) not null default 80 check (energia between 0 and 100),
  alegria    numeric(5, 1) not null default 80 check (alegria between 0 and 100),
  saude      numeric(5, 1) not null default 100 check (saude between 0 and 100),
  sleeping   boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.vicks_uses (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  item_slug  text not null,
  price      integer not null check (price >= 0),
  created_at timestamptz not null default now()
);
create index vicks_uses_user on public.vicks_uses (user_id);

alter table public.vicks_state enable row level security;
alter table public.vicks_uses  enable row level security;
create policy "vicks-estado: próprio" on public.vicks_state for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "vicks-consumo: próprio" on public.vicks_uses for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Saldo: ganhos − compras da loja − trocas de curso − comidas e remédios do Vicks.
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
  s as (
    select (coalesce((select sum(price) from public.avatar_purchases where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.course_switches where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.vicks_uses where user_id = auth.uid()), 0))::int as v
  )
  select e.v + w.v + r.v + a.v + b.v, s.v, e.v + w.v + r.v + a.v + b.v - s.v from e, w, r, a, b, s;
$$;

grant execute on function public.star_balance() to educacao_app;
