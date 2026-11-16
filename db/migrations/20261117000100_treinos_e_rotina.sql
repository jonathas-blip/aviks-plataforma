-- AVIKs — Migration: o app vira "Aviks Gestão de Rotina".
--
-- 1) A trilha passa a se chamar "Formação de CFO" (um curso com 14 módulos).
-- 2) Módulo de treinos: a pessoa escolhe a modalidade e faz um check-in por dia em que treinar.
--    Cada check-in vale uma estrela verde = 3 moedas (somadas ao saldo de star_balance).
--    Ao escolher a modalidade pela primeira vez, a pessoa ganha o kit do Vicks daquele esporte
--    (registrado em avatar_purchases com preço 0). O catálogo de modalidades e kits fica no código
--    (src/lib/gamificacao/treinos.ts).

update public.tracks set title = 'Formação de CFO' where slug = 'formacao-executiva';

create table public.workout_profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  sport      text not null check (sport ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  free_kit   text check (free_kit ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),  -- kit grátis já entregue (só uma vez)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger workout_profiles_updated_at before update on public.workout_profiles
  for each row execute function public.set_updated_at();

create table public.workout_checkins (
  user_id      uuid not null references auth.users (id) on delete cascade default auth.uid(),
  checkin_date date not null,
  sport        text not null check (sport ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at   timestamptz not null default now(),
  primary key (user_id, checkin_date)
);

alter table public.workout_profiles enable row level security;
alter table public.workout_checkins enable row level security;

create policy "treino-perfil: próprio" on public.workout_profiles for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "treino-checkin: ver" on public.workout_checkins for select using (user_id = auth.uid());
create policy "treino-checkin: registrar" on public.workout_checkins for insert with check (user_id = auth.uid());
create policy "treino-checkin: desfazer" on public.workout_checkins for delete using (user_id = auth.uid());

create or replace function public.workout_coins()
returns integer
language sql
immutable
as $$ select 3 $$;

-- Saldo agora soma as estrelas do estudo (ouro, prata, bronze, azul) e as estrelas verdes dos treinos.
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
  s as (select coalesce(sum(price), 0)::int as v from public.avatar_purchases where user_id = auth.uid())
  select e.v + w.v, s.v, e.v + w.v - s.v from e, w, s;
$$;

grant execute on function public.workout_coins() to educacao_app;
grant execute on function public.star_balance() to educacao_app;
