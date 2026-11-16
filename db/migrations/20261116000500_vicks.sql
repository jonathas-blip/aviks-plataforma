-- AVIKs — Migration: o Vicks (mascote de geleia) substitui o avatar ilustrado.
-- Escolhas gratuitas: menino/menina (base), penteado, cor do corpo e cor do cabelo.
-- A coluna skin fica sem uso (mantida para não perder histórico).

alter table public.avatars drop constraint if exists avatars_hair_check;
update public.avatars set hair = case hair when 'afro' then 'cachos' else 'mechas' end
  where hair not in ('mechas', 'repartido', 'cachos', 'cachos-longos', 'chanel', 'ondas', 'rabo', 'coque');
alter table public.avatars alter column hair set default 'mechas';
alter table public.avatars add constraint avatars_hair_check
  check (hair in ('mechas', 'repartido', 'cachos', 'cachos-longos', 'chanel', 'ondas', 'rabo', 'coque'));

alter table public.avatars add column color text not null default 'azul'
  check (color in ('azul', 'rosa', 'amarelo', 'vermelho', 'verde', 'roxo', 'laranja', 'agua'));
alter table public.avatars add column hair_color text not null default 'preto'
  check (hair_color in ('castanho', 'preto', 'loiro', 'ruivo', 'rosa', 'azul'));

-- Roupas "camisa-social"/"blazer-executivo" saíram do catálogo.
update public.avatars set equipped = equipped - 'roupa' where equipped ->> 'roupa' in ('camisa-social', 'blazer-executivo');
