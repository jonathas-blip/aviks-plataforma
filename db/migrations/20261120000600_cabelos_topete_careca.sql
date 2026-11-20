-- AVIKs — Migration: cabelos novos do Vicks (topete e careca).

alter table public.avatars drop constraint if exists avatars_hair_check;
alter table public.avatars add constraint avatars_hair_check
  check (hair in ('mechas', 'repartido', 'topete', 'careca', 'cachos', 'cachos-longos', 'chanel', 'ondas', 'rabo', 'coque'));
