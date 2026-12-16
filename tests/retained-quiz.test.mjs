import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=name=>JSON.parse(fs.readFileSync(new URL('../'+name,import.meta.url)));
test('all eight retained prompts have unique graded answers, provenance and official sources',()=>{
 const retained=read('learning-source/quizzes/hallo-retained.json').questions,all=read('public/catalogue.json').questions;
 assert.equal(retained.length,8);assert.equal(new Set(all.map(x=>x.id)).size,102);
 for(const q of retained){assert.equal(q.options.filter(x=>x===q.answer).length,1);assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.explanation&&q.provenance);assert.equal(new URL(q.source).protocol,'https:');assert.deepEqual(all.find(x=>x.id===q.id),q);}
 assert.ok(!retained.some(x=>x.prompt.includes('most common')));assert.ok(!retained.some(x=>x.answer.includes('P@ssw0rd')));
});
