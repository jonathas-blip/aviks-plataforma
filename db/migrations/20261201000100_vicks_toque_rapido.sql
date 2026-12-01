-- AVIKs — Toque rápido (substitui a Chuva de frutas): coisas boas caem cada vez mais rápido; tocar numa bomba
-- acaba o jogo, deixar 3 coisas boas caírem também. Recorde de pontos de cada pessoa e ranking entre todos
-- (só o primeiro nome). A tabela da chuva de frutas fica guardada, sem uso.

create table if not exists public.vicks_tap_records (
  user_id      uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  best_score   integer not null default 0 check (best_score between 0 and 5000),
  best_seconds integer not null default 0 check (best_seconds between 0 and 3600),
  games        integer not null default 0,
  updated_at   timestamptz not null default now()
);

alter table public.vicks_tap_records enable row level security;
drop policy if exists "toque-recorde: próprio" on public.vicks_tap_records;
create policy "toque-recorde: próprio" on public.vicks_tap_records for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.vicks_tap_records to educacao_app;

-- Ranking: os 10 maiores placares, com o primeiro nome (sem e-mail), marcando a própria linha.
create or replace function public.vicks_tap_ranking()
returns table (pos integer, nome text, best_score integer, best_seconds integer, is_me boolean)
language sql
stable
security definer
set search_path = public
as $$
  select (row_number() over (order by r.best_score desc, r.best_seconds, r.updated_at))::int,
         coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Tutor'),
         r.best_score, r.best_seconds, r.user_id = auth.uid()
    from public.vicks_tap_records r
    left join public.profiles p on p.id = r.user_id
   where r.best_score > 0
   order by r.best_score desc, r.best_seconds, r.updated_at
   limit 10;
$$;

grant execute on function public.vicks_tap_ranking() to educacao_app;
