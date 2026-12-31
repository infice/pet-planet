-- ส่งน้องส่องดาว: where memorial pages are kept once an owner opens one to visitors.
-- Run it once in the SQL editor of the Supabase project. Running it again is harmless and keeps all data.
-- The tables sit in their own schema, which the web API cannot reach. The site only calls the sn_ functions below.
-- An owner proves a page is theirs with a secret kept in their browser; only its hash is stored here.
create schema if not exists songnong;
revoke all on schema songnong from public;

create table if not exists songnong.memorials(
  id text primary key check (id ~ '^[A-Za-z0-9_-]{16}$'),          -- in the link, cannot be guessed
  owner bytea not null,                                             -- sha256 of the owner's secret
  card text not null check (length(card) between 20 and 800 and card ~ '^[A-Za-z0-9_-]+$'),      -- name, coat, place and words, packed by memorial.js
  photo text check (length(photo) <= 600000 and photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'),
  open boolean not null default true,
  made timestamptz not null default now(), changed timestamptz not null default now());

create table if not exists songnong.memories(
  pet text not null references songnong.memorials on delete cascade, id bigint not null,      -- id = when it was written, in ms
  words text not null default '' check (length(words) <= 1000),
  pic text check (length(pic) <= 600000 and pic ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'),
  primary key (pet, id));

create table if not exists songnong.offerings(
  pet text not null references songnong.memorials on delete cascade, who bytea not null,      -- who = sha256 of the visitor's random number
  part text not null, kind text not null, at timestamptz not null default now(),
  primary key (pet, who, part),                                     -- one flower and one candle from each visitor
  check ((part = 'flower' and kind in ('Daisy_White','Daisy_Blush','Daisy_Lavender')) or (part = 'candle' and kind = 'Candle_Jar')));

create table if not exists songnong.hits(who bytea, what text, day date default current_date, n int not null default 1, primary key (who, what, day));
create table if not exists songnong.salt(one boolean primary key default true check (one), v text not null default gen_random_uuid()::text);
insert into songnong.salt default values on conflict do nothing;

alter table songnong.memorials enable row level security;
alter table songnong.memories enable row level security;
alter table songnong.offerings enable row level security;
alter table songnong.hits enable row level security;
alter table songnong.salt enable row level security;

create or replace function songnong.h(t text) returns bytea language sql immutable set search_path = '' as $$ select sha256(convert_to(t, 'UTF8')) $$;

-- stops one address from filling the database. Addresses are kept only as a salted hash, for one day
create or replace function songnong.gate(what text, most int) returns void language plpgsql set search_path = '' as $$
declare r json := nullif(current_setting('request.headers', true), '')::json; ip text; c int;
begin
  ip := coalesce(r->>'cf-connecting-ip', split_part(r->>'x-forwarded-for', ',', 1), '-');
  delete from songnong.hits where day < current_date;
  insert into songnong.hits as h(who, what) values (songnong.h((select v from songnong.salt) || current_date || ip), gate.what)
    on conflict on constraint hits_pkey do update set n = h.n + 1 returning n into c;
  if c > most then raise exception 'too many today'; end if;
end $$;

create or replace function songnong.mine(pet text, secret text) returns void language plpgsql stable set search_path = '' as $$
begin
  if not exists (select 1 from songnong.memorials m where m.id = mine.pet and m.owner = songnong.h(mine.secret)) then raise exception 'not yours'; end if;
end $$;

-- owner: open a page, or update it. photo: null keeps the one that is there, '' takes it away
create or replace function public.sn_put(id text, secret text, card text, photo text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(secret) < 32 then raise exception 'bad secret'; end if;
  if exists (select 1 from songnong.memorials m where m.id = sn_put.id) then
    perform songnong.mine(sn_put.id, secret);
    perform songnong.gate('change', 1000);
    update songnong.memorials m set card = sn_put.card, photo = case when sn_put.photo is null then m.photo else nullif(sn_put.photo, '') end, open = true, changed = now() where m.id = sn_put.id;
  else
    perform songnong.gate('open', 60);
    insert into songnong.memorials(id, owner, card, photo) values (sn_put.id, songnong.h(secret), sn_put.card, nullif(sn_put.photo, ''));
  end if;
end $$;

-- owner: a memory visitors may see
create or replace function public.sn_remember(pet text, secret text, id bigint, words text, pic text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform songnong.mine(sn_remember.pet, secret);
  perform songnong.gate('change', 1000);
  if (select count(*) from songnong.memories m where m.pet = sn_remember.pet and m.id <> sn_remember.id) >= 100 then raise exception 'full'; end if;
  insert into songnong.memories as m(pet, id, words, pic) values (sn_remember.pet, sn_remember.id, sn_remember.words, nullif(sn_remember.pic, ''))
    on conflict on constraint memories_pkey do update set words = excluded.words, pic = excluded.pic;
end $$;

create or replace function public.sn_forget(pet text, secret text, id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform songnong.mine(sn_forget.pet, secret);
  delete from songnong.memories m where m.pet = sn_forget.pet and m.id = sn_forget.id;
end $$;

-- owner: no more visitors. What people left stays for when the page is opened again
create or replace function public.sn_close(id text, secret text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform songnong.mine(sn_close.id, secret);
  update songnong.memorials m set open = false, changed = now() where m.id = sn_close.id;
end $$;

-- owner: the page and everything on it are gone for good
create or replace function public.sn_erase(id text, secret text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform songnong.mine(sn_erase.id, secret);
  delete from songnong.memorials m where m.id = sn_erase.id;
end $$;

-- anyone with the link. Null when there is no such page or it is closed
create or replace function public.sn_visit(id text) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('card', m.card, 'photo', m.photo, 'mem', coalesce((select json_agg(json_build_object('d', r.id, 't', r.words, 'pic', r.pic is not null) order by r.id desc)
    from songnong.memories r where r.pet = m.id), '[]')) from songnong.memorials m where m.id = sn_visit.id and m.open
$$;
create or replace function public.sn_picture(pet text, id bigint) returns text language sql stable security definer set search_path = '' as $$
  select r.pic from songnong.memories r join songnong.memorials m on m.id = r.pet where r.pet = sn_picture.pet and r.id = sn_picture.id and m.open
$$;

-- what people left, oldest first: the visitor's own and the newest others, as many as fit on the island
create or replace function public.sn_offerings(pet text, visitor text) returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('kind', kind, 'mine', mine, 'd', d) order by d), '[]') from (
    select o.kind, o.who = songnong.h(visitor) as mine, (extract(epoch from o.at) * 1000)::bigint as d from songnong.offerings o
    join songnong.memorials m on m.id = o.pet where o.pet = sn_offerings.pet and m.open order by mine desc, o.at desc limit 24) t
$$;
create or replace function public.sn_leave(pet text, visitor text, kind text) returns void language plpgsql security definer set search_path = '' as $$
declare p text := case when sn_leave.kind like 'Candle%' then 'candle' else 'flower' end;
begin
  if length(visitor) < 32 then raise exception 'bad visitor'; end if;
  if not exists (select 1 from songnong.memorials m where m.id = sn_leave.pet and m.open) then raise exception 'closed'; end if;
  perform songnong.gate('leave', 300);
  insert into songnong.offerings as o(pet, who, part, kind) values (sn_leave.pet, songnong.h(visitor), p, sn_leave.kind)
    on conflict on constraint offerings_pkey do update set kind = excluded.kind, at = now();
end $$;

revoke all on all functions in schema songnong from public;
revoke all on function public.sn_put, public.sn_remember, public.sn_forget, public.sn_close, public.sn_erase, public.sn_visit, public.sn_picture, public.sn_offerings, public.sn_leave from public;
grant execute on function public.sn_put, public.sn_remember, public.sn_forget, public.sn_close, public.sn_erase, public.sn_visit, public.sn_picture, public.sn_offerings, public.sn_leave to anon, authenticated;

-- how many pets have been sent to their star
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
