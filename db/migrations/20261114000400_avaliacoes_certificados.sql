-- AVIKs — Migration 004: Avaliações e certificados (estrutura P1; telas virão na fase P1).

create table public.assessments (
  id            uuid primary key default gen_random_uuid(),
  course_id     uuid references public.courses (id) on delete cascade,
  module_id     uuid references public.modules (id) on delete cascade,
  lesson_id     uuid references public.lessons (id) on delete cascade,
  title         text not null,
  instructions  text,
  passing_score integer not null default 70 check (passing_score between 0 and 100),
  status        public.content_status not null default 'rascunho',
  approved_at   timestamptz,
  approved_by   uuid references auth.users (id) on delete set null,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint assessments_single_scope check (num_nonnulls(course_id, module_id, lesson_id) = 1)
);

create table public.questions (
  id            uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  position      integer not null check (position > 0),
  prompt        text not null,
  explanation   text,
  created_at    timestamptz not null default now(),
  unique (assessment_id, position)
);

create table public.question_options (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  position    integer not null check (position > 0),
  text        text not null,
  is_correct  boolean not null default false,
  unique (question_id, position)
);

create table public.assessment_attempts (
  id            uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade default auth.uid(),
  answers       jsonb not null default '{}'::jsonb,
  score         integer check (score between 0 and 100),
  passed        boolean,
  started_at    timestamptz not null default now(),
  submitted_at  timestamptz
);

create index attempts_user_idx on public.assessment_attempts (user_id, assessment_id);

-- Certificado interno de curso livre (sem equivalência a graduação/pós).
create table public.certificates (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  course_id  uuid references public.courses (id) on delete restrict,
  track_id   uuid references public.tracks (id) on delete restrict,
  code       text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  issued_at  timestamptz not null default now(),
  issued_by  uuid references auth.users (id) on delete set null,
  constraint certificates_single_scope check (num_nonnulls(course_id, track_id) = 1)
);

create trigger assessments_updated_at before update on public.assessments
  for each row execute function public.set_updated_at();
create trigger assessments_status_flow before insert or update of status on public.assessments
  for each row execute function public.check_content_status_transition();

alter table public.assessments         enable row level security;
alter table public.questions           enable row level security;
alter table public.question_options    enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.certificates        enable row level security;

create policy "avaliações: publicadas ou equipe" on public.assessments for select
  using (status = 'publicado' or public.is_staff());
create policy "avaliações: equipe escreve" on public.assessments for all
  using (public.is_staff()) with check (public.is_staff());

create policy "questões: avaliação publicada ou equipe" on public.questions for select
  using (public.is_staff() or exists (
    select 1 from public.assessments a where a.id = assessment_id and a.status = 'publicado'));
create policy "questões: equipe escreve" on public.questions for all
  using (public.is_staff()) with check (public.is_staff());

create policy "alternativas: avaliação publicada ou equipe" on public.question_options for select
  using (public.is_staff() or exists (
    select 1 from public.questions q join public.assessments a on a.id = q.assessment_id
    where q.id = question_id and a.status = 'publicado'));
create policy "alternativas: equipe escreve" on public.question_options for all
  using (public.is_staff()) with check (public.is_staff());

-- O gabarito (is_correct) não pode ser lido pelo aluno: privilégio por coluna.
-- A correção será feita no servidor (função security definer) na fase P1.
revoke select on public.question_options from educacao_app;
grant select (id, question_id, position, text) on public.question_options to educacao_app;

create policy "tentativas: próprias ou equipe" on public.assessment_attempts for select
  using (user_id = auth.uid() or public.is_staff());
create policy "tentativas: aluno inicia" on public.assessment_attempts for insert
  with check (user_id = auth.uid() and score is null and passed is null and submitted_at is null);
-- Envio e correção: função de servidor na fase P1 (o aluno não grava a própria nota).
-- Equipe também não lê is_correct pelo cliente; o painel P1 usará função security definer.

create policy "certificados: próprios ou equipe" on public.certificates for select
  using (user_id = auth.uid() or public.is_staff());
create policy "certificados: admin emite" on public.certificates for all
  using (public.is_admin()) with check (public.is_admin());
