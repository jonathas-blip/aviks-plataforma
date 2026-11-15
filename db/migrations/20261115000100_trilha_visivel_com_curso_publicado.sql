-- AVIKs Formação — Migration 007: a trilha fica visível ao aluno assim que tiver um curso publicado.
-- Antes, um curso publicado ficava invisível se a trilha (que é só o "contêiner") continuasse em rascunho.

create or replace function public.track_is_visible(p_track_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.tracks where id = p_track_id and status = 'publicado')
      or exists (
        select 1 from public.track_courses tc
        join public.courses c on c.id = tc.course_id
        where tc.track_id = p_track_id and c.status = 'publicado'
      );
$$;

drop policy "trilhas: publicadas ou equipe" on public.tracks;
create policy "trilhas: visíveis ou equipe" on public.tracks for select
  using (public.track_is_visible(id) or public.is_staff());
