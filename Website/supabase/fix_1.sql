-- Two small corrections to setup.sql, which already has them. For the database that was set up before 2026-12-30 09:00 UTC.
create or replace function public.sn_remember(pet text, secret text, id bigint, words text, pic text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform songnong.mine(sn_remember.pet, secret);
  perform songnong.gate('change', 1000);
  if (select count(*) from songnong.memories m where m.pet = sn_remember.pet and m.id <> sn_remember.id) >= 100 then raise exception 'full'; end if;
  insert into songnong.memories as m(pet, id, words, pic) values (sn_remember.pet, sn_remember.id, sn_remember.words, nullif(sn_remember.pic, ''))
    on conflict on constraint memories_pkey do update set words = excluded.words, pic = excluded.pic;
end $$;
create or replace function public.sn_offerings(pet text, visitor text) returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('kind', kind, 'mine', mine, 'd', d) order by d), '[]') from (
    select o.kind, o.who = songnong.h(visitor) as mine, (extract(epoch from o.at) * 1000)::bigint as d from songnong.offerings o
    join songnong.memorials m on m.id = o.pet where o.pet = sn_offerings.pet and m.open order by mine desc, o.at desc limit 24) t
$$;
