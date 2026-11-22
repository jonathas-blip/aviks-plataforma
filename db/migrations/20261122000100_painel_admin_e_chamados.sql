-- Painel do administrador (só papel admin) e chamados de ajuda dos alunos.
-- As funções admin_* são security definer: leem os dados de todos os usuários, mas recusam quem não é admin.

-- ---------------------------------------------------------------------------
-- Chamados
-- ---------------------------------------------------------------------------
create table if not exists public.support_tickets (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  subject     text not null check (char_length(subject) between 3 and 120),
  message     text not null check (char_length(message) between 3 and 4000),
  status      text not null default 'aberto' check (status in ('aberto', 'respondido', 'fechado')),
  reply       text check (char_length(reply) <= 4000),
  replied_at  timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists support_tickets_user_idx on public.support_tickets (user_id, created_at desc);
create index if not exists support_tickets_status_idx on public.support_tickets (status, created_at desc);
alter table public.support_tickets enable row level security;

drop policy if exists "chamados: ver os próprios ou admin" on public.support_tickets;
create policy "chamados: ver os próprios ou admin" on public.support_tickets for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "chamados: abrir o próprio" on public.support_tickets;
create policy "chamados: abrir o próprio" on public.support_tickets for insert
  with check (user_id = auth.uid());
drop policy if exists "chamados: admin responde" on public.support_tickets;
create policy "chamados: admin responde" on public.support_tickets for update
  using (public.is_admin()) with check (public.is_admin());
grant select, insert, update on public.support_tickets to educacao_app;

-- ---------------------------------------------------------------------------
-- Resumo de cada usuário (lista do painel)
-- ---------------------------------------------------------------------------
create or replace function public.admin_users()
returns table (
  user_id uuid, full_name text, email text, created_at timestamptz, last_login_at timestamptz, last_seen_at timestamptz,
  is_admin boolean, course_slug text, language text, lang_level smallint,
  min_cursos int, min_idiomas int, min_news int, min_biblia int, min_leitura int, min_esporte int,
  done_7d int, done_30d int, active_days_30d int, last_done date, workouts_30d int, reading_days_30d int, tickets_open int
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'acesso negado'; end if;
  return query
  select u.id, p.full_name, u.email, u.created_at, u.last_login_at,
    (select max(s.last_seen_at) from auth.sessions s where s.user_id = u.id),
    exists (select 1 from public.user_roles r where r.user_id = u.id and r.role_id = 'admin'),
    sp.course_slug, sp.language,
    (select e.level::smallint from public.english_enrollment e where e.user_id = u.id and e.language = coalesce(sp.language, 'ingles')),
    sp.financeiro_minutes::int, sp.idiomas_minutes::int, sp.news_minutes::int, sp.espiritualidade_minutes::int,
    sp.leitura_minutes::int, sp.esporte_minutes::int,
    (select count(*)::int from public.study_assignments a where a.user_id = u.id and a.completed_at is not null and a.study_date > current_date - 7),
    (select count(*)::int from public.study_assignments a where a.user_id = u.id and a.completed_at is not null and a.study_date > current_date - 30),
    (select count(distinct a.study_date)::int from public.study_assignments a where a.user_id = u.id and a.completed_at is not null and a.study_date > current_date - 30),
    (select max(a.study_date) from public.study_assignments a where a.user_id = u.id and a.completed_at is not null),
    (select count(*)::int from public.workout_checkins w where w.user_id = u.id and w.checkin_date > current_date - 30),
    (select count(distinct r.log_date)::int from public.reading_logs r where r.user_id = u.id and r.log_date > current_date - 30),
    (select count(*)::int from public.support_tickets t where t.user_id = u.id and t.status = 'aberto')
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.study_plans sp on sp.user_id = u.id
  where u.disabled_at is null
  order by coalesce((select max(s.last_seen_at) from auth.sessions s where s.user_id = u.id), u.created_at) desc;
end $$;

-- ---------------------------------------------------------------------------
-- Adesão por seção da rotina (últimos 30 dias)
-- ---------------------------------------------------------------------------
create or replace function public.admin_area_stats()
returns table (area text, users_with int, users_active int, completions int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'acesso negado'; end if;
  return query
  with areas(area, col) as (values ('financeiro', 1), ('idiomas', 2), ('news', 3), ('espiritualidade', 4))
  select a.area,
    (select count(*)::int from public.study_plans sp where
       case a.area when 'financeiro' then sp.financeiro_minutes when 'idiomas' then sp.idiomas_minutes
                   when 'news' then sp.news_minutes else sp.espiritualidade_minutes end > 0),
    (select count(distinct s.user_id)::int from public.study_assignments s where s.area = a.area and s.completed_at is not null and s.study_date > current_date - 30),
    (select count(*)::int from public.study_assignments s where s.area = a.area and s.completed_at is not null and s.study_date > current_date - 30)
  from areas a
  union all
  select 'leitura', (select count(*)::int from public.study_plans sp where sp.leitura_minutes > 0),
    (select count(distinct r.user_id)::int from public.reading_logs r where r.log_date > current_date - 30),
    (select count(*)::int from (select distinct r.user_id, r.log_date from public.reading_logs r where r.log_date > current_date - 30) x)
  union all
  select 'esporte', (select count(*)::int from public.study_plans sp where sp.esporte_minutes > 0),
    (select count(distinct w.user_id)::int from public.workout_checkins w where w.checkin_date > current_date - 30),
    (select count(*)::int from public.workout_checkins w where w.checkin_date > current_date - 30);
end $$;

-- ---------------------------------------------------------------------------
-- Ficha: Vicks (visual e estado) de um usuário
-- ---------------------------------------------------------------------------
create or replace function public.admin_user_vicks(p_user uuid)
returns table (base text, hair text, color text, hair_color text, equipped jsonb,
  fome numeric, energia numeric, alegria numeric, saude numeric, sleeping boolean, sick boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'acesso negado'; end if;
  return query
  select av.base::text, av.hair::text, av.color::text, av.hair_color::text, av.equipped::jsonb,
    vs.fome::numeric, vs.energia::numeric, vs.alegria::numeric, vs.saude::numeric, vs.sleeping, vs.sick
  from (select p_user as id) x
  left join public.avatars av on av.user_id = x.id
  left join public.vicks_state vs on vs.user_id = x.id;
end $$;

revoke all on function public.admin_users() from public;
revoke all on function public.admin_area_stats() from public;
revoke all on function public.admin_user_vicks(uuid) from public;
grant execute on function public.admin_users() to educacao_app;
grant execute on function public.admin_area_stats() to educacao_app;
grant execute on function public.admin_user_vicks(uuid) to educacao_app;
