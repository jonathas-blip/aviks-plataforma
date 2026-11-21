-- AVIKs — Migration: trilha do curso "Claude do básico ao avançado".
--
-- Mesmo modelo de Vendas para Estética: a trilha tem um "curso" por módulo (track_courses.position = nº do módulo).
-- As aulas vêm de content/cursos/claude/MM-AA.md pelo sincronizador (scripts/conteudo.mjs).
-- Plano completo: docs/cursos/claude-basico-avancado.md (6 módulos × 5 aulas, ~30 dias).

insert into public.tracks (slug, title, description)
values ('claude', 'Claude do básico ao avançado',
        'Aprenda a usar o Claude no trabalho e no dia a dia: bons pedidos, arquivos e imagens, Projetos, artefatos, pesquisa com fontes e recursos avançados.')
on conflict (slug) do nothing;

insert into public.courses (slug, title)
values ('claude-m01', 'Primeiros passos com o Claude'),
       ('claude-m02', 'Como fazer bons pedidos'),
       ('claude-m03', 'Arquivos, imagens, Projetos e memória'),
       ('claude-m04', 'Artefatos e pesquisa'),
       ('claude-m05', 'O Claude no trabalho e no dia a dia'),
       ('claude-m06', 'Recursos avançados')
on conflict (slug) do nothing;

insert into public.track_courses (track_id, course_id, position)
select t.id, c.id, substring(c.slug from 'm(\d+)$')::int
from public.tracks t
join public.courses c on c.slug like 'claude-m%'
where t.slug = 'claude'
  and not exists (select 1 from public.track_courses x where x.track_id = t.id and x.course_id = c.id);
