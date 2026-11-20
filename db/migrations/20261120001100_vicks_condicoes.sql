-- AVIKs — Migration: condições especiais do Vicks (machucado ao brincar, doente por descuido).
-- A farmácia passa a só curar essas condições; quem estava com saúde baixa entra como doente.

alter table public.vicks_state add column if not exists hurt boolean not null default false;
alter table public.vicks_state add column if not exists sick boolean not null default false;
update public.vicks_state set sick = true where saude < 30;
