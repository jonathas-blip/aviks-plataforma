-- AVIKs — Migration: trilhas dos cursos livres "Finanças pessoais", "Liderança e gestão" e "Comunicação e oratória".
--
-- Mesmo modelo de Vendas para Estética: a trilha tem um "curso" por módulo (track_courses.position = nº do módulo).
-- As aulas virão de content/cursos/<slug>/MM-AA.md pelo sincronizador (scripts/conteudo.mjs).
-- Planos: docs/cursos/financas-pessoais.md, lideranca-gestao.md e comunicacao-oratoria.md.
-- Enquanto não houver aulas, os cursos aparecem como "em breve" (COURSES em src/lib/rotina.ts, ativo: false).

insert into public.tracks (slug, title, description)
values ('financas-pessoais', 'Finanças pessoais',
        'Organizar o dinheiro, sair das dívidas, montar a reserva de emergência e começar a investir com segurança.'),
       ('lideranca-gestao', 'Liderança e gestão',
        'Liderar pessoas com clareza e respeito: feedback, reuniões que resolvem, delegar e montar equipes que entregam.'),
       ('comunicacao-oratoria', 'Comunicação e oratória',
        'Falar em público sem travar, apresentar ideias, escrever com clareza e negociar acordos em que os dois lados ganham.')
on conflict (slug) do nothing;

insert into public.courses (slug, title)
values ('financas-pessoais-m01', 'Dinheiro e você: o ponto de partida'),
       ('financas-pessoais-m02', 'Orçamento que funciona'),
       ('financas-pessoais-m03', 'Sair das dívidas'),
       ('financas-pessoais-m04', 'Reserva de emergência e proteção'),
       ('financas-pessoais-m05', 'Começar a investir com segurança'),
       ('financas-pessoais-m06', 'Plano financeiro para a vida'),
       ('lideranca-gestao-m01', 'O que é liderar'),
       ('lideranca-gestao-m02', 'Feedback que faz crescer'),
       ('lideranca-gestao-m03', 'Reuniões e conversas que resolvem'),
       ('lideranca-gestao-m04', 'Montar e desenvolver equipes'),
       ('lideranca-gestao-m05', 'Gestão do dia a dia e resultados'),
       ('lideranca-gestao-m06', 'Conflitos, mudanças e o líder que você quer ser'),
       ('comunicacao-oratoria-m01', 'Fundamentos da boa comunicação'),
       ('comunicacao-oratoria-m02', 'Vencer o medo de falar em público'),
       ('comunicacao-oratoria-m03', 'Estruturar e apresentar ideias'),
       ('comunicacao-oratoria-m04', 'Escrever com clareza'),
       ('comunicacao-oratoria-m05', 'Persuadir e negociar'),
       ('comunicacao-oratoria-m06', 'Comunicação em situações especiais')
on conflict (slug) do nothing;

insert into public.track_courses (track_id, course_id, position)
select t.id, c.id, substring(c.slug from 'm(\d+)$')::int
from public.tracks t
join public.courses c on c.slug like t.slug || '-m%'
where t.slug in ('financas-pessoais', 'lideranca-gestao', 'comunicacao-oratoria')
  and not exists (select 1 from public.track_courses x where x.track_id = t.id and x.course_id = c.id);
