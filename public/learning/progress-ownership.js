// Device namespaces separate product + verified stable user ID; this is not cloud authorization.
const PREFIX='adiguncyberspace-private-device-v2:';
export const LEGACY_KEYS=['adiguncyberspace-workspace-v1','hephzibah-learning-v1','hephzibah-cases-v1','hb-cyber-guided-v1'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function deviceOwner(){try{const id=(window.parent!==window?window.parent:window).CyberSpaceAccount?.getOwner?.();return uuid.test(id||'')?id.toLowerCase():'guest'}catch{return 'guest'}}
export function deviceKey(base,owner=deviceOwner()){if(!LEGACY_KEYS.includes(base)||!(owner==='guest'||uuid.test(owner)))throw Error('Invalid product storage scope');return PREFIX+owner+':'+base}
export function readDevice(base,storage=localStorage,owner=deviceOwner()){const current=storage.getItem(deviceKey(base,owner));return current!==null?current:owner==='guest'?storage.getItem(base):null}
export function writeDevice(base,value,storage=localStorage,owner=deviceOwner()){storage.setItem(deviceKey(base,owner),value)}
export function legacyDraft(storage=localStorage){return Object.fromEntries(LEGACY_KEYS.map(key=>[key,storage.getItem(deviceKey(key,'guest'))??storage.getItem(key)]).filter(([,value])=>value!==null))}
export function adoptLegacy(storage=localStorage,owner=deviceOwner()){
 if(owner==='guest')throw Error('Sign in with a verified private identity first.');const draft=legacyDraft(storage);const entries=Object.entries(draft);
 for(const [key]of entries)if(storage.getItem(deviceKey(key,owner))!==null)throw Error('An account draft already exists. Download both copies before choosing a merge.');
 // All values validated before writing. Legacy remains intact even if storage becomes full.
 for(const [,value]of entries)JSON.parse(value);
 for(const [key,value]of entries)writeDevice(key,value,storage,owner);
 return entries.length;
}
