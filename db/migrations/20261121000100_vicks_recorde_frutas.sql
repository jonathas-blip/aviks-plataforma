-- AVIKs — Chuva de frutas vira desafio: 3 pedras e acabou. Guarda o recorde de tempo de cada pessoa e mostra o
-- ranking entre todos (só o primeiro nome) para gerar competição entre amigos.

create table if not exists public.vicks_catch_records (
  user_id      uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  best_seconds integer not null default 0 check (best_seconds between 0 and 3600),
  best_fruits  integer not null default 0 check (best_fruits between 0 and 2000),
  games        integer not null default 0,
  updated_at   timestamptz not null default now()
);

alter table public.vicks_catch_records enable row level security;
drop policy if exists "vicks-recorde: próprio" on public.vicks_catch_records;
create policy "vicks-recorde: próprio" on public.vicks_catch_records for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.vicks_catch_records to educacao_app;

-- Ranking: os 10 maiores tempos, com o primeiro nome (sem e-mail), marcando a própria linha.
create or replace function public.vicks_catch_ranking()
returns table (pos integer, nome text, best_seconds integer, best_fruits integer, is_me boolean)
language sql
stable
security definer
set search_path = public
as $$
  select (row_number() over (order by r.best_seconds desc, r.best_fruits desc, r.updated_at))::int,
         coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Tutor'),
         r.best_seconds, r.best_fruits, r.user_id = auth.uid()
    from public.vicks_catch_records r
    left join public.profiles p on p.id = r.user_id
   where r.best_seconds > 0
   order by r.best_seconds desc, r.best_fruits desc, r.updated_at
   limit 10;
$$;

grant execute on function public.vicks_catch_ranking() to educacao_app;
