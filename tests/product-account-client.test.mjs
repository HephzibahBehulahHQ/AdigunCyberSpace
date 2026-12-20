import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import {retryDelay,accountRequest} from '../public/account-client.mjs';
test('provider Retry-After uses real delta/date and never invents a cooldown',()=>{
 assert.equal(retryDelay(new Response('',{headers:{'Retry-After':'17'}})),17000);
 assert.equal(retryDelay(new Response('',{headers:{'Retry-After':'Wed, 01 Jan 2031 00:01:00 GMT'}}),Date.parse('Wed, 01 Jan 2031 00:00:00 GMT')),60000);
 assert.equal(retryDelay(new Response('',{headers:{'Retry-After':'999999999999999999999999999999'}})),null);assert.equal(retryDelay(new Response('',{headers:{'Retry-After':'-1'}})),null);assert.equal(retryDelay(new Response('')),null);assert.equal(retryDelay(new Response('',{headers:{'Retry-After':'unknown'}})),null);
});
test('duplicate in-flight requests do not cause duplicate provider mail attempts',async()=>{
 let resolve,calls=0;const deferred=new Promise(r=>resolve=r);const originalDocument=globalThis.document;globalThis.document={querySelector:()=>null};const fetch=mock.method(globalThis,'fetch',async()=>{calls++;return deferred});
 try{const first=accountRequest({step:'begin',mode:'register',email:'synthetic@example.test',password:'synthetic-only-password'});await assert.rejects(accountRequest({step:'begin'}),/already in progress/);resolve(Response.json({error:'wait-and-retry'},{status:429}));await assert.rejects(first,/did not provide a retry time/);assert.equal(calls,1)}finally{fetch.mock.restore();if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument}
});
