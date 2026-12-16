import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync(new URL('../docs/migrations/hallo/METHOD_REFERENCE_MANIFEST.json',import.meta.url))),data=JSON.parse(readFileSync(new URL('../public/knowledge-records.json',import.meta.url)));
test('DHCP planning notes merge into existing knowledge without pretending to configure a network',()=>{
 assert.equal(manifest.records.length,2);assert.equal(manifest.callableEntriesIncluded,0);assert.equal(data.records.length,624);
 for(const row of manifest.records){assert.equal(row.targetRecord,'topic-dhcp');assert.equal(row.mergedIntoExistingReference,true);const target=data.records.find(r=>r.id===row.targetRecord),note=target.details.retainedMethods.find(r=>r.title===row.sourceName);assert.equal(note.formula,row.formula);assert.equal(note.note,row.note);assert.equal(note.kind,'reference-only');assert.match(note.scope,/no DHCP server/);assert.ok(!target.run&&!target.nativeToolId)}
 assert.ok(!data.records.some(r=>r.id.startsWith('method-dhcp-')));
});
