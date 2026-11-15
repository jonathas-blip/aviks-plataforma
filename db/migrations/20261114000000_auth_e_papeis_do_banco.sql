-- AVIKs Formação — Migration 000: autenticação própria e privilégios do papel da aplicação.
--
-- Papéis do PostgreSQL (criados pela infraestrutura antes das migrations — ver scripts/setup-db.ps1
-- e deploy/postgres-formacao.sql):
--   * educacao_owner: dono do banco; roda migrations e a CLI. Não sofre RLS (é o dono das tabelas).
--   * educacao_app:   usado pela aplicação web; NOSUPERUSER NOBYPASSRLS; sujeito a todas as políticas.
--
-- A identidade do usuário em cada requisição é passada ao banco por `set_config('app.user_id', ..., true)`
-- dentro da transação. As políticas leem com auth.uid().

create schema if not exists auth;
revoke all on schema auth from public;

create table auth.users (
  id                   uuid primary key default gen_random_uuid(),
  email                text not null check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  password_hash        text not null, -- argon2id
  must_change_password boolean not null default true,
  raw_user_meta_data   jsonb not null default '{}'::jsonb, -- dados iniciais (ex.: full_name) usados ao criar o perfil
  disabled_at          timestamptz,
  last_login_at        timestamptz,
  password_changed_at  timestamptz,
  created_at           timestamptz not null default now()
);
create unique index users_email_unique on auth.users (email);

-- Sessões opacas: o cookie guarda um token aleatório; o banco guarda apenas o SHA-256 dele.
create table auth.sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  token_hash   bytea not null unique,
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at   timestamptz not null,
  user_agent   text
);
create index sessions_user_idx on auth.sessions (user_id);
create index sessions_expires_idx on auth.sessions (expires_at);

-- Proteção contra tentativa e erro de senha (limite por e-mail e janela de tempo).
create table auth.login_attempts (
  id         bigint generated always as identity primary key,
  email      text not null,
  succeeded  boolean not null,
  created_at timestamptz not null default now()
);
create index login_attempts_email_idx on auth.login_attempts (email, created_at desc);

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('app.user_id', true), '')::uuid;
$$;

-- ---------------------------------------------------------------------------
-- Privilégios do papel da aplicação
-- O schema auth não tem RLS: só o servidor acessa (o navegador nunca fala com o banco).
-- As tabelas de negócio (schema public) têm RLS em todas as tabelas.
-- ---------------------------------------------------------------------------
grant usage on schema auth to educacao_app;
grant select, insert, update, delete on all tables in schema auth to educacao_app;
grant usage on all sequences in schema auth to educacao_app;
grant execute on function auth.uid() to educacao_app;

grant usage on schema public to educacao_app;
alter default privileges in schema public grant select, insert, update, delete on tables to educacao_app;
alter default privileges in schema public grant usage, select on sequences to educacao_app;
