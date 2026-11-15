-- AVIKs — Migration 008: plano de estudo diário.
-- A tela inicial mostra o que estudar hoje em 4 seções:
--   financeiro (Formação Executiva), news (AVIKs News), espiritualidade (Caderno de Formação Bíblica), idiomas (inglês).
-- Cada pessoa define no primeiro acesso quantos minutos dedica a cada seção.
-- Regra do dia: concluiu → amanhã vem o próximo conteúdo; não concluiu → o mesmo conteúdo se repete amanhã.

-- ---------------------------------------------------------------------------
-- Tempo por seção
-- ---------------------------------------------------------------------------
create table public.study_plans (
  user_id                 uuid primary key references auth.users (id) on delete cascade,
  financeiro_minutes      smallint not null check (financeiro_minutes between 0 and 240),
  news_minutes            smallint not null check (news_minutes between 0 and 240),
  espiritualidade_minutes smallint not null check (espiritualidade_minutes between 0 and 240),
  idiomas_minutes         smallint not null check (idiomas_minutes between 0 and 240),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint study_plans_some_time check (financeiro_minutes + news_minutes + espiritualidade_minutes + idiomas_minutes > 0)
);

create trigger study_plans_updated_at before update on public.study_plans
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Conteúdos diários sequenciais (Espiritualidade e Idiomas).
-- O AVIKs News continua em news_editions (fluxo editorial próprio).
-- ---------------------------------------------------------------------------
create table public.study_contents (
  id              uuid primary key default gen_random_uuid(),
  area            text not null check (area in ('espiritualidade', 'idiomas')),
  sequence        integer not null check (sequence > 0),
  slug            text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kicker          text,           -- ex.: "Provérbios 16" ou "Edição nº 3 · Módulo 1"
  title           text not null,
  subtitle        text,
  body_md         text not null,
  reading_minutes integer not null default 10 check (reading_minutes between 1 and 120),
  extra           jsonb not null default '{}'::jsonb, -- ex.: exercícios e roteiro de conversa do inglês
  published       boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (area, sequence),
  unique (area, slug)
);

create trigger study_contents_updated_at before update on public.study_contents
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Conteúdo do dia de cada pessoa, por seção
-- content_id aponta para study_contents, news_editions ou lessons, conforme a área.
-- ---------------------------------------------------------------------------
create table public.study_assignments (
  user_id      uuid not null references auth.users (id) on delete cascade,
  area         text not null check (area in ('financeiro', 'news', 'espiritualidade', 'idiomas')),
  study_date   date not null,
  content_id   uuid,            -- vazio quando a seção ainda não tem conteúdo publicado
  -- Financeiro: trecho do dia dentro da trilha, distribuído pelo tempo da pessoa.
  -- {"from": {"lesson": uuid, "block": n}, "to": {"lesson": uuid, "block": n}, "minutes": n}
  span         jsonb,
  completed_at timestamptz,
  created_at   timestamptz not null default now(),
  primary key (user_id, area, study_date)
);

create index study_assignments_recent_idx on public.study_assignments (user_id, area, study_date desc);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.study_plans       enable row level security;
alter table public.study_contents    enable row level security;
alter table public.study_assignments enable row level security;

create policy "plano: próprio" on public.study_plans for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "conteúdos: publicados ou equipe" on public.study_contents for select
  using (published or public.is_staff());
create policy "conteúdos: equipe escreve" on public.study_contents for all
  using (public.is_staff()) with check (public.is_staff());

create policy "dia: próprio" on public.study_assignments for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- AVIKs News: sequência principal de 7 áreas + pool complementar "Por Dentro das Estruturas".
-- O tipo da edição separa a sequência principal das edições especiais e complementares
-- (todas entram na numeração contínua).
-- ---------------------------------------------------------------------------
alter table public.news_editions
  add column edition_type text not null default 'principal'
    check (edition_type in ('principal', 'especial', 'estruturas'));

update public.news_topics set name = 'História e Civilizações'           where slug = 'historia';
update public.news_topics set name = 'Ciência e Descobertas'             where slug = 'ciencia';
update public.news_topics set name = 'Negócios, Economia e Dinheiro'     where slug = 'negocios';
update public.news_topics set name = 'Psicologia e Comportamento Humano' where slug = 'psicologia';
update public.news_topics set name = 'Geografia, Natureza e Mundo'       where slug = 'geografia';
update public.news_topics set name = 'Tecnologia e Futuro'               where slug = 'tecnologia';
update public.news_topics set name = 'Grandes Personalidades e Cultura'  where slug = 'grandes-personalidades';

-- ---------------------------------------------------------------------------
-- Formação Executiva: identificação completa da aula (Projeto Pedagógico, item 7.A)
-- ---------------------------------------------------------------------------
alter table public.lessons
  add column code          text,   -- ex.: "01.1"
  add column prerequisites text,
  add column complexity    text;
