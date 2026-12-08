-- AVIKs — Aviks News: frase própria para a imagem de compartilhar (Stories/Post). Antes a imagem usava a primeira
-- frase do "Professor de vida", que às vezes era um fato solto ("A penicilina levou mais de uma década…").
-- Agora cada edição traz no frontmatter `frase:` uma frase motivacional que se entende sozinha, com o contexto.
alter table public.news_editions add column if not exists share_quote text;
alter table public.news_editions drop constraint if exists news_editions_share_quote_len;
alter table public.news_editions add constraint news_editions_share_quote_len check (share_quote is null or char_length(share_quote) <= 200);
