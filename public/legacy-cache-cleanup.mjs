// Only the retired product root worker is updated. Learning's scoped worker stays.
export async function retireLegacyRootCache(){
 if(typeof navigator==='undefined'||!('serviceWorker' in navigator))return false;
 const registration=await navigator.serviceWorker.getRegistration(location.origin+'/');
 if(!registration||registration.scope!==location.origin+'/')return false;
 const worker=registration.active||registration.waiting||registration.installing;
 if(!worker)return false;
 const url=new URL(worker.scriptURL);
 if(url.origin!==location.origin||url.pathname!=='/sw.js')return false;
 await registration.update();
 return true;
}
if(typeof window!=='undefined')retireLegacyRootCache().catch(()=>{});
