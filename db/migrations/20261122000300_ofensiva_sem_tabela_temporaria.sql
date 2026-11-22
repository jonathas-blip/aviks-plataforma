-- Ofensiva da dupla sem tabela temporária (função estável não pode criar tabela).
create or replace function public.friend_streak(a uuid, b uuid)
returns table (streak int, started date, both_today boolean)
language plpgsql stable security definer set search_path = public as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  da date[]; dbb date[];
  d date; n int := 0; inicio date := null; ambos boolean;
begin
  select coalesce(array_agg(x.day), '{}') into da from public.active_days(a, hoje - 400) x;
  select coalesce(array_agg(x.day), '{}') into dbb from public.active_days(b, hoje - 400) x;
  ambos := hoje = any(da) and hoje = any(dbb);
  d := case when ambos then hoje else hoje - 1 end;
  while d = any(da) and d = any(dbb) loop
    n := n + 1; inicio := d; d := d - 1;
  end loop;
  return query select n, inicio, ambos;
end $$;
revoke all on function public.friend_streak(uuid, uuid) from public;
