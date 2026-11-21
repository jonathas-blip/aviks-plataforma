-- Cabelos pagos: quem já usa um penteado fica com ele de graça (compra registrada com preço 0).
insert into public.avatar_purchases (user_id, item_slug, price)
select user_id, 'cabelo-' || hair, 0
  from public.avatars
 where hair <> 'careca'
on conflict (user_id, item_slug) do nothing;
