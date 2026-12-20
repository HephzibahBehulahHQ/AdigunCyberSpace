// Product-local private progress API. Provider JWT stays inside the sealed server envelope.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const validUserId=value=>typeof value==='string'&&UUID.test(value);
export function providerDeadline(member){if(Number.isSafeInteger(member?.providerExpiresAt))return member.providerExpiresAt;try{const pieces=member.accessToken.split('.');if(pieces.length!==3)return NaN;const exp=JSON.parse(atob(pieces[1].replace(/-/g,'+').replace(/_/g,'/'))).exp;return Number.isSafeInteger(exp)&&Number.isSafeInteger(exp*1000)?exp*1000:NaN;}catch{return NaN;}}
export async function confirmedMember(member,{provider}){
 if(!validUserId(member?.userId)||typeof member.accessToken!=='string'||member.accessToken.length>6000)return null;
 const response=await provider('/auth/v1/user',undefined,member.accessToken);
 if(response.status===429||response.status>=500)throw Object.assign(Error('identity-service-unavailable'),{status:response.status,retryAfter:response.headers.get('Retry-After')});if(!response.ok)return null;const user=await response.json();
 if(user.id!==member.userId||!user.email_confirmed_at||user.is_anonymous)return null;
 const verified=await provider('/rest/v1/rpc/adiguncyberspace_has_verified_product_session',{},member.accessToken,'public');
 if(verified.status===429||verified.status>=500)throw Object.assign(Error('identity-service-unavailable'),{status:verified.status,retryAfter:verified.headers.get('Retry-After')});if(!verified.ok||await verified.json()!==true)return null;
 return {id:member.userId,token:member.accessToken};
}
export async function projectOperation(body,member,services){
 const user=await confirmedMember(member,services);if(!user)return {status:401,body:{error:'private-session-required'}};
 if(!['list','read','save','delete','profile-read','profile-save'].includes(body.action))return {status:400,body:{error:'invalid-project-request'}};
 let args={worker_proof:services.proof,operation:body.action};
 if(['read','save','delete'].includes(body.action)){
  if(!validUserId(body.projectId))return {status:400,body:{error:'invalid-project-request'}};
  args.project_id=body.projectId;
 }
 if(['save','delete'].includes(body.action)){
  if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion<0)return {status:400,body:{error:'invalid-project-request'}};
  args.expected_version=body.expectedVersion;
 }
 if(body.action==='save'){
  if(typeof body.title!=='string'||!body.title.trim()||body.title.length>120||!body.payload||Array.isArray(body.payload)||typeof body.payload!=='object'||new TextEncoder().encode(JSON.stringify(body.payload)).length>262144)return {status:400,body:{error:'invalid-project-request'}};
  args.project_title=body.title.trim();args.project_payload=body.payload;
 }
 if(body.action==='profile-save'){
  const p=body.payload;
  if(!p||Array.isArray(p)||typeof p!=='object'||Object.keys(p).some(k=>!['displayName','avatar'].includes(k))||typeof p.displayName!=='string'||p.displayName.length>80||typeof p.avatar!=='string'||p.avatar.length>6000)return {status:400,body:{error:'invalid-profile'}};
  if(p.avatar){
   if(!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(p.avatar))return {status:400,body:{error:'invalid-profile'}};
   let bytes;try{bytes=atob(p.avatar.split(',')[1])}catch{return {status:400,body:{error:'invalid-profile'}}}
   const type=p.avatar.slice(5,p.avatar.indexOf(';'));
   if(type==='image/jpeg'&&!bytes.startsWith('\xff\xd8\xff')||type==='image/png'&&!bytes.startsWith('\x89PNG\r\n\x1a\n')||type==='image/webp'&&!(bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP'))return {status:400,body:{error:'invalid-profile'}};
  }
  args.project_payload={displayName:p.displayName.trim(),avatar:p.avatar};
 }
 const response=await services.provider('/rest/v1/rpc/adiguncyberspace_private_projects',args,user.token,'public');
 if(!response.ok)return {status:503,body:{error:'private-storage-unavailable'}};
 const result=await response.json();if(result?.conflict===true)return {status:409,body:{error:'project-version-conflict'}};
 if(result===null&&['read','delete'].includes(body.action))return {status:404,body:{error:'project-not-found'}};
 return {status:200,body:{step:'projects',userId:user.id,result}};
}
