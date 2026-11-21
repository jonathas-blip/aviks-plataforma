-- Vicks em duas peças (blusa + calça): quem está sem camiseta ou sem calça ganha as básicas (grátis) vestidas.
-- Conjuntos completos continuam cobrindo o corpo todo; a calça básica fica por baixo, sem aparecer.
update public.avatars
   set equipped = equipped || '{"roupa": "camiseta-basica"}'::jsonb
 where coalesce(equipped->>'roupa', '') = '';

update public.avatars
   set equipped = equipped || '{"calca": "calca-basica"}'::jsonb
 where coalesce(equipped->>'calca', '') = '';
