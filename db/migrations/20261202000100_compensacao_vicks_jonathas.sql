-- AVIKs — Compensação de 10 Vicoins ao Jonathas (pedido de 02/12/2026): o ritmo antigo do Vicks fazia gastar demais
-- com comida e cuidados (corrigido no mesmo dia). Lançada como "conquista" especial para entrar no saldo
-- (star_balance soma achievement_claims) e ficar registrada com nome próprio. Só a conta de administrador do Jonathas;
-- idempotente (a chave user_id + badge_id impede crédito duplo).
insert into public.achievement_claims (user_id, badge_id, coins)
select u.id, 'compensacao-vicks-2026-12', 10
  from auth.users u
  join public.user_roles r on r.user_id = u.id and r.role_id = 'admin'
  left join public.profiles p on p.id = u.id
 where coalesce(p.full_name, u.raw_user_meta_data->>'full_name', '') ilike 'jonathas%'
on conflict (user_id, badge_id) do nothing;
