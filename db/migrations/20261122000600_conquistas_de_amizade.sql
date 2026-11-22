-- Números sociais da própria pessoa para as conquistas de amizade:
-- amigos aceitos, maior parceria atual (dias seguidos com um amigo) e presentes enviados.
create or replace function public.my_social_stats()
returns table (friends int, best_partnership int, gifts_sent int)
language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then return query select 0, 0, 0; return; end if;
  return query
  select
    (select count(*)::int from public.friendships f where f.status = 'aceita' and me in (f.requester, f.addressee)),
    coalesce((select max(s.streak)::int from public.friendships f
              cross join lateral public.friend_streak(me, case when f.requester = me then f.addressee else f.requester end) s
              where f.status = 'aceita' and me in (f.requester, f.addressee)), 0),
    (select count(*)::int from public.gifts g where g.sender = me);
end $$;
revoke all on function public.my_social_stats() from public;
grant execute on function public.my_social_stats() to educacao_app;
