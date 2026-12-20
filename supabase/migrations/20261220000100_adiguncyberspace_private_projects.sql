-- Product-owned ADDITIVE candidate. Requires installed CyberSpace account migration.
-- No global Auth/other product changes. Apply only after reviewed absence/history checks.
create table adiguncyberspace_private.learning_projects (
  user_id uuid not null references adiguncyberspace_private.product_accounts(user_id) on delete cascade,
  id uuid not null,
  title text not null check(length(title) between 1 and 120),
  payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=262144),
  version bigint not null check(version>0),
  updated_at timestamptz not null default statement_timestamp(),
  primary key(user_id,id)
);
alter table adiguncyberspace_private.learning_projects enable row level security;
revoke all on adiguncyberspace_private.learning_projects from public,anon,authenticated;
create table adiguncyberspace_private.user_profiles (
 user_id uuid primary key references adiguncyberspace_private.product_accounts(user_id) on delete cascade,
 display_name text not null default '' check(length(display_name)<=80),
 avatar text not null default '' check(length(avatar)<=6000),
 updated_at timestamptz not null default statement_timestamp()
);
alter table adiguncyberspace_private.user_profiles enable row level security;
revoke all on adiguncyberspace_private.user_profiles from public,anon,authenticated;
-- No direct table API. The sole RPC derives owner from verified provider auth.uid().
create function public.adiguncyberspace_private_projects(
 worker_proof text, operation text, project_id uuid default null,
 expected_version bigint default null, project_title text default null, project_payload jsonb default null
) returns jsonb language plpgsql volatile security definer set search_path=''
as $$
declare subject uuid:=auth.uid(); record adiguncyberspace_private.learning_projects; output jsonb;
begin
 if subject is null or adiguncyberspace_private.worker_is_authorized(worker_proof) is not true
  or adiguncyberspace_private.has_verified_session() is not true then
  raise insufficient_privilege using message='Private product session required';
 end if;
 if operation='sign-out' then
  delete from adiguncyberspace_private.verified_sessions where user_id=subject and session_id::text=auth.jwt()->>'session_id';
  return jsonb_build_object('signedOut',true);
 end if;
 -- Serializes same-user quota/version operations without accepting a client owner.
 perform 1 from adiguncyberspace_private.product_accounts where user_id=subject for update;
 if operation in ('profile-read','profile-save') then
  if operation='profile-save' then
   if project_payload is null or jsonb_typeof(project_payload)<>'object'
    or (select count(*) from jsonb_object_keys(project_payload))<>2
    or jsonb_typeof(project_payload->'displayName')<>'string' or jsonb_typeof(project_payload->'avatar')<>'string'
    or length(project_payload->>'displayName')>80 or length(project_payload->>'avatar')>6000 then raise invalid_parameter_value;end if;
   if project_payload->>'avatar'<>'' then
    if project_payload->>'avatar' !~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$' then raise invalid_parameter_value;end if;
    if left(project_payload->>'avatar',16)='data:image/jpeg;' and substring(decode(split_part(project_payload->>'avatar',',',2),'base64') from 1 for 3)<>decode('ffd8ff','hex') then raise invalid_parameter_value;end if;
    if left(project_payload->>'avatar',15)='data:image/png;' and substring(decode(split_part(project_payload->>'avatar',',',2),'base64') from 1 for 8)<>decode('89504e470d0a1a0a','hex') then raise invalid_parameter_value;end if;
    if left(project_payload->>'avatar',16)='data:image/webp;' and (substring(decode(split_part(project_payload->>'avatar',',',2),'base64') from 1 for 4)<>decode('52494646','hex') or substring(decode(split_part(project_payload->>'avatar',',',2),'base64') from 9 for 4)<>decode('57454250','hex')) then raise invalid_parameter_value;end if;
   end if;
   insert into adiguncyberspace_private.user_profiles(user_id,display_name,avatar) values(subject,btrim(project_payload->>'displayName'),project_payload->>'avatar')
   on conflict(user_id) do update set display_name=excluded.display_name,avatar=excluded.avatar,updated_at=statement_timestamp();
  end if;
  select jsonb_build_object('displayName',p.display_name,'avatar',p.avatar) into output from adiguncyberspace_private.user_profiles p where p.user_id=subject;
  return coalesce(output,jsonb_build_object('displayName','','avatar',''));
 end if;
 if operation='list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'version',p.version,'updatedAt',p.updated_at) order by p.updated_at desc),'[]'::jsonb) into output from adiguncyberspace_private.learning_projects p where p.user_id=subject;
  return output;
 end if;
 if project_id is null or operation not in ('read','save','delete') then raise invalid_parameter_value;end if;
 select * into record from adiguncyberspace_private.learning_projects p where p.user_id=subject and p.id=project_id for update;
 if operation='read' then
  if not found then return null;end if;
  return jsonb_build_object('id',record.id,'title',record.title,'payload',record.payload,'version',record.version,'updatedAt',record.updated_at);
 end if;
 if expected_version is null or expected_version<0 then raise invalid_parameter_value;end if;
 if operation='delete' then
  if record.id is null then return null;end if;
  if record.version<>expected_version then return jsonb_build_object('conflict',true);end if;
  delete from adiguncyberspace_private.learning_projects where user_id=subject and id=project_id;
  return jsonb_build_object('deleted',true);
 end if;
 if project_title is null or length(btrim(project_title)) not between 1 and 120 or project_payload is null or jsonb_typeof(project_payload)<>'object' or octet_length(project_payload::text)>262144 then raise invalid_parameter_value;end if;
 if coalesce(record.version,0)<>expected_version then return jsonb_build_object('conflict',true);end if;
 if record.id is null and (select count(*) from adiguncyberspace_private.learning_projects where user_id=subject)>=100 then raise program_limit_exceeded using message='Project quota reached';end if;
 insert into adiguncyberspace_private.learning_projects(user_id,id,title,payload,version) values(subject,project_id,btrim(project_title),project_payload,1)
 on conflict(user_id,id) do update set title=excluded.title,payload=excluded.payload,version=learning_projects.version+1,updated_at=statement_timestamp()
 returning * into record;
 return jsonb_build_object('id',record.id,'title',record.title,'version',record.version,'updatedAt',record.updated_at);
end;
$$;
revoke all on function public.adiguncyberspace_private_projects(text,text,uuid,bigint,text,jsonb) from public,anon,authenticated;
grant execute on function public.adiguncyberspace_private_projects(text,text,uuid,bigint,text,jsonb) to authenticated;
