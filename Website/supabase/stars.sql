-- How many pets have been sent to their star, for the number on about.html. setup.sql already has this; run it on a database made before 2026-12-31.
-- Only a random number per pet is kept: no name, picture, day or address. The same pet is never counted twice.
create table if not exists songnong.stars(id text primary key check (id ~ '^[A-Za-z0-9_-]{16}$'));
alter table songnong.stars enable row level security;
revoke all on songnong.stars from public;
create or replace function public.sn_star(id text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from songnong.stars s where s.id = sn_star.id) then return; end if;
  perform songnong.gate('star', 100);
  insert into songnong.stars values (sn_star.id) on conflict do nothing;
end $$;
create or replace function public.sn_stars() returns int language sql stable security definer set search_path = '' as $$ select count(*)::int from songnong.stars $$;
revoke all on function public.sn_star, public.sn_stars from public;
grant execute on function public.sn_star, public.sn_stars to anon, authenticated;
notify pgrst, 'reload schema';
