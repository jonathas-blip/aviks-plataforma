-- AVIKs — Migration 009: imagem de capa das aulas da Formação Executiva.
-- {"url", "alt", "caption", "credit", "license", "source"} — imagens com crédito e licença registrados.
alter table public.lessons add column cover jsonb;
