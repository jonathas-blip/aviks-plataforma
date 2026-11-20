-- AVIKs — Migration: presente do mês por presença.
--
-- Com 23 check-ins de presença no mesmo mês, a pessoa escolhe uma roupa ou um cenário da loja de graça
-- (um presente por mês). O item entra em avatar_purchases com preço 0; este registro evita repetir no mês.

create table public.monthly_gifts (
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  month      text not null check (month ~ '^\d{4}-\d{2}$'),
  item_slug  text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.monthly_gifts enable row level security;
create policy "presente-do-mes: próprio" on public.monthly_gifts for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
