-- ส่งน้องส่องดาว: pets kept with an account, so that an owner can open them on any device. Run once, after setup.sql. Running it again is harmless and keeps all data.
-- Signing in is optional. Only a pet its owner chose to keep with an account is here, and only that owner can read it.
-- As in setup.sql, the tables cannot be reached by the web API. The site calls the sn_ functions, which know the owner by auth.uid().
create table if not exists songnong.pets(
  owner uuid not null references auth.users on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9_-]{16}$'),
  body jsonb not null check (jsonb_typeof(body) = 'object' and length(body::text) <= 400000),      -- everything but the pictures, which are files
  rev int not null default 1, changed timestamptz not null default now(),
  primary key (owner, id));
alter table songnong.pets enable row level security;
revoke all on songnong.pets from public;

create or replace function songnong.me() returns uuid language plpgsql stable set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'not signed in'; end if;
  return u;
end $$;

-- the owner's pets, the one changed last first
create or replace function public.sn_pets() returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', p.id, 'rev', p.rev, 'name', p.body->>'name') order by p.changed desc), '[]') from songnong.pets p where p.owner = songnong.me()
$$;
create or replace function public.sn_pet(id text) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('rev', p.rev, 'body', p.body) from songnong.pets p where p.owner = songnong.me() and p.id = sn_pet.id
$$;

-- keeps a pet. rev = the one this device saw last, 0 for a pet that is new here. When another device was faster, nothing is written and what is here comes back
create or replace function public.sn_keep(id text, body jsonb, rev int) returns json language plpgsql security definer set search_path = '' as $$
declare u uuid := songnong.me(); r int; was songnong.pets;
begin
  perform songnong.gate('keep', 3000);
  if sn_keep.rev = 0 then
    perform pg_advisory_xact_lock(hashtextextended(u::text, 0));
    if (select count(*) from songnong.pets p where p.owner = u) >= 20 then raise exception 'full'; end if;
    insert into songnong.pets as p(owner, id, body) values (u, sn_keep.id, sn_keep.body) on conflict on constraint pets_pkey do nothing returning p.rev into r;
  else
    update songnong.pets p set body = sn_keep.body, rev = p.rev + 1, changed = now() where p.owner = u and p.id = sn_keep.id and p.rev = sn_keep.rev returning p.rev into r;
  end if;
  if r is not null then return json_build_object('ok', true, 'rev', r); end if;
  select * into was from songnong.pets p where p.owner = u and p.id = sn_keep.id;
  if not found then return json_build_object('ok', false, 'gone', true); end if;      -- removed on another device
  return json_build_object('ok', false, 'rev', was.rev, 'body', was.body);
end $$;

-- a pet is removed for good, and with it the memorial page that was open to visitors. The files are removed by the site first
create or replace function songnong.unpage(body jsonb) returns void language sql set search_path = '' as $$
  delete from songnong.memorials m where m.id = body->'page'->>'id' and m.owner = songnong.h(body->'page'->>'secret')
$$;
create or replace function public.sn_drop(id text) returns void language plpgsql security definer set search_path = '' as $$
declare b jsonb;
begin
  delete from songnong.pets p where p.owner = songnong.me() and p.id = sn_drop.id returning p.body into b;
  perform songnong.unpage(b);
end $$;
-- the account and everything kept with it
create or replace function public.sn_bye() returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := songnong.me();
begin
  perform songnong.unpage(p.body) from songnong.pets p where p.owner = u;
  delete from auth.users where id = u;
end $$;

revoke all on function songnong.me, songnong.unpage from public;
revoke all on function public.sn_pets, public.sn_pet, public.sn_keep, public.sn_drop, public.sn_bye from public, anon;
grant execute on function public.sn_pets, public.sn_pet, public.sn_keep, public.sn_drop, public.sn_bye to authenticated;

-- pictures: small jpegs in a private place, <owner>/<pet>/<name>.jpg. An owner reaches only their own, at most 400
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values ('pets', 'pets', false, 300000, array['image/jpeg'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create or replace function songnong.room() returns boolean language sql stable security definer set search_path = '' as $$
  select count(*) < 400 from storage.objects o where o.bucket_id = 'pets' and (storage.foldername(o.name))[1] = auth.uid()::text
$$;
revoke all on function songnong.room from public;
grant usage on schema songnong to authenticated;      -- only to call room(); the tables stay closed
grant execute on function songnong.room to authenticated;
drop policy if exists "songnong see" on storage.objects;
drop policy if exists "songnong add" on storage.objects;
drop policy if exists "songnong remove" on storage.objects;
create policy "songnong see" on storage.objects for select to authenticated using (bucket_id = 'pets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "songnong add" on storage.objects for insert to authenticated with check (bucket_id = 'pets' and name ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{16}/[0-9a-f]{40}\.jpg$' and (storage.foldername(name))[1] = (select auth.uid())::text and songnong.room());
create policy "songnong remove" on storage.objects for delete to authenticated using (bucket_id = 'pets' and (storage.foldername(name))[1] = (select auth.uid())::text);
notify pgrst, 'reload schema';
