-- AVIKs — Migration: Leitura Diária.
--
-- A pessoa cadastra o livro que está lendo (capa buscada no Open Library, quando houver),
-- define a meta diária de páginas (sugestão: 10) e registra quantas páginas leu em cada dia.
-- Dia com a meta cumprida = estrela de leitura (2 Vicoins, ver public.reading_coins).
-- Livros concluídos formam a lista de leituras do ano.

create table public.reading_books (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title        text not null check (length(title) between 1 and 200),
  author       text check (length(author) <= 200),
  cover_url    text check (cover_url ~ '^https://'),
  total_pages  integer check (total_pages between 1 and 10000),
  daily_goal   integer not null default 10 check (daily_goal between 1 and 500),
  status       text not null default 'lendo' check (status in ('lendo', 'concluido', 'pausado')),
  started_at   date not null default current_date,
  finished_at  date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index reading_books_user on public.reading_books (user_id, status);

create trigger reading_books_updated_at before update on public.reading_books
  for each row execute function public.set_updated_at();

create table public.reading_logs (
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  log_date   date not null,
  book_id    uuid not null references public.reading_books (id) on delete cascade,
  pages      integer not null check (pages between 0 and 1000),
  goal       integer not null check (goal between 1 and 500), -- meta vigente no dia (para a estrela)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, log_date, book_id)
);

create trigger reading_logs_updated_at before update on public.reading_logs
  for each row execute function public.set_updated_at();

alter table public.reading_books enable row level security;
alter table public.reading_logs  enable row level security;

create policy "leitura-livros: próprios" on public.reading_books for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "leitura-registros: próprios" on public.reading_logs for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.reading_coins()
returns integer
language sql
immutable
as $$ select 2 $$;

-- Saldo: estudo + treinos + leitura (dias com a meta cumprida) + conquistas + bônus semanais − compras.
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

grant execute on function public.reading_coins() to educacao_app;
grant execute on function public.star_balance() to educacao_app;
