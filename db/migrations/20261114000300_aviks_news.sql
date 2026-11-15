-- AVIKs — Migration 003: AVIKs News
-- Fluxo editorial obrigatório: rascunho → em_revisao → aprovado → agendado → publicado.
-- Edição agendada fica visível automaticamente quando publish_at chega (sem depender de job).
-- A estrutura das 7 seções é fixa em colunas próprias; seções proibidas não existem no modelo.

create type public.editorial_status as enum ('rascunho', 'em_revisao', 'aprovado', 'agendado', 'publicado');

-- ---------------------------------------------------------------------------
-- Áreas temáticas
-- ---------------------------------------------------------------------------
create table public.news_topics (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null unique,
  description text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Edições
-- ---------------------------------------------------------------------------
create table public.news_editions (
  id                   uuid primary key default gen_random_uuid(),
  -- Número contínuo. Pode ficar vazio no rascunho, enquanto o histórico não é confirmado.
  edition_number       integer unique check (edition_number > 0),
  numbering_note       text, -- justificativa obrigatória para lacunas na numeração
  topic_id             uuid references public.news_topics (id) on delete restrict,
  publication_date     date,
  publish_at           timestamptz,
  title                text not null,
  subtitle             text,
  central_question     text,
  -- 1. Abertura editorial
  introduction_md      text,
  -- 2. Conhecimento Deep Dive
  deep_dive_md         text,
  -- 3. Personalidade do Dia
  personality_name     text,
  personality_md       text,
  -- 4. Curiosidades & Reflexões
  curiosities_md       text,
  -- 5. Resumo para Fixação
  summary_md           text,
  -- 6. Professor de Vida
  life_lesson_md       text,
  -- 7. Próxima Etapa
  next_step_md         text,
  word_count           integer not null default 0,
  reading_time_minutes integer not null default 0,
  editorial_status     public.editorial_status not null default 'rascunho',
  submitted_at         timestamptz,
  submitted_by         uuid references auth.users (id) on delete set null,
  approved_at          timestamptz,
  approved_by          uuid references auth.users (id) on delete set null,
  published_at         timestamptz,
  created_by           uuid references auth.users (id) on delete set null default auth.uid(),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index news_editions_status_idx on public.news_editions (editorial_status, publish_at desc);
create index news_editions_topic_idx on public.news_editions (topic_id);
create index news_editions_title_search_idx on public.news_editions
  using gin (to_tsvector('portuguese', coalesce(title, '') || ' ' || coalesce(subtitle, '')));

-- ---------------------------------------------------------------------------
-- Fontes e imagens
-- ---------------------------------------------------------------------------
create table public.news_sources (
  id                     uuid primary key default gen_random_uuid(),
  edition_id             uuid not null references public.news_editions (id) on delete cascade,
  position               integer not null default 1,
  source_title           text not null,
  organization_or_author text not null,
  url                    text check (url ~ '^https?://'),
  source_type            text not null check (source_type in (
                           'universidade', 'artigo_academico', 'museu', 'biblioteca', 'arquivo_historico',
                           'instituto_pesquisa', 'orgao_publico', 'organizacao_internacional',
                           'fonte_primaria', 'livro', 'imprensa', 'outro')),
  accessed_at            date not null,
  notes                  text,
  created_at             timestamptz not null default now()
);

create index news_sources_edition_idx on public.news_sources (edition_id, position);

create table public.news_images (
  id           uuid primary key default gen_random_uuid(),
  edition_id   uuid not null references public.news_editions (id) on delete cascade,
  role         text not null default 'interna' check (role in ('capa', 'interna', 'retrato')),
  section      text check (section in ('abertura', 'deep_dive', 'personalidade', 'curiosidades', 'resumo', 'professor', 'proxima')),
  position     integer not null default 1,
  storage_path text,
  external_url text check (external_url ~ '^https://'),
  alt_text     text not null,
  caption      text,
  credit       text,
  license      text,
  source_url   text,
  created_at   timestamptz not null default now(),
  constraint news_images_has_location check (storage_path is not null or external_url is not null)
);

create unique index news_images_one_cover on public.news_images (edition_id) where role = 'capa';
create index news_images_edition_idx on public.news_images (edition_id, position);

-- ---------------------------------------------------------------------------
-- Progresso de leitura
-- ---------------------------------------------------------------------------
create table public.news_reading_progress (
  user_id          uuid not null references auth.users (id) on delete cascade,
  edition_id       uuid not null references public.news_editions (id) on delete cascade,
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  completed_at     timestamptz,
  last_read_at     timestamptz not null default now(),
  primary key (user_id, edition_id)
);

create index news_reading_progress_user_idx on public.news_reading_progress (user_id, last_read_at desc);

-- ---------------------------------------------------------------------------
-- Calendário editorial
-- ---------------------------------------------------------------------------
create table public.news_editorial_calendar (
  id                     uuid primary key default gen_random_uuid(),
  planned_date           date not null,
  planned_edition_number integer check (planned_edition_number > 0),
  topic_id               uuid references public.news_topics (id) on delete set null,
  title                  text,
  central_question       text,
  synopsis               text,
  structure_notes        text,
  reading_time_minutes   integer not null default 8 check (reading_time_minutes between 1 and 30),
  status                 text not null default 'planejamento' check (status in ('planejamento', 'em_producao', 'pronto', 'publicado', 'cancelado')),
  sources_verified       boolean not null default false,
  edition_id             uuid references public.news_editions (id) on delete set null,
  notes                  text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create index news_calendar_date_idx on public.news_editorial_calendar (planned_date);

-- ---------------------------------------------------------------------------
-- Regras editoriais
-- ---------------------------------------------------------------------------
create or replace function public.markdown_word_count(p_text text)
returns integer
language sql
immutable
as $$
  select coalesce(array_length(regexp_split_to_array(trim(coalesce(p_text, '')), '\s+'), 1), 0)
         * (case when trim(coalesce(p_text, '')) = '' then 0 else 1 end);
$$;

-- Contagem de palavras e tempo de leitura (≈ 200 palavras/min, leitura atenta em português).
create or replace function public.news_compute_reading_time()
returns trigger
language plpgsql
as $$
begin
  new.word_count :=
      public.markdown_word_count(new.introduction_md)
    + public.markdown_word_count(new.deep_dive_md)
    + public.markdown_word_count(new.personality_md)
    + public.markdown_word_count(new.curiosities_md)
    + public.markdown_word_count(new.summary_md)
    + public.markdown_word_count(new.life_lesson_md)
    + public.markdown_word_count(new.next_step_md);
  new.reading_time_minutes := greatest(case when new.word_count = 0 then 0 else 1 end, round(new.word_count / 200.0)::integer);
  return new;
end;
$$;

create or replace function public.news_check_editorial_flow()
returns trigger
language plpgsql
as $$
declare
  v_max_published integer;
  v_sources integer;
  v_cover_ok boolean;
begin
  if tg_op = 'INSERT' then
    if new.editorial_status not in ('rascunho', 'em_revisao') then
      raise exception 'Edição nova deve começar como rascunho (recebido: %)', new.editorial_status;
    end if;
    return new;
  end if;

  if new.editorial_status = old.editorial_status then
    return new;
  end if;

  if not (
       (old.editorial_status = 'rascunho'   and new.editorial_status = 'em_revisao')
    or (old.editorial_status = 'em_revisao' and new.editorial_status in ('rascunho', 'aprovado'))
    or (old.editorial_status = 'aprovado'   and new.editorial_status in ('rascunho', 'em_revisao', 'agendado', 'publicado'))
    or (old.editorial_status = 'agendado'   and new.editorial_status in ('aprovado', 'publicado', 'rascunho'))
    or (old.editorial_status = 'publicado'  and new.editorial_status in ('aprovado', 'rascunho'))
  ) then
    raise exception 'Transição editorial não permitida: % → %', old.editorial_status, new.editorial_status;
  end if;

  if new.editorial_status = 'em_revisao' then
    new.submitted_at := now();
    new.submitted_by := auth.uid();
  end if;

  -- Requisitos para aprovar (e, por consequência, agendar/publicar)
  if new.editorial_status in ('aprovado', 'agendado', 'publicado') then
    if new.edition_number is null then
      raise exception 'Defina o número da edição antes de aprovar (confirme a sequência no histórico).';
    end if;
    if new.topic_id is null or new.publication_date is null then
      raise exception 'Área temática e data de publicação são obrigatórias.';
    end if;
    if coalesce(trim(new.introduction_md), '') = '' or coalesce(trim(new.deep_dive_md), '') = ''
       or coalesce(trim(new.personality_md), '') = '' or coalesce(trim(new.curiosities_md), '') = ''
       or coalesce(trim(new.summary_md), '') = '' or coalesce(trim(new.life_lesson_md), '') = ''
       or coalesce(trim(new.next_step_md), '') = '' or coalesce(trim(new.personality_name), '') = '' then
      raise exception 'Todas as 7 seções editoriais devem estar preenchidas.';
    end if;
    select count(*) into v_sources from public.news_sources where edition_id = new.id;
    if v_sources = 0 then
      raise exception 'Cadastre ao menos uma fonte antes de aprovar.';
    end if;
    select exists (
      select 1 from public.news_images
      where edition_id = new.id and role = 'capa' and credit is not null and license is not null
    ) into v_cover_ok;
    if not v_cover_ok then
      raise exception 'A imagem de capa, com crédito e licença registrados, é obrigatória.';
    end if;
  end if;

  if new.editorial_status = 'aprovado' and old.editorial_status = 'em_revisao' then
    new.approved_at := now();
    new.approved_by := auth.uid();
  end if;

  if new.editorial_status = 'agendado' and new.publish_at is null then
    raise exception 'Informe a data/hora de publicação para agendar.';
  end if;

  if new.editorial_status in ('agendado', 'publicado') then
    -- Numeração contínua: lacunas exigem justificativa registrada.
    select max(edition_number) into v_max_published
    from public.news_editions
    where editorial_status in ('agendado', 'publicado') and id <> new.id;
    if v_max_published is not null and new.edition_number <> v_max_published + 1
       and coalesce(trim(new.numbering_note), '') = '' then
      raise exception 'A edição deveria ser nº % para manter a sequência. Registre a justificativa da numeração.', v_max_published + 1;
    end if;
  end if;

  if new.editorial_status = 'publicado' then
    new.publish_at := coalesce(new.publish_at, now());
    new.published_at := coalesce(new.published_at, now());
  end if;

  return new;
end;
$$;

create trigger news_editions_updated_at before update on public.news_editions
  for each row execute function public.set_updated_at();
create trigger news_editions_reading_time before insert or update on public.news_editions
  for each row execute function public.news_compute_reading_time();
create trigger news_editions_flow before insert or update of editorial_status on public.news_editions
  for each row execute function public.news_check_editorial_flow();
create trigger news_calendar_updated_at before update on public.news_editorial_calendar
  for each row execute function public.set_updated_at();

-- Visível ao leitor: publicada, ou agendada cuja data já chegou.
create or replace function public.news_edition_is_visible(p_edition_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.news_editions
    where id = p_edition_id
      and (editorial_status = 'publicado' or (editorial_status = 'agendado' and publish_at <= now()))
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.news_topics             enable row level security;
alter table public.news_editions           enable row level security;
alter table public.news_sources            enable row level security;
alter table public.news_images             enable row level security;
alter table public.news_reading_progress   enable row level security;
alter table public.news_editorial_calendar enable row level security;

create policy "áreas: leitura autenticada" on public.news_topics for select using (true);
create policy "áreas: equipe escreve" on public.news_topics for all
  using (public.is_staff()) with check (public.is_staff());

create policy "edições: visíveis ou equipe" on public.news_editions for select
  using (
    editorial_status = 'publicado'
    or (editorial_status = 'agendado' and publish_at <= now())
    or public.is_staff()
  );
create policy "edições: equipe escreve" on public.news_editions for all
  using (public.is_staff()) with check (public.is_staff());

create policy "fontes: edição visível ou equipe" on public.news_sources for select
  using (public.news_edition_is_visible(edition_id) or public.is_staff());
create policy "fontes: equipe escreve" on public.news_sources for all
  using (public.is_staff()) with check (public.is_staff());

create policy "imagens: edição visível ou equipe" on public.news_images for select
  using (public.news_edition_is_visible(edition_id) or public.is_staff());
create policy "imagens: equipe escreve" on public.news_images for all
  using (public.is_staff()) with check (public.is_staff());

create policy "leitura: própria ou equipe" on public.news_reading_progress for select
  using (user_id = auth.uid() or public.is_staff());
create policy "leitura: registro próprio" on public.news_reading_progress for insert
  with check (user_id = auth.uid() and public.news_edition_is_visible(edition_id));
create policy "leitura: atualização própria" on public.news_reading_progress for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.news_edition_is_visible(edition_id));

create policy "calendário: somente equipe" on public.news_editorial_calendar for all
  using (public.is_staff()) with check (public.is_staff());
