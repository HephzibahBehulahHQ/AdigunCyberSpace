// A user-selected native file or browser-controlled download; never browser/cloud persistence.
export async function saveProgressFile({filename,text,stillCurrent,picker=globalThis.showSaveFilePicker,document=globalThis.document,url=globalThis.URL,Blob=globalThis.Blob}={}){
 if(typeof filename!=='string'||!filename.endsWith('.json')||/[\\/\x00-\x1f]/.test(filename)||typeof text!=='string'||typeof stillCurrent!=='function')throw Error('Invalid progress file request.');
 const current=()=>{if(!stillCurrent())throw Error('Account changed; the file operation was cancelled.');};current();
 if(typeof picker!=='function'){
  const objectURL=url.createObjectURL(new Blob([text],{type:'application/json'}));try{const link=document.createElement('a');link.href=objectURL;link.download=filename;link.click();}finally{setTimeout(()=>url.revokeObjectURL(objectURL),1000)}return {destination:'download',requested:true};
 }
 let writable;
 try{
  const handle=await picker.call(globalThis,{suggestedName:filename,types:[{description:'CyberSpace progress JSON',accept:{'application/json':['.json']}}]});current();
  writable=await handle.createWritable();current();await writable.write(text);current();await writable.close();writable=null;current();return {destination:'native-file',saved:true};
 }catch(error){if(writable)await Promise.resolve(writable.abort?.()).catch(()=>{});if(error?.name==='AbortError')return {destination:'cancelled',saved:false};throw error}
}
