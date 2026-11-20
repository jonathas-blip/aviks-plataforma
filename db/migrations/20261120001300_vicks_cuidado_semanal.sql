-- AVIKs — Migration: brincadeiras contam nas conquistas e o cuidado com o Vicks vira nota semanal premiada.
--
-- vicks_state.play_count: partidas jogadas (chute a gol e chuva de frutas).
-- vicks_care_days: bem-estar do Vicks somado hora a hora (dia de São Paulo); nota da semana = soma / horas.
-- vicks_care_rewards: prêmio resgatado por semana (segunda-feira de início), até 10 Vicoins.

alter table public.vicks_state add column if not exists play_count integer not null default 0;

create table if not exists public.vicks_care_days (
  user_id  uuid not null references auth.users (id) on delete cascade,
  day      date not null,
  hours    numeric(8, 3) not null default 0,
  score_sum numeric(12, 3) not null default 0,
  primary key (user_id, day)
);

create table if not exists public.vicks_care_rewards (
  user_id    uuid not null references auth.users (id) on delete cascade,
  week_start date not null,
  score      integer not null check (score between 0 and 100),
  coins      integer not null check (coins between 0 and 10),
  claimed_at timestamptz not null default now(),
  primary key (user_id, week_start)
);

alter table public.vicks_care_days enable row level security;
alter table public.vicks_care_rewards enable row level security;
drop policy if exists "vicks-cuidado: próprio" on public.vicks_care_days;
create policy "vicks-cuidado: próprio" on public.vicks_care_days for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "vicks-premio: próprio" on public.vicks_care_rewards;
create policy "vicks-premio: próprio" on public.vicks_care_rewards for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.vicks_care_days to educacao_app;
grant select, insert on public.vicks_care_rewards to educacao_app;

-- Saldo: ganhos (+ prêmios semanais do cuidado) − compras − trocas de curso − comidas e remédios do Vicks.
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
  c as (select coalesce(sum(coins), 0)::int as v from public.vicks_care_rewards where user_id = auth.uid()),
  s as (
    select (coalesce((select sum(price) from public.avatar_purchases where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.course_switches where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.vicks_uses where user_id = auth.uid()), 0))::int as v
  )
  select e.v + w.v + r.v + a.v + b.v + c.v, s.v, e.v + w.v + r.v + a.v + b.v + c.v - s.v from e, w, r, a, b, c, s;
$$;

grant execute on function public.star_balance() to educacao_app;
