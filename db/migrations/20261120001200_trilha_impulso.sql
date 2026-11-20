-- AVIKs — Migration: trilha "Vídeos de Impulso".
--
-- Vídeos que abrem a mente (mentalidade, propósito, disciplina, liderança, aprendizado contínuo),
-- cada um com uma aula elaborada em volta. Mesmo modelo das outras trilhas: um "curso" por módulo
-- (track_courses.position = nº do módulo). As aulas vêm de content/impulso/MM-AA.md pelo sincronizador.

insert into public.tracks (slug, title, description)
values ('impulso', 'Vídeos de Impulso',
        'Vídeos que abrem a mente — mentalidade, propósito, disciplina, liderança e aprendizado contínuo — cada um com uma aula elaborada para transformar inspiração em prática.')
on conflict (slug) do nothing;

insert into public.courses (slug, title)
values ('impulso-m01', 'Mente que cresce: propósito, disciplina e aprendizado')
on conflict (slug) do nothing;

insert into public.track_courses (track_id, course_id, position)
select t.id, c.id, substring(c.slug from 'm(\d+)$')::int
from public.tracks t
join public.courses c on c.slug like 'impulso-m%'
where t.slug = 'impulso'
  and not exists (select 1 from public.track_courses x where x.track_id = t.id and x.course_id = c.id);
