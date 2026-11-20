-- AVIKs — Migration: curso e idioma escolhidos na rotina.
--
-- A seção "Cursos" (antes "Financeiro") tem um curso por vez, escolhido na lista (src/lib/rotina.ts → COURSES).
-- A seção "Idiomas" segue a mesma lógica, com um idioma por vez (LANGUAGES). Hoje: Formação de CFO e Inglês.

alter table public.study_plans
  add column course_slug text not null default 'formacao-cfo' check (course_slug ~ '^[a-z0-9-]+$'),
  add column language    text not null default 'ingles'       check (language ~ '^[a-z]+$');
