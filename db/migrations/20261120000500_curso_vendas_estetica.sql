-- AVIKs — Migration: trilha do curso "Vendas para Estética".
--
-- Mesmo modelo da Formação de CFO: a trilha tem um "curso" por módulo (track_courses.position = nº do módulo).
-- As aulas vêm de content/cursos/vendas-estetica/MM-AA.md pelo sincronizador (scripts/conteudo.mjs).
-- Plano completo: docs/cursos/vendas-estetica.md.

insert into public.tracks (slug, title, description)
values ('vendas-estetica', 'Vendas para Estética',
        'Vender mais e melhor, com ética, em clínicas, salões e espaços de estética: atendimento, consulta de avaliação, preço, pós-venda, Instagram e o Claude como assistente de vendas.')
on conflict (slug) do nothing;

insert into public.courses (slug, title)
values ('vendas-estetica-m01', 'Fundamentos: vender com ética na estética'),
       ('vendas-estetica-m02', 'Atendimento que encanta: do primeiro contato ao agendamento'),
       ('vendas-estetica-m03', 'A consulta de avaliação que vende'),
       ('vendas-estetica-m04', 'Preço, pacotes e fechamento'),
       ('vendas-estetica-m05', 'Pós-venda, fidelização e indicação'),
       ('vendas-estetica-m06', 'Instagram e conteúdo que atrai clientes'),
       ('vendas-estetica-m07', 'Como usar o Claude para potencializar as vendas')
on conflict (slug) do nothing;

insert into public.track_courses (track_id, course_id, position)
select t.id, c.id, substring(c.slug from 'm(\d+)$')::int
from public.tracks t
join public.courses c on c.slug like 'vendas-estetica-m%'
where t.slug = 'vendas-estetica'
  and not exists (select 1 from public.track_courses x where x.track_id = t.id and x.course_id = c.id);
