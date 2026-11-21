-- AVIKs — Brincar com o Vicks rende 2 Vicoins, uma vez por dia (a primeira brincadeira do dia, em São Paulo).

create table if not exists public.vicks_play_rewards (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  day     date not null,
  coins   integer not null check (coins between 0 and 10),
  primary key (user_id, day)
);

alter table public.vicks_play_rewards enable row level security;
drop policy if exists "vicks-brincar: próprio" on public.vicks_play_rewards;
create policy "vicks-brincar: próprio" on public.vicks_play_rewards for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert on public.vicks_play_rewards to educacao_app;

-- Saldo: ganhos (+ prêmios do cuidado e da brincadeira do dia) − compras − trocas de curso − comidas e remédios.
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
              + coalesce((select sum(coins) from public.vicks_play_rewards where user_id = auth.uid()), 0))::int as v),
  s as (
    select (coalesce((select sum(price) from public.avatar_purchases where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.course_switches where user_id = auth.uid()), 0)
          + coalesce((select sum(price) from public.vicks_uses where user_id = auth.uid()), 0))::int as v
  )
  select e.v + w.v + r.v + a.v + b.v + c.v, s.v, e.v + w.v + r.v + a.v + b.v + c.v - s.v from e, w, r, a, b, c, s;
$$;

grant execute on function public.star_balance() to educacao_app;
