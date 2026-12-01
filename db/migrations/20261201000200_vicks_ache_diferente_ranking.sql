-- AVIKs — "Ache o diferente" vira desafio sem fim: cada acerto aumenta a grade, deixa a peça trocada mais discreta e
-- encurta o tempo. Acaba quando o tempo da rodada esgota ou no 3º erro. Recorde = rodada mais alta (e, no empate,
-- o menor tempo total); ranking entre todos (só o primeiro nome).

create table if not exists public.vicks_odd_records (
  user_id      uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  best_level   integer not null default 0 check (best_level between 0 and 500),
  best_seconds integer not null default 0 check (best_seconds between 0 and 3600),
  games        integer not null default 0,
  updated_at   timestamptz not null default now()
);

alter table public.vicks_odd_records enable row level security;
drop policy if exists "diferente-recorde: próprio" on public.vicks_odd_records;
create policy "diferente-recorde: próprio" on public.vicks_odd_records for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.vicks_odd_records to educacao_app;

create or replace function public.vicks_odd_ranking()
returns table (pos integer, nome text, best_level integer, best_seconds integer, is_me boolean)
language sql
stable
security definer
set search_path = public
as $$
  select (row_number() over (order by r.best_level desc, r.best_seconds, r.updated_at))::int,
         coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Tutor'),
         r.best_level, r.best_seconds, r.user_id = auth.uid()
    from public.vicks_odd_records r
    left join public.profiles p on p.id = r.user_id
   where r.best_level > 0
   order by r.best_level desc, r.best_seconds, r.updated_at
   limit 10;
$$;

grant execute on function public.vicks_odd_ranking() to educacao_app;
