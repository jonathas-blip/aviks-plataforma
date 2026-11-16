-- AVIKs — Migration: avatar ilustrado (imagens em public/avatares).
-- Escolhas gratuitas: homem/mulher, cabelo liso/afro e 5 tons de pele (tom1 = mais claro … tom5 = mais escuro).

alter table public.avatars drop constraint if exists avatars_skin_check;
update public.avatars set skin = case skin
  when 'clara' then 'tom1' when 'media' then 'tom2' when 'morena' then 'tom4' when 'escura' then 'tom5' else 'tom2' end
  where skin not in ('tom1', 'tom2', 'tom3', 'tom4', 'tom5');
alter table public.avatars alter column skin set default 'tom2';
alter table public.avatars add constraint avatars_skin_check check (skin in ('tom1', 'tom2', 'tom3', 'tom4', 'tom5'));

alter table public.avatars add column hair text not null default 'liso' check (hair in ('liso', 'afro'));
