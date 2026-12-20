-- Disposable DB only: no real provider users, sessions, secrets or history.
create role anon;
create role authenticated;
create schema auth;
create schema extensions;
create extension pgcrypto schema extensions;
create table auth.users(id uuid primary key,email text);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id));
create function auth.uid() returns uuid language sql stable as $$ select (nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb) $$;
\i /work/supabase/migrations/20261213000200_adiguncyberspace_product_accounts.sql
\i /work/supabase/migrations/20261220000100_adiguncyberspace_private_projects.sql
insert into auth.users values ('11111111-1111-4111-8111-111111111111','a@example.test'),('22222222-2222-4222-8222-222222222222','b@example.test');
insert into auth.sessions values ('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111'),('44444444-4444-4444-8444-444444444444','22222222-2222-4222-8222-222222222222');
insert into adiguncyberspace_private.product_accounts(user_id,login_email,password_hash) select id,email,'synthetic-only-no-real-password' from auth.users;
insert into adiguncyberspace_private.verified_sessions(session_id,user_id,expires_at) select id,user_id,statement_timestamp()+interval '1 hour' from auth.sessions;
insert into adiguncyberspace_private.account_worker_key(proof_hash) values(sha256(convert_to(repeat('p',72),'UTF8')));
set role anon;
do $$begin begin perform public.adiguncyberspace_private_projects(repeat('p',72),'list');raise exception 'Anon unexpectedly allowed';exception when insufficient_privilege then null;end;end $$;
reset role;
set role authenticated;
do $$
declare proof text=repeat('p',72); p uuid='55555555-5555-4555-8555-555555555555'; r jsonb;
begin
 perform set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"33333333-3333-4333-8333-333333333333","is_anonymous":false}',false);
 begin perform 1 from adiguncyberspace_private.learning_projects;raise exception 'Direct table unexpectedly allowed';exception when insufficient_privilege then null;end;
 begin perform public.adiguncyberspace_private_projects('wrong-proof','list');raise exception 'Wrong proof allowed';exception when insufficient_privilege then null;end;
 r=public.adiguncyberspace_private_projects(proof,'save',p,0,'A project','{"workspace":{"answers":[],"bookmarks":[]}}');assert r->>'version'='1','A create';
 r=public.adiguncyberspace_private_projects(proof,'read',p);assert r->>'title'='A project','A read';
 r=public.adiguncyberspace_private_projects(proof,'profile-save',null,null,null,'{"displayName":"A name","avatar":""}');assert r->>'displayName'='A name','A profile saved';
 r=public.adiguncyberspace_private_projects(proof,'profile-save',null,null,null,jsonb_build_object('displayName','A name','avatar','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGO8st6cgYGBiYGBgYGBAQAVfwG+TQhj5gAAAABJRU5ErkJggg=='));assert r->>'avatar'='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGO8st6cgYGBiYGBgYGBAQAVfwG+TQhj5gAAAABJRU5ErkJggg==','A real PNG thumbnail stored';
 begin perform public.adiguncyberspace_private_projects(proof,'profile-save',null,null,null,'{"displayName":"A","avatar":"data:image/svg+xml;base64,PHN2Zz4="}');raise exception 'SVG accepted';exception when invalid_parameter_value then null;end;
 perform set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","session_id":"44444444-4444-4444-8444-444444444444","is_anonymous":false}',false);
 assert public.adiguncyberspace_private_projects(proof,'list')='[]'::jsonb,'B list empty';
 r=public.adiguncyberspace_private_projects(proof,'profile-read');assert r->>'displayName'='','B profile does not show A';assert r->>'avatar'='','B avatar does not show A';
 begin perform 1 from adiguncyberspace_private.user_profiles;raise exception 'Direct profile table allowed';exception when insufficient_privilege then null;end;
 assert public.adiguncyberspace_private_projects(proof,'read',p) is null,'B direct read denied';
 r=public.adiguncyberspace_private_projects(proof,'save',p,1,'B overwrites A','{}');assert r->>'conflict'='true','B cannot overwrite A';
 assert public.adiguncyberspace_private_projects(proof,'delete',p,1) is null,'B cannot delete A';
 perform set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"33333333-3333-4333-8333-333333333333","is_anonymous":false}',false);
 r=public.adiguncyberspace_private_projects(proof,'save',p,1,'A revision 2','{}');assert r->>'version'='2','A update';
 r=public.adiguncyberspace_private_projects(proof,'save',p,1,'stale','{}');assert r->>'conflict'='true','stale update denied';
 r=public.adiguncyberspace_private_projects(proof,'delete',p,1);assert r->>'conflict'='true','stale delete denied';
 r=public.adiguncyberspace_private_projects(proof,'delete',p,2);assert r->>'deleted'='true','A delete';
end $$;
reset role;
delete from adiguncyberspace_private.verified_sessions where user_id='11111111-1111-4111-8111-111111111111';
set role authenticated;
do $$begin begin perform public.adiguncyberspace_private_projects(repeat('p',72),'list');raise exception 'Revoked session allowed';exception when insufficient_privilege then null;end;end $$;
reset role;
select 'PASS: actual PostgreSQL ACL, A/B direct IDs/CRUD/profile/image isolation, revisions and revoked-session denial' as result;
