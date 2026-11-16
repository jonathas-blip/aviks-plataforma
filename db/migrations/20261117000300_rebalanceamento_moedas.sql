-- AVIKs — Migration: rebalanceamento da economia de moedas.
-- A estrela verde de treino passa a valer 2 moedas (antes 3). As estrelas de estudo continuam
-- sendo a fonte principal; treinos, conquistas e bônus semanal são complementos.
-- (Valores de conquistas e do bônus semanal ficam no código; os já resgatados mantêm o valor gravado.)

create or replace function public.workout_coins()
returns integer
language sql
immutable
as $$ select 2 $$;
