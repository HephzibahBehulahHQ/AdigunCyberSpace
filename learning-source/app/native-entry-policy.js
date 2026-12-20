// Product-local entry policy. Public reading stays public; interactive product work uses its owned Studio.
const interactive=Object.freeze({cases:'cases',network:'network-plc',labs:'scenarios/labs',quiz:'scenarios/quiz',game:'scenarios/game',progress:'workspace'});
export function nativeEntryPolicy({target,protectedDeployment=true,embedded=false,trustedParent=false,access=false}){
 const route=interactive[target];const allowed=!protectedDeployment||embedded&&trustedParent&&access;
 if(!route)return {reading:true,allowPractice:allowed};
 return allowed?{allowed:true}:{...(embedded?{blocked:true}:{redirect:'#studio/'+route}),allowPractice:false};
}
export function nativeEntryContext(win=window){
 const protectedDeployment=/\/learning\/(?:index\.html)?$/.test(win.location.pathname)&&['https:','http:'].includes(win.location.protocol);
 const embedded=win.parent!==win;let trustedParent=false,access=false;
 if(embedded)try{trustedParent=win.parent.location.origin===win.location.origin&&typeof win.parent.CyberSpaceAccount?.canAccess==='function';access=trustedParent&&win.parent.CyberSpaceAccount.canAccess()===true}catch{}
 return {protectedDeployment,embedded,trustedParent,access};
}
export function ownedStudioURL(hash,base=import.meta.url){if(!Object.values(interactive).some(route=>hash==='#studio/'+route)&&hash!=='#studio/guided')throw Error('Unknown product activity');const url=new URL('../',base);url.hash=hash.slice(1);return url.href}
