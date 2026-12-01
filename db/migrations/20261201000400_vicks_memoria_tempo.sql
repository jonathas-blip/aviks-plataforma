-- AVIKs — Jogo da memória com relógio: recorde de velocidade (menor tempo para achar os 6 pares; no empate, menos
-- jogadas) e ranking entre todos (só o primeiro nome).

create table if not exists public.vicks_memory_records (
  user_id      uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  best_seconds integer not null check (best_seconds between 1 and 3600),
  best_moves   integer not null check (best_moves between 6 and 500),
  games        integer not null default 0,
  updated_at   timestamptz not null default now()
);

alter table public.vicks_memory_records enable row level security;
drop policy if exists "memoria-recorde: próprio" on public.vicks_memory_records;
create policy "memoria-recorde: próprio" on public.vicks_memory_records for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.vicks_memory_records to educacao_app;

create or replace function public.vicks_memory_ranking()
returns table (pos integer, nome text, best_seconds integer, best_moves integer, is_me boolean)
language sql
stable
security definer
set search_path = public
as $$
  select (row_number() over (order by r.best_seconds, r.best_moves, r.updated_at))::int,
         coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Tutor'),
         r.best_seconds, r.best_moves, r.user_id = auth.uid()
    from public.vicks_memory_records r
    left join public.profiles p on p.id = r.user_id
   order by r.best_seconds, r.best_moves, r.updated_at
   limit 10;
$$;

grant execute on function public.vicks_memory_ranking() to educacao_app;
