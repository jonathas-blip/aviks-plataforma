-- AVIKs — Migration: penteados novos do Vicks (grupos menino e menina).

alter table public.avatars drop constraint if exists avatars_hair_check;
alter table public.avatars add constraint avatars_hair_check check (hair in (
  'mechas', 'repartido', 'topete', 'careca', 'cachos', 'espetado', 'moicano', 'undercut', 'afro', 'dreads', 'samurai', 'tigela', 'emo',
  'chanel', 'ondas', 'rabo', 'coque', 'cachos-longos', 'chiquinhas', 'tranca', 'liso-longo', 'hime', 'coque-duplo', 'afro-puff', 'pixie',
  'rabo-alto', 'volumoso'
));
