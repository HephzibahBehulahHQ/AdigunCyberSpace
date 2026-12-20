import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import core from '../supabase/functions/adiguncyberspace-accounts/account-core.mjs';
import {createEdgeAccountHandler,PRODUCT_ORIGIN} from '../supabase/functions/adiguncyberspace-accounts/edge-transport.mjs';
import {productServerEnvironment} from '../supabase/functions/adiguncyberspace-accounts/provider-adapter.mjs';
const base='https://fqcbfnktdvqojyezxeis.supabase.co';
const endpoint=base+'/functions/v1/adiguncyberspace-accounts';
const read=path=>fs.readFile(new URL('../'+path,import.meta.url),'utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
const post=(handler,body)=>handler(new Request(endpoint,{method:'POST',headers:{Origin:PRODUCT_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(body)}));
test('identity candidate core and opaque transport are pinned; original account SQL remains unchanged',async()=>{
 for(const [path,expected]of [
 ['supabase/functions/adiguncyberspace-accounts/account-core.mjs','a8dc8dbb796c74670e092b1e460aa408a422bdf61b6bcc85171be82958eaafcb'],
 ['supabase/functions/adiguncyberspace-accounts/edge-transport.mjs','13c131a8b3339659844077944ff9d3a6a1ba2dbf18b8c6eacba4be5912030a58'],
 ['supabase/migrations/20261213000200_adiguncyberspace_product_accounts.sql','6c863141501c058011fe27245e71e43337a1a0dadc7b18bdf6855bcea7993f2c']])
  assert.equal(hash((await read(path)).replaceAll('adiguncyberspace','adigunoscilloscope')),expected);
});
test('migration has only seven exact CyberSpace public RPCs and private ACL/immutable first-entry API boundaries',async()=>{
 const sql=await read('supabase/migrations/20261213000200_adiguncyberspace_product_accounts.sql');
 const names=[...sql.matchAll(/create(?: or replace)? function public\.([a-z_]+)\(/g)].map(x=>x[1]);
 assert.deepEqual([...new Set(names)].sort(),['account_rate_limit','activate_product_account','check_product_password','guest_trial_status','has_verified_product_session','reset_product_password','verify_product_session'].map(s=>'adiguncyberspace_'+s).sort());
 assert.doesNotMatch(sql,/(?:create|alter|drop)\s+(?:schema|table|function)\s+(?:auth|extensions|adigunsps|adigunoscilloscope_private|adiguncabinlighting_private)[.\s]/i);
 assert.match(sql,/expires_ms bigint generated always as \(started_ms \+ 240000\) stored/);
 assert.match(sql,/values\(installation_key,current_ms\) on conflict do nothing/);
 assert.doesNotMatch(sql,/(?:update|delete from|truncate)\s+adiguncyberspace_private\.guest_trials/i);
 for(const table of['product_accounts','verified_sessions','account_worker_key','guest_trials','account_rate_buckets'])assert.match(sql,new RegExp('alter table adiguncyberspace_private\\.'+table+' enable row level security'));
 assert.match(sql,/set search_path = ''/);assert.match(sql,/proof_hash = pg_catalog\.sha256/);assert.match(sql,/factor->>'method' = 'otp'/);
 // These are DDL source guards, not a claim that SQL has executed in PostgreSQL/fqcb.
});
test('real core plus fqcb adapter uses DB clock, exact CyberSpace RPCs/proof and immutable restoration without cookie transport',async()=>{
 const secret='a'.repeat(72),proof='b'.repeat(72),calls=[],leases=new Map();let dbNow=1800000000000;
 const env=productServerEnvironment({providerURL:base,publicKey:'synthetic-publishable',accountSecret:secret,workerProof:proof,fetcher:async(url,init)=>{
  assert.equal(new URL(url).origin,base);assert.equal(init.redirect,'error');assert.equal(init.headers['Content-Profile'],'public');assert.equal(init.headers.Authorization,undefined);const body=JSON.parse(init.body);assert.equal(body.worker_proof,proof);calls.push({url,body});
  if(url.endsWith('/adiguncyberspace_account_rate_limit'))return Response.json(true);
  assert(url.endsWith('/adiguncyberspace_guest_trial_status'));assert.match(body.installation_key,/^[a-f0-9]{64}$/);
  if(body.allow_start&&!leases.has(body.installation_key))leases.set(body.installation_key,{startedAt:dbNow,expiresAt:dbNow+240000});
  return Response.json(leases.has(body.installation_key)?{...leases.get(body.installation_key),serverNow:dbNow}:null);
 }});
 const handler=createEdgeAccountHandler({core,env}),clock=mock.method(Date,'now',()=>1);
 try{
  const first=await post(handler,{step:'guest',allowStart:true,installationId:'ffb7a09c-afbe-4c09-9bad-40dc2159e8ee'});const a=await first.json();assert.equal(a.startedAt,dbNow);assert.equal(a.remainingMs,240000);assert.equal(first.headers.has('Set-Cookie'),false);
  dbNow+=245000;const expired=await post(handler,{step:'guest',allowStart:true,tickets:{trial:a.ticketUpdates.trial}});const b=await expired.json();assert.equal(b.remainingMs,0);assert.equal(b.expiresAt,a.expiresAt);assert.equal(leases.size,1);
  assert.deepEqual(calls.map(x=>new URL(x.url).pathname),['/rest/v1/rpc/adiguncyberspace_account_rate_limit','/rest/v1/rpc/adiguncyberspace_guest_trial_status','/rest/v1/rpc/adiguncyberspace_account_rate_limit','/rest/v1/rpc/adiguncyberspace_guest_trial_status']);
  const publicJSON=JSON.stringify([a,b]);for(const value of[secret,proof,'synthetic-publishable'])assert(!publicJSON.includes(value));
 }finally{clock.mock.restore()}
});
test('provider failures cannot expose server data or mint an offline lease',async()=>{
 const env=productServerEnvironment({providerURL:base,publicKey:'synthetic-public',accountSecret:'a'.repeat(72),workerProof:'b'.repeat(72),fetcher:async()=>{throw Error('private-provider-error')}});
 const r=await post(createEdgeAccountHandler({core,env}),{step:'guest',allowStart:true,installationId:'ffb7a09c-afbe-4c09-9bad-40dc2159e8ee'});assert.equal(r.status,503);assert.deepEqual(await r.json(),{error:'account-unavailable',ticketUpdates:{}});
});
test('server entrypoint reads only independent CyberSpace secrets and fixed function config, without frontend activation',async()=>{
 const entry=await read('supabase/functions/adiguncyberspace-accounts/index.ts'),config=await read('supabase/config.toml');
 assert.match(entry,/ADIGUNCYBERSPACE_ACCOUNT_SECRET/);assert.match(entry,/ADIGUNCYBERSPACE_ACCOUNT_RPC_PROOF/);assert.match(entry,/SUPABASE_ANON_KEY/);assert.doesNotMatch(entry,/SERVICE_ROLE|ADIGUNOSCILLOSCOPE|vncko/);
 assert.match(config,/project_id = "fqcbfnktdvqojyezxeis"/);assert.match(config,/functions\.adiguncyberspace-accounts/);assert.match(config,/verify_jwt = false/);
 assert.doesNotMatch(await read('public/index.html'),/supabase|functions\/v1|account-core|edge-transport/);
});

test("historical canonical backend bytes remain recorded independently of hardening",async()=>{
 for(const [name,expected]of [["account-core.mjs","c745232a47b0750fe118c372b1a4bf676d549a76cf8dd53204042b3e801f8bf8"],["edge-transport.mjs","2c164b5042b0860a0ccbb661858783ddd78d84ebb967db055e9c6ae0210dd230"]])assert.equal(hash((await read("tests/product-account-original-"+name+".txt")).replaceAll("adiguncyberspace","adigunoscilloscope")),expected);
});
