-- AVIKs — Migration: Aviks News com numeração própria.
--
-- As edições antigas (1 a 71) não estão na plataforma. A primeira edição produzida aqui (antes nº 72,
-- "A Rota da Seda") passa a ser a nº 1, e as demais seguem: 72 → 1, ..., 118 → 47.
-- Os arquivos em content/news foram renumerados no mesmo commit; o progresso de leitura aponta para
-- o id da edição e não muda.

update public.news_editions set edition_number = edition_number - 71
where edition_number between 72 and 118
  and not exists (select 1 from public.news_editions where edition_number between 1 and 71);
