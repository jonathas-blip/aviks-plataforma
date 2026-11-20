-- AVIKs — Migration: treino e leitura também geram a estrela azul de participação.
--
-- O dia vale pelas seções de estudo concluídas (1 = azul, 2 = bronze, 3 = prata, 4+ = ouro).
-- A partir de agora, um dia com check-in de treino ou com a meta de leitura cumprida vale no mínimo 1 (estrela azul),
-- mesmo sem seção de estudo. As estrelas verdes de treino e de leitura continuam rendendo os seus Vicoins à parte.

create or replace function public.day_stars()
returns table (day date, done integer)
language sql
stable
security invoker
as $$
  with s as (
    select study_date as day, count(*) filter (where completed_at is not null)::int as n
    from public.study_assignments where user_id = auth.uid() group by study_date
  ),
  x as (
    select checkin_date as day from public.workout_checkins where user_id = auth.uid()
    union
    select log_date from public.reading_logs where user_id = auth.uid()
      group by log_date having sum(pages) >= max(goal)
  )
  select coalesce(s.day, x.day), greatest(coalesce(s.n, 0), case when x.day is not null then 1 else 0 end)
  from s full join x on x.day = s.day;
$$;

grant execute on function public.day_stars() to educacao_app;

-- Saldo: estrelas do dia (estudo + participação) + treinos + leitura + conquistas + bônus semanais − compras.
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
  s as (select coalesce(sum(price), 0)::int as v from public.avatar_purchases where user_id = auth.uid())
  select e.v + w.v + r.v + a.v + b.v, s.v, e.v + w.v + r.v + a.v + b.v - s.v from e, w, r, a, b, s;
$$;

grant execute on function public.star_balance() to educacao_app;
