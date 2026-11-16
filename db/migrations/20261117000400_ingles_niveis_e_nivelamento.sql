-- AVIKs — Migration: Aviks English, curso completo por níveis (docs/curso-ingles.md).
--
-- 1) As aulas de inglês passam a ser numeradas por nível: sequencia = nível × 1000 + aula.
--    As aulas 1–47 já publicadas viram o início do Nível 3 (3001–3047). O histórico das pessoas
--    aponta para o id da aula, então ninguém perde o lugar.
-- 2) english_enrollment: resultado do teste de nivelamento e o ponto de entrada no curso.

update public.study_contents set sequence = sequence + 3000 where area = 'idiomas' and sequence < 1000;

create table public.english_enrollment (
  user_id        uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  level          integer not null check (level between 1 and 7),
  start_sequence integer not null check (start_sequence > 0),
  score          integer check (score between 0 and 100),
  method         text not null default 'teste' check (method in ('teste', 'iniciante')),
  placed_at      timestamptz not null default now()
);

alter table public.english_enrollment enable row level security;

create policy "nivelamento: próprio" on public.english_enrollment for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
