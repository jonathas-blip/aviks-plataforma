-- AVIKs — Migration: conquistas com moedas, presença diária com bônus semanal e vários esportes.
--
-- 1) workout_profiles.sports: a pessoa pode praticar mais de um esporte (sport = o principal).
--    O kit grátis continua sendo só o do primeiro esporte escolhido (free_kit).
-- 2) achievement_claims: moedas resgatadas por conquista. A lista de conquistas e o valor de cada
--    uma ficam no código (src/lib/gamificacao/conquistas.ts); o servidor só registra conquistas
--    que já foram atingidas.
-- 3) daily_checkins: presença do dia na plataforma. Uma semana (segunda a domingo) com presença
--    nos 7 dias rende um bônus, crescente a cada semana perfeita seguida (weekly_bonus).
-- O saldo (star_balance) passa a somar estudo + treinos + conquistas + bônus semanais.

alter table public.workout_profiles add column sports text[] not null default '{}';
update public.workout_profiles set sports = array[sport] where sports = '{}';

create table public.achievement_claims (
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  badge_id   text not null check (badge_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  coins      integer not null check (coins between 0 and 1000),
  claimed_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create table public.daily_checkins (
  user_id      uuid not null references auth.users (id) on delete cascade default auth.uid(),
  checkin_date date not null,
  created_at   timestamptz not null default now(),
  primary key (user_id, checkin_date)
);

create table public.weekly_bonus (
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  week_start date not null check (extract(isodow from week_start) = 1),  -- sempre uma segunda-feira
  coins      integer not null check (coins between 0 and 1000),
  claimed_at timestamptz not null default now(),
  primary key (user_id, week_start)
);

alter table public.achievement_claims enable row level security;
alter table public.daily_checkins     enable row level security;
alter table public.weekly_bonus       enable row level security;

-- Registros de recompensa: a pessoa vê e registra os próprios; não altera nem apaga.
create policy "conquistas: ver" on public.achievement_claims for select using (user_id = auth.uid());
create policy "conquistas: resgatar" on public.achievement_claims for insert with check (user_id = auth.uid());
create policy "presenca: ver" on public.daily_checkins for select using (user_id = auth.uid());
create policy "presenca: registrar" on public.daily_checkins for insert with check (user_id = auth.uid());
create policy "bonus-semanal: ver" on public.weekly_bonus for select using (user_id = auth.uid());
create policy "bonus-semanal: coletar" on public.weekly_bonus for insert with check (user_id = auth.uid());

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
  w as (select (count(*) * public.workout_coins())::int as v from public.workout_checkins where user_id = auth.uid()),
  a as (select coalesce(sum(coins), 0)::int as v from public.achievement_claims where user_id = auth.uid()),
  b as (select coalesce(sum(coins), 0)::int as v from public.weekly_bonus where user_id = auth.uid()),
  s as (select coalesce(sum(price), 0)::int as v from public.avatar_purchases where user_id = auth.uid())
  select e.v + w.v + a.v + b.v, s.v, e.v + w.v + a.v + b.v - s.v from e, w, a, b, s;
$$;

grant execute on function public.star_balance() to educacao_app;
