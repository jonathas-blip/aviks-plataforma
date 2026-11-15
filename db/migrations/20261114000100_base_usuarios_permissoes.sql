-- AVIKs — Migration 001: usuários, papéis e funções auxiliares de permissão.
-- Senhas ficam apenas como hash argon2id em auth.users (migration 000). Nenhuma senha em texto puro.

-- gen_random_uuid() é nativo do PostgreSQL 13+ (não requer extensão).

-- ---------------------------------------------------------------------------
-- Função utilitária: updated_at automático
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Perfis (minimização de dados — LGPD: apenas o necessário para a plataforma)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  full_name    text check (char_length(full_name) <= 120),
  job_title    text check (char_length(job_title) <= 120),
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Papéis
-- ---------------------------------------------------------------------------
create table public.roles (
  id          text primary key check (id in ('admin', 'editor', 'aluno')),
  name        text not null,
  description text
);

insert into public.roles (id, name, description) values
  ('admin',  'Administrador', 'Gerencia usuários, conteúdos, aprovação e publicação.'),
  ('editor', 'Editor',        'Cria e revisa conteúdos da formação e do AVIKs News.'),
  ('aluno',  'Aluno',         'Acessa cursos publicados, AVIKs News e o próprio progresso.');

create table public.user_roles (
  user_id    uuid not null references auth.users (id) on delete cascade,
  role_id    text not null references public.roles (id),
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users (id) on delete set null,
  primary key (user_id, role_id)
);

create index user_roles_role_idx on public.user_roles (role_id);

-- ---------------------------------------------------------------------------
-- Funções de permissão (security definer para evitar recursão de RLS)
-- ---------------------------------------------------------------------------
create or replace function public.has_role(p_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role_id = p_role
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role('admin');
$$;

-- "Equipe" = admin ou editor: pode criar e editar conteúdos.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role_id in ('admin', 'editor')
  );
$$;

-- ---------------------------------------------------------------------------
-- Novo usuário: cria perfil e atribui papel "aluno"
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''));

  insert into public.user_roles (user_id, role_id)
  values (new.id, 'aluno');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Promoção de administrador: executar SOMENTE como dono do banco (CLI: npm run cli -- grant-role)
-- (não é exposta a usuários da aplicação).
--   select public.grant_role_by_email('voce@exemplo.com', 'admin');
-- ---------------------------------------------------------------------------
create or replace function public.grant_role_by_email(p_email text, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
begin
  select id into v_user from auth.users where lower(email) = lower(p_email);
  if v_user is null then
    raise exception 'Usuário com e-mail % não encontrado', p_email;
  end if;
  insert into public.user_roles (user_id, role_id)
  values (v_user, p_role)
  on conflict do nothing;
end;
$$;

-- Só o dono do banco (CLI/migrations) executa. A aplicação (educacao_app) não.
revoke all on function public.grant_role_by_email(text, text) from public;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles   enable row level security;
alter table public.roles      enable row level security;
alter table public.user_roles enable row level security;

create policy "perfil: leitura própria ou equipe"
  on public.profiles for select
  using (id = auth.uid() or public.is_staff());

create policy "perfil: atualização própria"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "papéis: leitura autenticada"
  on public.roles for select
  using (true);

create policy "user_roles: leitura própria ou admin"
  on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());

create policy "user_roles: admin concede"
  on public.user_roles for insert
  with check (public.is_admin());

create policy "user_roles: admin revoga"
  on public.user_roles for delete
  using (public.is_admin() and user_id <> auth.uid());
