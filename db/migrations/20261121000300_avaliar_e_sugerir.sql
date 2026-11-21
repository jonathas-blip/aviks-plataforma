-- AVIKs — Canal "Avaliar e sugerir": nota de 1 a 5, sugestão de melhoria e ideia de curso.
-- Cada pessoa vê o que mandou; a equipe (admin/editor) vê tudo.

create table if not exists public.feedback (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  rating      smallint not null check (rating between 1 and 5),
  suggestion  text check (char_length(suggestion) <= 2000),
  course_idea text check (char_length(course_idea) <= 1000),
  created_at  timestamptz not null default now()
);

create index if not exists feedback_created_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;
drop policy if exists "feedback: ver o próprio ou equipe" on public.feedback;
create policy "feedback: ver o próprio ou equipe" on public.feedback for select using (user_id = auth.uid() or public.is_staff());
drop policy if exists "feedback: enviar o próprio" on public.feedback;
create policy "feedback: enviar o próprio" on public.feedback for insert with check (user_id = auth.uid());
grant select, insert on public.feedback to educacao_app;
