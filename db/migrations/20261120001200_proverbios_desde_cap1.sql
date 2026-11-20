-- Provérbios desde o capítulo 1: os estudos bíblicos já publicados (sequência 1–47, a partir de Provérbios 16)
-- passam para 101–147, mantendo os mesmos ids. O progresso de quem já estuda aponta para o id do conteúdo,
-- então segue de onde está; quem começa agora entra por Provérbios 1 (sequência 1).
-- Roda antes do sync-content, que já lê os arquivos com a sequência nova.
update public.study_contents
   set sequence = sequence + 100
 where area = 'espiritualidade' and sequence < 100;
