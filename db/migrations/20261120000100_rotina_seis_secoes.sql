-- AVIKs — Migration: rotina com 6 seções e tempo disponível.
--
-- Esporte e Leitura Diária passam a ser seções da rotina, ao lado de Financeiro, News, Bíblia e Inglês.
-- No primeiro acesso a pessoa informa quanto tempo tem por dia (available_minutes) e escolhe as seções
-- que cabem nesse tempo, sem baixar do mínimo de cada uma (src/lib/rotina.ts).

alter table public.study_plans
  add column esporte_minutes   smallint not null default 0 check (esporte_minutes between 0 and 240),
  add column leitura_minutes   smallint not null default 0 check (leitura_minutes between 0 and 240),
  add column available_minutes smallint check (available_minutes between 10 and 720);

alter table public.study_plans drop constraint study_plans_some_time;
alter table public.study_plans add constraint study_plans_some_time check (
  financeiro_minutes + news_minutes + espiritualidade_minutes + idiomas_minutes + esporte_minutes + leitura_minutes > 0);

-- Quem já usa treinos ou a leitura continua vendo essas seções no painel.
update public.study_plans p set esporte_minutes = 30
  where exists (select 1 from public.workout_profiles w where w.user_id = p.user_id);
update public.study_plans p set leitura_minutes = 15
  where exists (select 1 from public.reading_books b where b.user_id = p.user_id and b.status = 'lendo');
