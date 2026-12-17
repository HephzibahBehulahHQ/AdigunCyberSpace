import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {subnetDetails,permissionDetails,umaskDetails,passwordSpace,transferSeconds,privateAddress,hexDecode,textHex,base64Decode,base64Encode,jwtInspect,measuredRate,bandwidthDelay,ANALYSIS_TOOLS} from '../public/analysis-tools.mjs';
test('IPv4 boundaries and RFC3021 host semantics are calculated, not guessed',()=>{
 assert.equal(subnetDetails('192.0.2.44/24').network,'192.0.2.0');assert.equal(subnetDetails('192.0.2.44/0').addresses,4294967296);
 assert.equal(subnetDetails('192.0.2.44/31').usable,2);assert.equal(subnetDetails('192.0.2.44/32').usable,1);
 for(const x of ['300.0.0.1/24','1.2.3.4/33','1.2.3.4/1/2','1.2.3/24','1.2.3.4/2.5'])assert.throws(()=>subnetDetails(x));
 assert.equal(privateAddress('172.16.0.1').rfc1918,true);assert.equal(privateAddress('172.32.0.1').rfc1918,false);
});
test('umask uses bit clearing rather than the incorrect legacy subtraction',()=>{
 assert.equal(permissionDetails('640'),'rw-r-----');assert.equal(umaskDetails('666 027').result,'640');
 assert.equal(umaskDetails('640 022').result,'640');assert.equal(umaskDetails('777 777').result,'000');
 for(const s of ['888','640 999','foo'])assert.throws(()=>umaskDetails(s));
});
test('UTF8 transformations preserve non-ASCII and refuse malformed data',()=>{
 const s='HB · Ẹ káàbọ̀';assert.equal(hexDecode(textHex(s)),s);assert.equal(base64Decode(base64Encode(s)),s);
 for(const bad of ['0','gg','c0 af'])assert.throws(()=>hexDecode(bad));for(const bad of ['=','YQ','%%%%'])assert.throws(()=>base64Decode(bad));
});
test('models state their assumptions and JWT inspection never claims verification',()=>{
 assert.equal(passwordSpace('2 10').bits,10);assert.equal(transferSeconds('1000000 10000000 80').seconds,1);
 for(const s of ['1 -2','0 2','2 0','2 1.5'])assert.throws(()=>passwordSpace(s));
 for(const s of ['1 0 80','1 2 0','1 2 101'])assert.throws(()=>transferSeconds(s));
 const r=jwtInspect(ANALYSIS_TOOLS.find(t=>t.id==='jwt').example);assert.equal(r.verified,false);assert.equal(r.payload.sub,'training');assert.throws(()=>jwtInspect('not.a.token'));
});
test('retained library contains actual bounded records with source paths, no capacity targets',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../public/knowledge-records.json',import.meta.url)));assert.equal(d.records.length,624);
 assert.equal(new Set(d.records.map(r=>r.id)).size,624);for(const r of d.records){assert.ok(r.title&&r.source&&r.details);assert.notEqual(r.category,'targets');}
 assert.equal(new Set(ANALYSIS_TOOLS.map(x=>x.id)).size,22);
});

test('measured throughput and bandwidth-delay use stated units and reject invalid intervals',()=>{
 assert.equal(measuredRate('1000000 2').bitsPerSecond,4000000);assert.equal(measuredRate('0 2').bitsPerSecond,0);assert.equal(bandwidthDelay('100000000 20').bytes,250000);assert.equal(bandwidthDelay('100000000 0').bits,0);
 for(const x of ['10 0','10 -1','10','x y'])assert.throws(()=>measuredRate(x));for(const x of ['1 -2','-1 2','Infinity 2'])assert.throws(()=>bandwidthDelay(x));
});

test('non-cyber resources and numeric Python/data topics are routed out of CyberSpace',()=>{
 const records=JSON.parse(fs.readFileSync(new URL('../public/knowledge-records.json',import.meta.url))).records;
 for(const name of ['Kaggle','All About Circuits','Bible Gateway','Figma','PDF Drive'])assert.ok(!records.some(r=>r.title===name));
 assert.ok(records.some(r=>r.title==='Wireshark'));assert.ok(records.some(r=>r.title==='PortSwigger Academy'));assert.ok(!records.some(r=>['topic-pandas','topic-numpy','topic-scikit-learn'].includes(r.id)));
});

test('all real analysis modes have discoverable local Studio destinations in four languages',async()=>{
 const {analysisSearchEntries}=await import('../public/retained-workbench.mjs');
 for(const locale of ['en','de','yo','pcm']){const entries=analysisSearchEntries(locale);assert.equal(entries.length,22);assert.ok(entries.every(x=>x.title&&x.mode==='tools'));assert.equal(new Set(entries.map(x=>x.id)).size,22);assert.ok(entries.some(x=>x.id==='umask'));}
});

test('resource measurements combine usage aliases without invented host access',async()=>{const {resourceUsage,loadPerCore,portRange}=await import('../public/analysis-tools.mjs');const r=resourceUsage('25 100');assert.equal(r.usedPercent,25);assert.equal(r.remaining,75);assert.equal(resourceUsage('0 100').usedPercent,0);assert.equal(resourceUsage('100 100').remaining,0);for(const x of ['101 100','-1 100','1 0','NaN 1','1 2 3'])assert.throws(()=>resourceUsage(x));assert.equal(loadPerCore('2.5 4').loadPerCore,.625);for(const x of ['1 0','1 1.5','-1 2','Infinity 2'])assert.throws(()=>loadPerCore(x));assert.equal(portRange('0').reserved,true);assert.match(portRange('1023').range,/System/);assert.match(portRange('1024').range,/User/);assert.match(portRange('49151').range,/User/);assert.match(portRange('49152').range,/Dynamic/);assert.equal(portRange('65535').port,65535);for(const x of ['65536','-1','1.5','1 2',''])assert.throws(()=>portRange(x));});
