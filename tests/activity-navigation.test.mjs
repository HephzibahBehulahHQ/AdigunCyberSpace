import test from 'node:test';
import assert from 'node:assert/strict';
import {activityURL,parseStudioLocation,legacyActivityURL,STUDIO_VIEWS} from '../public/activity-navigation.mjs';
test('activity destinations retain their view and identity through URL navigation/reload',()=>{
 for(const view of STUDIO_VIEWS)for(const id of [null,'network','linux-foundations','folder/item with space'])assert.deepEqual(parseStudioLocation(activityURL(view,id)),{view,id});
});
test('old exercise links open the specific exercise rather than the default lab',()=>{
 for(const [old,id]of Object.entries({web:'access-bench',logs:'evidence-log',integrity:'integrity-bench',terminal:'fixture-terminal',network:'network'}))assert.deepEqual(parseStudioLocation(legacyActivityURL('#'+old)),{view:'labs',id});
 assert.equal(legacyActivityURL('#landing'),null);assert.equal(legacyActivityURL('#studio/quiz'),null);
});
test('unknown and malformed destinations fall back safely without keeping stale activity IDs',()=>{
 assert.deepEqual(parseStudioLocation('#studio/not-a-view/old-item'),{view:'academy',id:null});assert.deepEqual(parseStudioLocation('#studio/labs/%zz'),{view:'labs',id:null});assert.deepEqual(parseStudioLocation('#studio/labs'),{view:'labs',id:null});assert.throws(()=>activityURL('unknown'));
});

test('retired Technology Lab bookmarks reach owned native views',()=>{for(const key of ['toolbench','toolbox','megaTools'])assert.deepEqual(parseStudioLocation(legacyActivityURL('#'+key)),{view:'tools',id:null});assert.deepEqual(parseStudioLocation(legacyActivityURL('#knowledgeLibrary')),{view:'knowledge',id:null});for(const key of ['ebookVault','resourceMatrix'])assert.deepEqual(parseStudioLocation(legacyActivityURL('#'+key)),{view:'library',id:null});});
