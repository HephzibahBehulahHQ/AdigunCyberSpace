import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import{knowledgeSubjects,relatedKnowledge}from'../public/retained-workbench.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../public/knowledge-records.json',import.meta.url))),records=data.records;
test('one subject owns every original source exactly once without modifying the 624 source records',()=>{
 const before=JSON.stringify(records),subjects=knowledgeSubjects(records);assert.equal(subjects.length,416);assert.equal(new Set(subjects.map(s=>s.id)).size,416);assert.equal(subjects.flatMap(s=>s.records).length,624);assert.deepEqual(subjects.flatMap(s=>s.records.map(r=>r.id)).sort(),records.map(r=>r.id).sort());assert.equal(JSON.stringify(records),before);
 const nmap=subjects.filter(s=>s.title.toLowerCase()==='nmap');assert.equal(nmap.length,1);assert.equal(nmap[0].records.length,5);assert.deepEqual(nmap[0].records.map(r=>r.id),['hallo-87','hallo-107','hallo-158','hallo-224','hallo-483']);assert.ok(nmap[0].categories.includes('commandProfiles'));assert.ok(nmap[0].categories.includes('networkTools'));
 assert.equal(subjects.filter(s=>s.title==='01').length,2,'Different numbered learning/OSINT steps must not become the same subject');
 assert.throws(()=>knowledgeSubjects([...records,records[0]]),/unique identity/);
});
test('related reading is deterministic, bounded and excludes the current subject; it never runs a command',()=>{
 const subjects=knowledgeSubjects(records),dns=subjects.find(s=>s.title==='DNS'),before=JSON.stringify(subjects),hits=relatedKnowledge(subjects,'DNS',{excludeId:dns.id});assert.ok(hits.length>0&&hits.length<=8);assert.ok(hits.some(s=>s.title.toLowerCase()==='dig'));assert.ok(hits.every(s=>s.id!==dns.id));assert.equal(new Set(hits.map(s=>s.id)).size,hits.length);assert.deepEqual(hits,relatedKnowledge(subjects,'DNS',{excludeId:dns.id}));assert.deepEqual(relatedKnowledge(subjects,'   '),[]);assert.deepEqual(relatedKnowledge(subjects,'no-matching-subject-928382932'),[]);for(const limit of[0,41,1.5])assert.throws(()=>relatedKnowledge(subjects,'DNS',{limit}));assert.ok(relatedKnowledge(subjects,'DNS',{limit:1}).length<=1);assert.equal(JSON.stringify(subjects),before);
});
test('case and Unicode normalization group labels while source text and markup stay unchanged',()=>{
 const rows=[{id:'a',title:'  Ｎｍａｐ ',category:'tools',details:['<script>test</script>']},{id:'b',title:'nmap',category:'docs',details:{url:'https://nmap.org/'}}];const [group]=knowledgeSubjects(rows);assert.equal(group.records.length,2);assert.equal(group.title,rows[0].title);assert.strictEqual(group.records[0],rows[0]);assert.equal(group.records[0].details[0],'<script>test</script>');
});
test('the migration manifest accounts for every grouped source identity without declaring donor retirement',()=>{
 const m=JSON.parse(fs.readFileSync(new URL('../docs/migrations/hallo/KNOWLEDGE_SUBJECT_MANIFEST.json',import.meta.url))),groups=knowledgeSubjects(records);assert.equal(m.sourceRetirementReady,false);assert.equal(m.sourceRecordCount,624);assert.equal(m.visibleSubjectCount,groups.length);assert.equal(m.originalRecordsModified,0);assert.equal(m.newAnalysisModes,0);assert.equal(m.sourceSHA256,'e44f7ee35144471f7be20dd6434315295e1edbd312bf9263196e2d45d3b0c893');assert.deepEqual(m.repeatedSubjectGroups,groups.filter(s=>s.records.length>1).map(s=>({id:s.id,title:s.title,categories:s.categories,sourceRecordIDs:s.records.map(r=>r.id)})));
});
