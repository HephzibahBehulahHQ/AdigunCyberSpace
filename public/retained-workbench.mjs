import{mountSystemFields,SYSTEM_HELPERS}from'./system-helpers.mjs';
import {mountTransferFields} from './transfer-quantities.mjs';
import {ANALYSIS_TOOLS} from './analysis-tools.mjs';
const locales=['en','de','yo','pcm'];
const words={en:['Local analysis','Run analysis','Reset example','Export result','Input','Result','Select a tool','Search knowledge','All subjects','Previous','Next','Read a record','Source record','No matching records','Invalid input. Check the stated format.'],de:['Lokale Analyse','Analyse starten','Beispiel zurücksetzen','Ergebnis exportieren','Eingabe','Ergebnis','Werkzeug wählen','Wissen durchsuchen','Alle Themen','Zurück','Weiter','Eintrag lesen','Quelleneintrag','Keine passenden Einträge','Ungültige Eingabe. Angegebenes Format prüfen.'],yo:['Ìtúpalẹ̀ lórí ẹ̀rọ','Ṣe ìtúpalẹ̀','Dá àpẹẹrẹ padà','Gbé èsì jáde','Ìwọlé','Èsì','Yan irinṣẹ́','Wá ìmọ̀','Gbogbo ẹ̀ka','Ṣáájú','Tókàn','Ka àkọsílẹ̀','Àkọsílẹ̀ orísun','Kò sí àkọsílẹ̀ tó bá a mu','Ìwọlé kò tọ́. Ṣàyẹ̀wò ìlànà tí a fi hàn.'],pcm:['Local analysis','Run analysis','Reset example','Export result','Input','Result','Choose tool','Search knowledge','All topics','Previous','Next','Read record','Source record','No matching record','Input no correct. Check the format shown.']};
const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const localeCopy=locale=>words[locale]||words.en;
const referenceLabels={en:'HB study collection',de:'HB-Lernsammlung',yo:'Àkójọ ẹ̀kọ́ HB',pcm:'HB study collection'};
const pick=(s,l)=>s.split('|')[Math.max(0,locales.indexOf(l))];
function exportResult(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export function analysisSearchEntries(locale='en'){return ANALYSIS_TOOLS.map(tool=>({id:tool.id,mode:'tools',title:pick(tool.title,locale),description:tool.hints?.[locale]||tool.hint}));}
export function renderAnalysis(root,locale='en',selectedId=null){
 const copy=localeCopy(locale);let version=0,last=null,quantities=null;root.replaceChildren();root.className='activity retained-analysis';
 const title=node('h2',copy[0]),selector=node('select'),input=node('textarea'),label=node('label',copy[4]),hint=node('p'),output=node('pre'),actions=node('div'),run=node('button',copy[1]),reset=node('button',copy[2]),download=node('button',copy[3]);
 selector.setAttribute('aria-label',copy[6]);input.maxLength=200000;input.rows=4;input.id='analysis-input';label.htmlFor=input.id;output.id='analysis-result';output.setAttribute('role','status');output.className='tool-output';actions.className='filters';download.disabled=true;
 for(const tool of ANALYSIS_TOOLS){const o=node('option',pick(tool.title,locale));o.value=tool.id;selector.append(o)}
 if(ANALYSIS_TOOLS.some(tool=>tool.id===selectedId))selector.value=selectedId;
 function current(){return ANALYSIS_TOOLS.find(t=>t.id===selector.value)}
 const quantityHost=node('div');
 function invalidate(){version++;last=null;download.disabled=true;output.textContent=''}
 function clear(resetDraft=false){invalidate();const tool=current();input.value=tool.example;const system=SYSTEM_HELPERS.some(x=>x.id===tool.id),named=system||['rate','transfer'].includes(tool.id);input.hidden=label.hidden=hint.hidden=named;quantityHost.hidden=!named;quantities=system?mountSystemFields(quantityHost,tool.id,locale,invalidate,resetDraft):named?mountTransferFields(quantityHost,tool.id,locale,invalidate,resetDraft):null;hint.textContent=tool.hints?.[locale]||tool.hint;}
 selector.onchange=()=>clear();reset.onclick=()=>clear(true);run.onclick=async()=>{const mine=++version;run.disabled=true;download.disabled=true;last=null;output.textContent='';try{const tool=current(),result=await tool.run(quantities?quantities.read():input.value);if(!root.isConnected||mine!==version)return;last={tool:tool.id,...(quantities?{suppliedQuantities:quantities.snapshot()}:{}),result,at:new Date().toISOString(),execution:'Local browser only'};output.textContent=typeof result==='string'?result:JSON.stringify(result,null,2);download.disabled=false;}catch{if(mine===version){output.textContent=copy[14];quantities?.markInvalid();}}finally{run.disabled=false}};
 input.oninput=invalidate;quantityHost.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run.click()}};download.onclick=()=>{if(last)exportResult('cyberspace-analysis.json',last)};
 actions.append(run,reset,download);root.append(title,selector,label,input,quantityHost,hint,actions,node('h3',copy[5]),output);clear();
}
let recordsPromise;
export function loadKnowledge(){return recordsPromise??=fetch('./knowledge-records.json').then(r=>{if(!r.ok)throw Error('Knowledge records unavailable');return r.json()}).then(d=>d.records).catch(e=>{recordsPromise=null;throw e})}
function showValue(host,value,depth=0){
 if(depth>5){host.append(node('pre',JSON.stringify(value,null,2)));return}
 if(typeof value==='string'){
  let url;try{url=new URL(value)}catch{}
  if(url?.protocol==='https:'&&!url.username&&!url.password){const a=node('a',value);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';host.append(a)}else host.append(node('span',value));return;
 }
 if(Array.isArray(value)){const list=node('ul');for(const v of value){const li=node('li');showValue(li,v,depth+1);list.append(li)}host.append(list);return}
 if(value&&typeof value==='object'){const dl=node('dl');for(const [k,v]of Object.entries(value)){dl.append(node('dt',k));const dd=node('dd');showValue(dd,v,depth+1);dl.append(dd)}host.append(dl);return}host.append(node('span',String(value)));
}
// Organise repeated study sources under one subject; original records remain intact.
const subjectKey=value=>String(value).normalize('NFKC').trim().toLocaleLowerCase('en').replace(/\s+/gu,' ');
export function studyPracticeURL(practice){
 if(!practice)return null;
 if(practice.view==='home-lab'&&practice.caseNumber===undefined)return '#studio/home-lab';
 if(!['soc','systems','web-security','dfir'].includes(practice.view)||!Number.isInteger(practice.caseNumber)||practice.caseNumber<1||practice.caseNumber>100000)throw Error('Unsupported study practice');
 return '#studio/'+practice.view+'/'+practice.caseNumber;
}
export function validateStudyNotes(notes,records){
 if(!Array.isArray(notes))throw Error('Study notes must be a list');const ids=new Set(),targets=new Set(records.map(r=>r.id));
 for(const note of notes){
  if(!note?.id||ids.has(note.id)||!targets.has(note.nativeReferenceId)||note.kind!=='reference-only'||note.language!=='en'||!note.sourceName||!note.summary||!note.scope||!Array.isArray(note.steps)||note.steps.length<3||note.steps.some(s=>typeof s!=='string'||!s.trim()))throw Error('Invalid study note');
  ids.add(note.id);const url=new URL(note.sourceURL);if(url.protocol!=='https:'||url.username||url.password)throw Error('Invalid study source');
  if(note.practice){studyPracticeURL(note.practice);if(typeof note.practice.label!=='string'||note.practice.label.split('|').length!==4)throw Error('Practice needs four labels');}
 }
 return notes;
}
let studyNotesPromise;
export function loadStudyNotes(){return studyNotesPromise??=fetch('./reference-notes.json').then(r=>{if(!r.ok)throw Error('Study notes unavailable');return r.json()}).then(data=>data.notes).catch(error=>{studyNotesPromise=null;throw error})}
const studyWords={en:['Study notes · English sources','Manual review guidance. Practice links open the stated training model.','Study notes are unavailable. Existing sources remain available.'],de:['Lernnotizen · englische Quellen','Anleitung zur manuellen Prüfung. Übungslinks öffnen das angegebene Trainingsmodell.','Lernnotizen sind nicht verfügbar. Vorhandene Quellen bleiben verfügbar.'],yo:['Àkọsílẹ̀ ẹ̀kọ́ · orísun Gẹ̀ẹ́sì','Ìtọ́sọ́nà àyẹ̀wò ọwọ́. Àwọn ìjápọ̀ ṣí àwòṣe ìdánilẹ́kọ̀ọ́ tí a sọ.','Àkọsílẹ̀ ẹ̀kọ́ kò sí. Àwọn orísun tó wà ṣì lè ṣí.'],pcm:['Study notes · English sources','Na manual review guide. Practice links open the training model wey dem name.','Study notes no available. Existing sources still dey.']};
function appendStudyNotes(host,notes,locale){
 if(!notes.length)return;const copy=studyWords[locale]||studyWords.en,section=node('section');section.className='study-notes';section.append(node('h3',copy[0]),node('p',copy[1]));
 for(const note of notes){const article=node('article');article.className='study-note';article.lang='en';article.dataset.studyNote=note.id;article.append(node('h4',note.sourceName),node('p',note.summary));const steps=node('ol');for(const step of note.steps)steps.append(node('li',step));article.append(steps,node('p',note.scope));showValue(article,note.sourceURL);if(note.practice){const link=node('a',pick(note.practice.label,locale));link.href=studyPracticeURL(note.practice);link.className='study-practice';link.dataset.studyPractice=note.id;link.lang=locale;article.append(link)}section.append(article)}host.append(section);
}
export function knowledgeSubjects(records,notes=[]){
 const groups=new Map(),ids=new Set();
 for(const record of records){
  if(!record?.id||!record.title||ids.has(record.id))throw Error('Knowledge record needs a unique identity and title');
  ids.add(record.id);
  const title=subjectKey(record.title);
  // Numbered steps are contextual positions, not names of the same subject.
  const key=/^\d+$/u.test(title)?record.category+'|'+title:title;
  if(!groups.has(key))groups.set(key,{id:record.id,title:record.title,records:[],categories:[]});
  const group=groups.get(key);group.records.push(record);
  if(!group.categories.includes(record.category))group.categories.push(record.category);
 }
 const byRecord=new Map([...groups.values()].flatMap(group=>group.records.map(r=>[r.id,group])));for(const group of groups.values())group.notes=[];for(const note of validateStudyNotes(notes,records))byRecord.get(note.nativeReferenceId).notes.push(note);
 return [...groups.values()];
}
const subjectText=subject=>subjectKey(JSON.stringify([subject.records.map(r=>[r.title,r.summary,r.details]),subject.notes||[]]));
export function relatedKnowledge(subjects,query,{excludeId=null,limit=8}={}){
 if(!Number.isInteger(limit)||limit<1||limit>40)throw Error('Related subject limit must be 1–40');
 const q=subjectKey(query).slice(0,512);if(!q)return [];
 const tokens=[...new Set(q.split(/[^\p{L}\p{N}+#.\-]+/u).filter(x=>x.length>2))];
 const hits=[];
 for(const subject of subjects){
  if(subject.id===excludeId)continue;
  const title=subjectKey(subject.title),hay=subjectText(subject);
  const direct=title.includes(q),phrase=hay.includes(q),shared=tokens.filter(t=>hay.includes(t)).length;
  if(direct||phrase||shared)hits.push({subject,score:(direct?100:0)+(phrase?20:0)+shared});
 }
 return hits.sort((a,b)=>b.score-a.score||a.subject.id.localeCompare(b.subject.id)).slice(0,limit).map(x=>x.subject);
}
const subjectWords={
 en:['Subjects','Source records','Additional source notes','Related subjects','Shared words suggest reading connections; they do not verify a relationship.','No related subjects found.'],
 de:['Themen','Quelleneinträge','Weitere Quellennotizen','Verwandte Themen','Gemeinsame Wörter schlagen Leseverbindungen vor; sie bestätigen keinen Zusammenhang.','Keine verwandten Themen gefunden.'],
 yo:['Àwọn kókó','Àkọsílẹ̀ orísun','Àfikún àkọsílẹ̀ orísun','Àwọn kókó tó jọra','Ọ̀rọ̀ tó jọra ń tọ́ka sí ohun tí a lè kà; kò jẹ́ ẹ̀rí ìbáṣepọ̀.','Kò sí kókó tó jọra.'],
 pcm:['Topics','Source records','More source notes','Related topics','Shared words fit suggest wetin to read; e no prove connection.','No related topic found.']
};
export async function renderKnowledge(root,locale='en'){
 const copy=localeCopy(locale),labels=subjectWords[locale]||subjectWords.en,heading=node('h1',copy[7]);root.replaceChildren(heading);let records;try{records=await loadKnowledge()}catch(e){if(root.contains(heading))root.append(node('p',e.message));return}if(!root.contains(heading))return;
 let studyNotes=[];try{studyNotes=validateStudyNotes(await loadStudyNotes(),records)}catch{if(root.contains(heading)){const warning=node('p',(studyWords[locale]||studyWords.en)[2]);warning.className='study-notes-warning';warning.setAttribute('role','status');root.append(warning)}}if(!root.contains(heading))return;
 const subjects=knowledgeSubjects(records,studyNotes),filters=node('div'),search=node('input'),category=node('select'),list=node('div'),detail=node('section'),pager=node('div'),previous=node('button',copy[9]),next=node('button',copy[10]),count=node('p');let page=0,selected=null;
 filters.className='filters';search.type='search';search.placeholder=copy[7];search.setAttribute('aria-label',copy[7]);category.setAttribute('aria-label',copy[8]);const all=node('option',copy[8]);all.value='';category.append(all);
 for(const name of [...new Set(records.map(x=>x.category))].sort()){const o=node('option',name);o.value=name;category.append(o)}list.className='retained-records';detail.className='activity retained-detail';detail.id='knowledge-detail';detail.tabIndex=-1;pager.className='filters';count.setAttribute('role','status');
 function open(subject){
  selected=subject.id;detail.dataset.subjectId=subject.id;const q=subjectKey(search.value),record=subject.records.find(r=>q&&subjectKey(JSON.stringify([r.title,r.summary,r.details])).includes(q))||subject.records.find(r=>r.category===category.value)||subject.records[0];detail.replaceChildren(node('h2',subject.title),node('p',record.summary));appendStudyNotes(detail,subject.notes,locale);showValue(detail,record.details);
  detail.append(node('p',copy[12]+': '+(referenceLabels[locale]||referenceLabels.en)),node('p',labels[1]+': '+subject.records.length));
  if(subject.records.length>1){const notes=node('details');notes.className='knowledge-source-notes';notes.append(node('summary',labels[2]+' ('+(subject.records.length-1)+')'));for(const variant of subject.records.filter(r=>r.id!==record.id)){const section=node('section');section.dataset.sourceRecordId=variant.id;section.append(node('h3',variant.title+' · '+variant.category),node('p',variant.summary));showValue(section,variant.details);notes.append(section)}detail.append(notes)}
  const save=node('button',copy[3]);save.onclick=()=>exportResult('cyberspace-reference.json',{kind:'knowledge-subject',id:subject.id,title:subject.title,sourceRecords:subject.records,studyNotes:subject.notes});detail.append(save);
  const related=relatedKnowledge(subjects,search.value.trim()||subject.title,{excludeId:subject.id}),section=node('section'),links=node('div');section.className='knowledge-related';section.append(node('h3',labels[3]),node('p',labels[4]));links.className='knowledge-related-links';
  for(const target of related){const button=node('button',target.title);button.dataset.relatedSubjectId=target.id;button.setAttribute('aria-controls',detail.id);button.onclick=()=>open(target);links.append(button)}
  section.append(related.length?links:node('p',labels[5]));detail.append(section);detail.focus({preventScroll:true});detail.scrollIntoView({block:'nearest'});
 }
 function paint(){const q=subjectKey(search.value),rows=subjects.filter(s=>(!category.value||s.categories.includes(category.value))&&subjectText(s).includes(q)),pages=Math.max(1,Math.ceil(rows.length/12));page=Math.max(0,Math.min(page,pages-1));list.replaceChildren();for(const subject of rows.slice(page*12,page*12+12)){const button=node('button',subject.title+' · '+subject.categories.join(', '));button.dataset.subjectId=subject.id;button.onclick=()=>open(subject);button.setAttribute('aria-controls',detail.id);list.append(button)}count.textContent=labels[0]+': '+rows.length+' / '+subjects.length+' · '+labels[1]+': '+records.length+' · '+(page+1)+' / '+pages;previous.disabled=page===0;next.disabled=page>=pages-1;if(!rows.some(r=>r.id===selected)){selected=null;delete detail.dataset.subjectId;detail.replaceChildren(node('p',rows.length?copy[11]:copy[13]));}}
 search.oninput=category.onchange=()=>{page=0;paint()};previous.onclick=()=>{page--;paint()};next.onclick=()=>{page++;paint()};filters.append(search,category);pager.append(previous,next);root.append(filters,count,list,pager,detail);paint();
}
