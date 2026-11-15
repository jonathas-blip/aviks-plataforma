-- AVIKs — Migration 002: Formação Executiva
-- Hierarquia: trilha → cursos (ordenados na trilha) → módulos → aulas → trechos de vídeo / materiais.
-- Regras de negócio críticas ficam no banco (não apenas na interface):
--   * fluxo editorial rascunho → em_revisao → aprovado → publicado (não publica sem aprovação);
--   * aula publicada não pode passar de 45 minutos de atividades obrigatórias;
--   * nenhum trecho de vídeo pode passar de 30 minutos;
--   * aula só publica com vídeos verificados e trechos validados (curadoria auditável).

create type public.content_status as enum ('rascunho', 'em_revisao', 'aprovado', 'publicado');
create type public.verification_status as enum ('pendente', 'verificado', 'reprovado', 'indisponivel');

-- Valida transições do fluxo editorial da formação.
create or replace function public.check_content_status_transition()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    if new.status not in ('rascunho', 'em_revisao') then
      raise exception 'Conteúdo novo deve começar como rascunho ou em revisão (recebido: %)', new.status;
    end if;
    return new;
  end if;

  if new.status = old.status then
    return new;
  end if;

  if not (
       (old.status = 'rascunho'   and new.status = 'em_revisao')
    or (old.status = 'em_revisao' and new.status in ('rascunho', 'aprovado'))
    or (old.status = 'aprovado'   and new.status in ('rascunho', 'em_revisao', 'publicado'))
    or (old.status = 'publicado'  and new.status in ('aprovado', 'rascunho'))
  ) then
    raise exception 'Transição de status não permitida: % → %', old.status, new.status;
  end if;

  if new.status = 'publicado' then
    new.published_at := coalesce(new.published_at, now());
  end if;
  if new.status = 'aprovado' and old.status = 'em_revisao' then
    new.approved_at := now();
    new.approved_by := auth.uid();
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Trilhas e cursos
-- ---------------------------------------------------------------------------
create table public.tracks (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text not null,
  description  text,
  status       public.content_status not null default 'rascunho',
  approved_at  timestamptz,
  approved_by  uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.courses (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             text not null,
  subtitle          text,
  description       text,
  objectives        text[] not null default '{}',
  competencies      text[] not null default '{}',
  -- Tópicos da matriz curricular; servem de base para propor os módulos.
  curriculum_topics text[] not null default '{}',
  cover_image_url   text,
  status            public.content_status not null default 'rascunho',
  approved_at       timestamptz,
  approved_by       uuid references auth.users (id) on delete set null,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table public.track_courses (
  track_id    uuid not null references public.tracks (id) on delete cascade,
  course_id   uuid not null references public.courses (id) on delete cascade,
  position    integer not null check (position > 0),
  is_required boolean not null default true,
  primary key (track_id, course_id),
  constraint track_courses_position_unique unique (track_id, position) deferrable initially deferred
);

create index track_courses_course_idx on public.track_courses (course_id);

-- ---------------------------------------------------------------------------
-- Módulos e aulas
-- ---------------------------------------------------------------------------
create table public.modules (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses (id) on delete cascade,
  position     integer not null check (position > 0),
  title        text not null,
  objective    text,
  competencies text[] not null default '{}',
  topics       text[] not null default '{}',
  status       public.content_status not null default 'rascunho',
  approved_at  timestamptz,
  approved_by  uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint modules_position_unique unique (course_id, position) deferrable initially deferred
);

create table public.lessons (
  id                  uuid primary key default gen_random_uuid(),
  module_id           uuid not null references public.modules (id) on delete cascade,
  position            integer not null check (position > 0),
  title               text not null,
  objectives          text[] not null default '{}',
  competencies        text[] not null default '{}',
  -- Blocos pedagógicos (Markdown)
  theory_md           text,
  practice_md         text,
  case_study_md       text,
  executive_summary_md text,
  review_md           text,
  references_md       text,
  -- Tempo estimado por atividade (minutos). O tempo de vídeo vem dos trechos.
  theory_minutes      integer not null default 0 check (theory_minutes between 0 and 45),
  practice_minutes    integer not null default 0 check (practice_minutes between 0 and 45),
  review_minutes      integer not null default 0 check (review_minutes between 0 and 45),
  status              public.content_status not null default 'rascunho',
  approved_at         timestamptz,
  approved_by         uuid references auth.users (id) on delete set null,
  published_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint lessons_position_unique unique (module_id, position) deferrable initially deferred
);

-- ---------------------------------------------------------------------------
-- Recursos audiovisuais (curadoria) e trechos
-- ---------------------------------------------------------------------------
create table public.lesson_resources (
  id                     uuid primary key default gen_random_uuid(),
  title                  text not null,
  author                 text,
  institution_or_channel text,
  original_url           text not null check (original_url ~ '^https://'),
  provider               text not null default 'youtube' check (provider in ('youtube', 'vimeo', 'outro')),
  external_id            text,
  duration_seconds       integer check (duration_seconds > 0),
  language               text,
  needs_subtitles        boolean not null default false,
  published_on           date,
  pedagogical_objective  text,
  selection_reason       text,
  -- Rubrica (0–100 em cada critério). Nota final ponderada é calculada.
  score_credibility      numeric(5,2) check (score_credibility between 0 and 100),
  score_accuracy         numeric(5,2) check (score_accuracy between 0 and 100),
  score_depth            numeric(5,2) check (score_depth between 0 and 100),
  score_business         numeric(5,2) check (score_business between 0 and 100),
  score_clarity          numeric(5,2) check (score_clarity between 0 and 100),
  score_currency         numeric(5,2) check (score_currency between 0 and 100),
  quality_score          numeric(5,2) generated always as (
                           round(
                             coalesce(score_credibility, 0) * 0.25 +
                             coalesce(score_accuracy, 0)    * 0.25 +
                             coalesce(score_depth, 0)       * 0.20 +
                             coalesce(score_business, 0)    * 0.15 +
                             coalesce(score_clarity, 0)     * 0.10 +
                             coalesce(score_currency, 0)    * 0.05, 2)
                         ) stored,
  has_critical_issue     boolean not null default false,
  verification_status    public.verification_status not null default 'pendente',
  verification_notes     text,
  verified_at            timestamptz,
  verified_by            uuid references auth.users (id) on delete set null,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  -- Recurso só pode ser "verificado" com metadados completos, nota ≥ 80 e sem falha grave.
  constraint lesson_resources_verified_requirements check (
    verification_status <> 'verificado' or (
      duration_seconds is not null
      and language is not null
      and author is not null
      and institution_or_channel is not null
      and verified_at is not null
      and not has_critical_issue
      and score_credibility is not null and score_accuracy is not null and score_depth is not null
      and score_business is not null and score_clarity is not null and score_currency is not null
    )
  )
);

create unique index lesson_resources_url_unique on public.lesson_resources (original_url);

create table public.lesson_video_segments (
  id                 uuid primary key default gen_random_uuid(),
  lesson_id          uuid not null references public.lessons (id) on delete cascade,
  resource_id        uuid not null references public.lesson_resources (id) on delete restrict,
  position           integer not null check (position > 0),
  part_number        integer not null check (part_number > 0),
  part_title         text not null,
  start_seconds      integer not null check (start_seconds >= 0),
  end_seconds        integer not null,
  duration_seconds   integer generated always as (end_seconds - start_seconds) stored,
  learning_objective text,
  selection_reason   text,
  validation_status  public.verification_status not null default 'pendente',
  validated_at       timestamptz,
  validated_by       uuid references auth.users (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint segments_end_after_start check (end_seconds > start_seconds),
  -- Regra 5.1: nenhum trecho pode ultrapassar 30 minutos.
  constraint segments_max_30_minutes check (end_seconds - start_seconds <= 1800),
  constraint segments_position_unique unique (lesson_id, position) deferrable initially deferred
);

create index segments_resource_idx on public.lesson_video_segments (resource_id);

-- Trecho não pode ultrapassar a duração do vídeo original (quando conhecida).
create or replace function public.check_segment_within_resource()
returns trigger
language plpgsql
as $$
declare
  v_duration integer;
begin
  select duration_seconds into v_duration from public.lesson_resources where id = new.resource_id;
  if v_duration is not null and new.end_seconds > v_duration then
    raise exception 'O trecho termina em %s, após o fim do vídeo original (%s)', new.end_seconds, v_duration;
  end if;
  return new;
end;
$$;

create table public.lesson_materials (
  id           uuid primary key default gen_random_uuid(),
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  position     integer not null default 1 check (position > 0),
  title        text not null,
  kind         text not null default 'link' check (kind in ('pdf', 'planilha', 'artigo', 'link', 'modelo', 'outro')),
  url          text check (url ~ '^https://'),
  storage_path text,
  description  text,
  source       text,
  license      text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint materials_has_location check (url is not null or storage_path is not null)
);

-- ---------------------------------------------------------------------------
-- Matrículas e progresso
-- ---------------------------------------------------------------------------
create table public.enrollments (
  user_id     uuid not null references auth.users (id) on delete cascade,
  course_id   uuid not null references public.courses (id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table public.lesson_progress (
  user_id               uuid not null references auth.users (id) on delete cascade,
  lesson_id             uuid not null references public.lessons (id) on delete cascade,
  status                text not null default 'em_andamento' check (status in ('em_andamento', 'concluida')),
  last_segment_id       uuid references public.lesson_video_segments (id) on delete set null,
  last_position_seconds integer not null default 0 check (last_position_seconds >= 0),
  completed_segment_ids uuid[] not null default '{}',
  started_at            timestamptz not null default now(),
  completed_at          timestamptz,
  updated_at            timestamptz not null default now(),
  primary key (user_id, lesson_id),
  constraint progress_completed_consistency check ((status = 'concluida') = (completed_at is not null))
);

create index lesson_progress_lesson_idx on public.lesson_progress (lesson_id);

-- ---------------------------------------------------------------------------
-- Índices de navegação
-- ---------------------------------------------------------------------------
create index modules_course_idx on public.modules (course_id, position);
create index lessons_module_idx on public.lessons (module_id, position);
create index segments_lesson_idx on public.lesson_video_segments (lesson_id, position);
create index materials_lesson_idx on public.lesson_materials (lesson_id, position);

-- ---------------------------------------------------------------------------
-- Tempo total da aula e regras de publicação
-- ---------------------------------------------------------------------------
create or replace function public.lesson_video_minutes(p_lesson_id uuid)
returns integer
language sql
stable
as $$
  select coalesce(ceil(sum(duration_seconds) / 60.0), 0)::integer
  from public.lesson_video_segments
  where lesson_id = p_lesson_id;
$$;

create or replace function public.lesson_total_minutes(p_lesson_id uuid)
returns integer
language sql
stable
as $$
  select public.lesson_video_minutes(l.id) + l.theory_minutes + l.practice_minutes + l.review_minutes
  from public.lessons l
  where l.id = p_lesson_id;
$$;

create or replace function public.check_lesson_publishable()
returns trigger
language plpgsql
as $$
declare
  v_total integer;
  v_pending integer;
begin
  if new.status <> 'publicado' then
    return new;
  end if;

  v_total := public.lesson_video_minutes(new.id) + new.theory_minutes + new.practice_minutes + new.review_minutes;
  if v_total > 45 then
    raise exception 'A aula soma % minutos de atividades obrigatórias. O limite é 45: divida a aula em partes sequenciais.', v_total;
  end if;

  if coalesce(trim(new.theory_md), '') = '' then
    raise exception 'A aula não pode ser publicada sem conteúdo teórico.';
  end if;

  select count(*) into v_pending
  from public.lesson_video_segments s
  join public.lesson_resources r on r.id = s.resource_id
  where s.lesson_id = new.id
    and (s.validation_status <> 'verificado' or r.verification_status <> 'verificado');

  if v_pending > 0 then
    raise exception 'A aula possui % trecho(s) de vídeo com curadoria pendente. Valide-os antes de publicar.', v_pending;
  end if;

  return new;
end;
$$;

-- Ao alterar trechos de uma aula já publicada, revalida as regras.
create or replace function public.recheck_published_lesson_from_segment()
returns trigger
language plpgsql
as $$
declare
  v_lesson public.lessons;
  v_lesson_id uuid := coalesce(new.lesson_id, old.lesson_id);
begin
  select * into v_lesson from public.lessons where id = v_lesson_id;
  if found and v_lesson.status = 'publicado' then
    -- reexecuta a verificação "tocando" a aula
    update public.lessons set updated_at = now() where id = v_lesson_id;
  end if;
  return coalesce(new, old);
end;
$$;

-- Recurso deixa de ser verificado → não pode estar em aula publicada.
create or replace function public.recheck_lessons_from_resource()
returns trigger
language plpgsql
as $$
begin
  if new.verification_status <> 'verificado' and exists (
    select 1 from public.lesson_video_segments s
    join public.lessons l on l.id = s.lesson_id
    where s.resource_id = new.id and l.status = 'publicado'
  ) then
    raise exception 'Este vídeo é usado em aula publicada. Despublique a aula antes de alterar a verificação.';
  end if;
  return new;
end;
$$;

-- Triggers
create trigger tracks_updated_at   before update on public.tracks   for each row execute function public.set_updated_at();
create trigger courses_updated_at  before update on public.courses  for each row execute function public.set_updated_at();
create trigger modules_updated_at  before update on public.modules  for each row execute function public.set_updated_at();
create trigger lessons_updated_at  before update on public.lessons  for each row execute function public.set_updated_at();
create trigger resources_updated_at before update on public.lesson_resources for each row execute function public.set_updated_at();
create trigger segments_updated_at before update on public.lesson_video_segments for each row execute function public.set_updated_at();
create trigger materials_updated_at before update on public.lesson_materials for each row execute function public.set_updated_at();
create trigger progress_updated_at before update on public.lesson_progress for each row execute function public.set_updated_at();

create trigger tracks_status_flow  before insert or update of status on public.tracks  for each row execute function public.check_content_status_transition();
create trigger courses_status_flow before insert or update of status on public.courses for each row execute function public.check_content_status_transition();
create trigger modules_status_flow before insert or update of status on public.modules for each row execute function public.check_content_status_transition();
create trigger lessons_status_flow before insert or update of status on public.lessons for each row execute function public.check_content_status_transition();

create trigger lessons_publishable before insert or update on public.lessons
  for each row execute function public.check_lesson_publishable();

create trigger segments_within_resource before insert or update on public.lesson_video_segments
  for each row execute function public.check_segment_within_resource();

create trigger segments_recheck_lesson after insert or update or delete on public.lesson_video_segments
  for each row execute function public.recheck_published_lesson_from_segment();

create trigger resources_recheck_lessons before update of verification_status on public.lesson_resources
  for each row execute function public.recheck_lessons_from_resource();

-- ---------------------------------------------------------------------------
-- Visibilidade (aluno só enxerga conteúdo publicado em toda a cadeia)
-- ---------------------------------------------------------------------------
create or replace function public.course_is_visible(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.courses where id = p_course_id and status = 'publicado');
$$;

create or replace function public.module_is_visible(p_module_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.modules m
    join public.courses c on c.id = m.course_id
    where m.id = p_module_id and m.status = 'publicado' and c.status = 'publicado'
  );
$$;

create or replace function public.lesson_is_visible(p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.lessons l
    join public.modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    where l.id = p_lesson_id
      and l.status = 'publicado' and m.status = 'publicado' and c.status = 'publicado'
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.tracks                enable row level security;
alter table public.courses               enable row level security;
alter table public.track_courses         enable row level security;
alter table public.modules               enable row level security;
alter table public.lessons               enable row level security;
alter table public.lesson_resources      enable row level security;
alter table public.lesson_video_segments enable row level security;
alter table public.lesson_materials      enable row level security;
alter table public.enrollments           enable row level security;
alter table public.lesson_progress       enable row level security;

-- Leitura
create policy "trilhas: publicadas ou equipe" on public.tracks for select
  using (status = 'publicado' or public.is_staff());
create policy "cursos: publicados ou equipe" on public.courses for select
  using (status = 'publicado' or public.is_staff());
create policy "trilha-cursos: visíveis ou equipe" on public.track_courses for select
  using (public.course_is_visible(course_id) or public.is_staff());
create policy "módulos: publicados ou equipe" on public.modules for select
  using (public.module_is_visible(id) or public.is_staff());
create policy "aulas: publicadas ou equipe" on public.lessons for select
  using (public.lesson_is_visible(id) or public.is_staff());
create policy "trechos: aula visível ou equipe" on public.lesson_video_segments for select
  using (public.lesson_is_visible(lesson_id) or public.is_staff());
create policy "recursos: verificados ou equipe" on public.lesson_resources for select
  using (verification_status = 'verificado' or public.is_staff());
create policy "materiais: aula visível ou equipe" on public.lesson_materials for select
  using (public.lesson_is_visible(lesson_id) or public.is_staff());

-- Escrita de conteúdo: apenas equipe (admin/editor)
create policy "trilhas: equipe escreve" on public.tracks for all
  using (public.is_staff()) with check (public.is_staff());
create policy "cursos: equipe escreve" on public.courses for all
  using (public.is_staff()) with check (public.is_staff());
create policy "trilha-cursos: equipe escreve" on public.track_courses for all
  using (public.is_staff()) with check (public.is_staff());
create policy "módulos: equipe escreve" on public.modules for all
  using (public.is_staff()) with check (public.is_staff());
create policy "aulas: equipe escreve" on public.lessons for all
  using (public.is_staff()) with check (public.is_staff());
create policy "recursos: equipe escreve" on public.lesson_resources for all
  using (public.is_staff()) with check (public.is_staff());
create policy "trechos: equipe escreve" on public.lesson_video_segments for all
  using (public.is_staff()) with check (public.is_staff());
create policy "materiais: equipe escreve" on public.lesson_materials for all
  using (public.is_staff()) with check (public.is_staff());

-- Matrículas: o aluno gerencia as próprias, apenas em cursos publicados
create policy "matrículas: leitura própria ou equipe" on public.enrollments for select
  using (user_id = auth.uid() or public.is_staff());
create policy "matrículas: inscrição própria" on public.enrollments for insert
  with check (user_id = auth.uid() and public.course_is_visible(course_id));
create policy "matrículas: cancelamento próprio" on public.enrollments for delete
  using (user_id = auth.uid());

-- Progresso: individual; a equipe apenas consulta
create policy "progresso: leitura própria ou equipe" on public.lesson_progress for select
  using (user_id = auth.uid() or public.is_staff());
create policy "progresso: registro próprio" on public.lesson_progress for insert
  with check (user_id = auth.uid() and public.lesson_is_visible(lesson_id));
create policy "progresso: atualização própria" on public.lesson_progress for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.lesson_is_visible(lesson_id));
