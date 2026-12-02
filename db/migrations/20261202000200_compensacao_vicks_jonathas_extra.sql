-- AVIKs — Complemento da compensação do Vicks (pedido de 02/12/2026): o Jonathas pediu 15 Vicoins no total (os 10 da
-- migration 20261202000100 + estes 5), para recuperar o Vicks depois do ritmo antigo. Mesmo critério e idempotente.
insert into public.achievement_claims (user_id, badge_id, coins)
select u.id, 'compensacao-vicks-2026-12-extra', 5
  from auth.users u
  join public.user_roles r on r.user_id = u.id and r.role_id = 'admin'
  left join public.profiles p on p.id = u.id
 where coalesce(p.full_name, u.raw_user_meta_data->>'full_name', '') ilike 'jonathas%'
on conflict (user_id, badge_id) do nothing;
