import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {STUDIOS,FAMILIES,generateSecurityCase,gradeSecurityCase,parseClassicPcap} from '../public/security-academy.mjs';
test('all six Studios have distinct identities and every numbered new case has unambiguous tasks',()=>{
 assert.equal(STUDIOS.length,6);assert.equal(new Set(STUDIOS.map(s=>s.id)).size,6);
 for(const studio of Object.keys(FAMILIES))for(let number=1;number<=100000;number++){
  const c=generateSecurityCase(studio,number);assert.equal(c.number,number);assert.equal(c.version,'security-families-v2');assert.ok(FAMILIES[studio].includes(c.family));assert.equal(c.tasks.length,2);
  for(const t of c.tasks){assert.equal(t.options.length,4);assert.equal(new Set(t.options).size,4);assert.ok(t.options.includes(t.answer));assert.ok(t.explanation);}
 }
});
test('case generation is repeatable and rejects invalid identities and boundaries',()=>{
 assert.deepEqual(generateSecurityCase('soc',99),generateSecurityCase('soc',99));for(const n of [0,100001,NaN,Infinity,1.5,'1'])assert.throws(()=>generateSecurityCase('soc',n));assert.throws(()=>generateSecurityCase('remote-host',1));
});
test('progress distinguishes incomplete, completed and passed investigations',()=>{
 const c=generateSecurityCase('systems',7);assert.equal(gradeSecurityCase(c,{}).status,'attempted');assert.equal(gradeSecurityCase(c,{0:c.tasks[0].answer}).status,'attempted');assert.equal(gradeSecurityCase(c,{0:'wrong',1:'wrong'}).status,'completed');assert.equal(gradeSecurityCase(c,{0:c.tasks[0].answer,1:c.tasks[1].answer}).status,'passed');
});
test('classic PCAP decoder reads the synthetic handshake and rejects malformed input',()=>{
 const data=fs.readFileSync(new URL('../public/downloads/training-handshake.pcap',import.meta.url));const result=parseClassicPcap(data);assert.equal(result.packets,3);assert.equal(result.tcpPackets,3);assert.deepEqual(result.flows.map(x=>x.flags),[2,18,16]);assert.equal(result.flows[0].source,'192.0.2.10');assert.equal(result.flows[0].destinationPort,443);assert.throws(()=>parseClassicPcap(data.subarray(0,data.length-1)),/Truncated/);assert.throws(()=>parseClassicPcap(new Uint8Array(24)),/Unsupported/);const bad=Uint8Array.from(data);bad[20]=101;assert.throws(()=>parseClassicPcap(bad),/Ethernet/);
});
