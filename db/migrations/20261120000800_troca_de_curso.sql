-- AVIKs — Migration: trocar de curso custa Vicoins.
--
-- A pessoa faz um curso por vez. Trocar o curso em andamento por outro guarda o progresso (cada curso retoma de
-- onde parou) e custa Vicoins, para incentivar a concluir o que começou. Cada troca fica registrada aqui e
-- entra no saldo como gasto.

create table public.course_switches (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  from_course text not null,
  to_course   text not null,
  price       integer not null check (price >= 0),
  created_at  timestamptz not null default now()
);
create index course_switches_user on public.course_switches (user_id);

alter table public.course_switches enable row level security;
create policy "troca-de-curso: própria" on public.course_switches for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Saldo: estrelas do dia + treinos + leitura + conquistas + bônus semanais − compras − trocas de curso.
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
          + coalesce((select sum(price) from public.course_switches where user_id = auth.uid()), 0))::int as v
  )
  select e.v + w.v + r.v + a.v + b.v, s.v, e.v + w.v + r.v + a.v + b.v - s.v from e, w, r, a, b, s;
$$;

grant execute on function public.star_balance() to educacao_app;
