import test from 'node:test';
import assert from 'node:assert/strict';
import {subnetDetails,ANALYSIS_TOOLS} from '../public/analysis-tools.mjs';
import {analysisSearchEntries} from '../public/retained-workbench.mjs';
const integer=text=>text.split('.').reduce((value,octet)=>value*256+Number(octet),0);
test('one existing IPv4 mode exposes actual range, prefix/host bits and host counts',()=>{
 const r=subnetDetails('192.0.2.44/24');
 assert.deepEqual({network:r.network,last:r.last,mask:r.mask,wildcard:r.wildcard,prefix:r.prefix,hostBits:r.hostBits,addresses:r.addresses,usable:r.usable,first:r.firstUsable,end:r.lastUsable},
 {network:'192.0.2.0',last:'192.0.2.255',mask:'255.255.255.0',wildcard:'0.0.0.255',prefix:24,hostBits:8,addresses:256,usable:254,first:'192.0.2.1',end:'192.0.2.254'});
 assert.match(r.rangeScope,/not bits borrowed/);assert.match(r.rangeScope,/actual routing are not checked/);
 assert.equal(ANALYSIS_TOOLS.filter(tool=>tool.id==='subnet').length,1);
 assert.equal(ANALYSIS_TOOLS.length,22);
});
test('every prefix and unsigned address boundary matches an independent division oracle',()=>{
 for(const address of ['0.0.0.0','0.0.0.1','127.255.255.255','128.0.0.0','192.0.2.44','255.255.255.254','255.255.255.255']){
  for(let prefix=0;prefix<=32;prefix++){
   const r=subnetDetails(address+'/'+prefix),size=2**(32-prefix),start=Math.floor(integer(address)/size)*size,end=start+size-1;
   assert.equal(integer(r.network),start);assert.equal(integer(r.last),end);
   assert.equal(r.hostBits,32-prefix);assert.equal(r.addresses,size);
   assert.equal(r.usable,prefix>=31?size:size-2);
   assert.equal(integer(r.firstUsable),prefix>=31?start:start+1);
   assert.equal(integer(r.lastUsable),prefix>=31?end:end-1);
   assert.equal(integer(r.mask)+integer(r.wildcard),2**32-1);
  }
 }
});
test('/31 and /32 retain their actual point-to-point and host-route endpoints',()=>{
 for(const [cidr,first,last,count]of[['192.0.2.45/31','192.0.2.44','192.0.2.45',2],['255.255.255.255/32','255.255.255.255','255.255.255.255',1]]){
  const r=subnetDetails(cidr);assert.equal(r.firstUsable,first);assert.equal(r.lastUsable,last);assert.equal(r.usable,count);
 }
 for(const invalid of ['192.0.2.44','192.0.2.44/-1','192.0.2.44/33','192.0.2.44/24/1','256.0.0.1/24','192.0.2/24'])assert.throws(()=>subnetDetails(invalid));
});
test('four-language search hints lead to the same native mode without raw translation separators',()=>{
 const tool=ANALYSIS_TOOLS.find(tool=>tool.id==='subnet');
 for(const locale of ['en','de','yo','pcm']){
  const entries=analysisSearchEntries(locale).filter(entry=>entry.id==='subnet');
  assert.equal(entries.length,1);assert.equal(entries[0].description,tool.hints[locale]);assert.ok(!entries[0].description.includes('|'));assert.ok(entries[0].description.includes('/0–32'));
 }
});
