import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const data=read('public/catalogue.json');
test('all migrated learning categories and every game have usable source content',()=>{
 assert.equal(data.paths.length,9);assert.equal(data.labs.length,19);assert.equal(data.questions.length,102);assert.equal(data.games.length,12);assert.equal(data.tools.length,154);
 for(const game of data.games){const bank=data.gameQuestions[game.type==='caesar'?'cipher':game.id];assert.ok(bank?.length,game.id);for(const q of bank){assert.equal(typeof q.answer,'string');assert.ok(q.explanation);if(game.type==='multiple_choice')assert.ok(q.options.includes(q.answer));}}
 assert.equal(Object.values(data.gameQuestions).reduce((n,x)=>n+x.length,0),62);
});
test('published references are deduplicated and archive records do not become PDF download links',()=>{
 assert.equal(new Set(data.library.map(x=>x.url)).size,data.library.length);
 assert.equal(data.archive.length,176);
 for(const row of data.archive){assert.equal(row.availability,'catalogue');assert.ok(!row.url||row.url.startsWith('https://openlibrary.org/search?'));assert.ok(!row.download);}
});
test('independent learning runtime manifest matches owned files',()=>{
 const manifest=read('public/learning/asset-manifest.json');
 for(const [name,sha]of Object.entries(manifest.sha256)){const bytes=fs.readFileSync(new URL('../public/learning/'+name,import.meta.url));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),sha,name);}
 assert.ok(manifest.sha256['runtime/pyodide.asm.wasm']);assert.ok(manifest.sha256['scenarios.py']);assert.ok(manifest.sha256['network_lab.py']);
});
