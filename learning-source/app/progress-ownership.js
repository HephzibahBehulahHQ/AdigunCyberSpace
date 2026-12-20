// Device namespaces are UI isolation, not confidentiality against OS/browser-profile access.
const PREFIX='adiguncyberspace-private-device-v2:',CLAIMS='adiguncyberspace-guest-claims-v3',CONTINUITY='adiguncyberspace-guest-continuity-v3';
export const LEGACY_KEYS=['adiguncyberspace-workspace-v1','hephzibah-learning-v1','hephzibah-cases-v1','hb-cyber-guided-v1','adiguncyberspace-progress-snapshots-v1','adiguncyberspace-terminal-draft-v1'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let ephemeralGuest;
export const isMemberScope=value=>typeof value==='string'&&uuid.test(value);
const isGuestScope=value=>typeof value==='string'&&value.startsWith('guest:')&&uuid.test(value.slice(6));
function verifiedOwner(){try{const id=(window.parent!==window?window.parent:window).CyberSpaceAccount?.getOwner?.();return isMemberScope(id)?id.toLowerCase():null}catch{return null}}
export function ownerEpoch(){try{return (window.parent!==window?window.parent:window).CyberSpaceAccount?.getEpoch?.()||0}catch{return 0}}
function tabStore(){try{return globalThis.sessionStorage}catch{return null}}
export function currentGuestScope({tab=tabStore(),randomUUID=()=>crypto.randomUUID()}={}){
 let id;try{id=tab?.getItem(CONTINUITY)}catch{}if(!uuid.test(id||'')){id=ephemeralGuest||randomUUID();ephemeralGuest=id;try{tab?.setItem(CONTINUITY,id)}catch{}}
 return 'guest:'+id.toLowerCase();
}
export function rotateGuestContinuity({tab=tabStore(),randomUUID=()=>crypto.randomUUID()}={}){const id=randomUUID();ephemeralGuest=id;try{tab?.setItem(CONTINUITY,id)}catch{}return 'guest:'+id.toLowerCase()}
function claims(storage){const raw=storage.getItem(CLAIMS);if(!raw)return {version:1,claims:{}};const value=JSON.parse(raw);if(value.version!==1||!value.claims||Array.isArray(value.claims)||Object.entries(value.claims).some(([key,id])=>!isGuestScope(key)||!isMemberScope(id)))throw Error('Guest ownership metadata needs verification; existing drafts were not changed.');return value}
export function bindGuestContinuity(id,{storage=localStorage,tab=tabStore(),randomUUID=()=>crypto.randomUUID()}={}){
 if(!isMemberScope(id))throw Error('Verified member identity required.');id=id.toLowerCase();const record=claims(storage);let scope=currentGuestScope({tab,randomUUID});if(record.claims[scope]&&record.claims[scope]!==id)scope=rotateGuestContinuity({tab,randomUUID});record.claims[scope]=id;storage.setItem(CLAIMS,JSON.stringify(record));return scope;
}
export function deviceOwner(){if(typeof window==='undefined')return 'guest';return verifiedOwner()||currentGuestScope()}
export function deviceKey(base,owner=deviceOwner()){if(!LEGACY_KEYS.includes(base)||!(isMemberScope(owner)||isGuestScope(owner)||owner==='guest'))throw Error('Invalid product storage scope');return PREFIX+owner+':'+base}
function permitted(owner,storage){if(owner==='guest')return false;if(typeof window==='undefined')return true;if(isMemberScope(owner))return verifiedOwner()===owner.toLowerCase();const claimed=claims(storage).claims[owner];return claimed?verifiedOwner()===claimed:owner===currentGuestScope()&&!verifiedOwner()}
export function readDevice(base,storage=localStorage,owner=deviceOwner()){if(!permitted(owner,storage))return null;return storage.getItem(deviceKey(base,owner))}
export function writeDevice(base,value,storage=localStorage,owner=deviceOwner()){if(!permitted(owner,storage))throw Error('Account changed; the previous draft was not reassigned.');storage.setItem(deviceKey(base,owner),value)}
export function legacyDraft(storage=localStorage,owner=deviceOwner()){
 // Unknown raw/v2 guest keys are deliberately quarantined: never read, preview or offer them to another user.
 if(!isMemberScope(owner)||typeof window!=='undefined'&&verifiedOwner()!==owner)return {};
 const result={};for(const [scope,id]of Object.entries(claims(storage).claims)){if(id!==owner)continue;for(const key of LEGACY_KEYS){const value=storage.getItem(deviceKey(key,scope));if(value===null)continue;if(result[key]&&result[key]!==value)throw Error('Multiple owner-bound guest drafts need a deliberate merge.');result[key]=value}}
 return result;
}
export function adoptLegacy(storage=localStorage,owner=deviceOwner()){
 if(!isMemberScope(owner))throw Error('Sign in with a verified private identity first.');const draft=legacyDraft(storage,owner),entries=Object.entries(draft);if(!entries.length)throw Error('No guest draft is verified for this account. Unknown legacy data remains quarantined.');
 for(const [key]of entries)if(storage.getItem(deviceKey(key,owner))!==null)throw Error('An account draft already exists. Download both owned copies before choosing a merge.');
 for(const [,value]of entries)JSON.parse(value);for(const [key,value]of entries)writeDevice(key,value,storage,owner);return entries.length;
}
// Async callers additionally compare ownerEpoch() around each await; synchronous native writes retain creation scope.
export function createOwnerDevice(owner=deviceOwner()){return {read:(base,storage=localStorage)=>readDevice(base,storage,owner),write:(base,value,storage=localStorage)=>writeDevice(base,value,storage,owner)}}
