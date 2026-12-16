import test from 'node:test';
import assert from 'node:assert/strict';
import {transferInput,VOLUME_UNITS} from '../public/transfer-quantities.mjs';
import {measuredRate,transferSeconds} from '../public/analysis-tools.mjs';
test('real transfer quantities distinguish measured throughput and efficiency forecasts',()=>{
 const rate=v=>measuredRate(transferInput('rate',v));
 assert.equal(rate({volume:'12.5',unit:'MB',seconds:'1'}).bitsPerSecond,100000000);
 assert.equal(rate({volume:'1',unit:'MiB',seconds:'1'}).bytesPerSecond,1048576);
 assert.equal(rate({volume:'8',unit:'bit',seconds:'1'}).bytesPerSecond,1);
 assert.equal(rate({volume:'0',unit:'B',seconds:'2'}).bitsPerSecond,0);
 const t=transferSeconds(transferInput('transfer',{volume:'1',unit:'MB',capacity:'10000000',efficiency:'80'}));assert.equal(t.seconds,1);
 assert.equal(transferSeconds(transferInput('transfer',{volume:'8',unit:'bit',capacity:'8',efficiency:'50'})).seconds,2);
 assert.equal(VOLUME_UNITS.MB,1e6);assert.equal(VOLUME_UNITS.MiB,2**20);
});
test('quantity contracts reject blanks, wrong units, invalid time and numeric overflow',()=>{
 const good={volume:'1',unit:'B',seconds:'1'};
 for(const patch of [{volume:''},{volume:'-1'},{volume:'Infinity'},{unit:'__proto__'},{unit:'GB?'},{seconds:'0'},{seconds:''},{seconds:'-1'},{volume:'1e308',unit:'MB'},{volume:Number.MIN_VALUE,unit:'bit'}])assert.throws(()=>transferInput('rate',{...good,...patch}));
 assert.throws(()=>transferInput('unknown',good));
 for(const efficiency of ['',0,-1,101,Infinity])assert.throws(()=>transferInput('transfer',{volume:'1',unit:'B',capacity:'8',efficiency}));
});
