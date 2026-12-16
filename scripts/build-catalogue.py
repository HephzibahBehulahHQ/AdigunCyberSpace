"""Build the unified catalogue only from files owned by this repository."""
import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
source=root/'learning-source';web=root/'public'
load=lambda p:json.loads(p.read_text())
d=load(web/'learning/data.json');games=load(source/'games/registry.json')['games'];banks=load(source/'games/content.json')['questions'];curated=load(web/'library.json');seen={x.get('url') for x in curated}
for x in d['resources']:
 if x.get('url') in seen:continue
 seen.add(x.get('url'));curated.append({'id':'learning-'+x['id'],'title':x['title'],'topic':x.get('category','Official reference'),'kind':'External reference','description':x.get('description',''),'url':x['url']})
result={'paths':d['paths'],'labs':d['labs'],'questions':d['questions']+load(source/'quizzes/security-extension.json')['questions']+load(source/'quizzes/hallo-retained.json')['questions'],'games':games,'gameQuestions':banks,'tools':d['tools'],'resources':d['resources'],'library':curated,'archive':load(web/'archive-catalogue.json')['records']}
for g in games:
 assert banks.get('cipher' if g['type']=='caesar' else g['id']),g['id']
(web/'catalogue.json').write_text(json.dumps(result,indent=2)+'\n')
print('Unified catalogue:',len(result['paths']),'paths,',len(result['labs']),'labs,',len(result['questions']),'questions,',len(games),'games,',len(curated),'reading resources')
