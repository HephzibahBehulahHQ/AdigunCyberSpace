// Explicit transfer quantities. Drafts are tab memory only; no storage or network.
export const VOLUME_UNITS=Object.freeze({B:1,bit:1/8,kB:1000,MB:1e6,MiB:1048576});
const drafts=new Map();
const words={
 en:['Transferred data','Data volume unit','Elapsed time (s)','Capacity (bit/s)','Efficiency (%)','Average from supplied observations; no efficiency factor.','Forecast: t = 8 × bytes / (capacity × efficiency / 100).','Average: bit/s = 8 × bytes / seconds. MB = 1,000,000 bytes; MiB = 1,048,576 bytes.'],
 de:['Übertragene Daten','Datenmengeneinheit','Verstrichene Zeit (s)','Kapazität (bit/s)','Effizienz (%)','Mittelwert aus angegebenen Messwerten; ohne Effizienzfaktor.','Prognose: t = 8 × Bytes / (Kapazität × Effizienz / 100).','Mittelwert: bit/s = 8 × Bytes / Sekunden. MB = 1.000.000 Bytes; MiB = 1.048.576 Bytes.'],
 yo:['Dátà tí a gbé','Ẹyọ ìwọ̀n dátà','Àkókò tí ó kọjá (s)','Agbára ìṣàn (bit/s)','Ìṣe tó pé (%)','Àárín láti ìwọ̀n tí o fi sílẹ̀; kò sí àfikún efficiency.','Àsọtẹ́lẹ̀: t = 8 × bytes / (capacity × efficiency / 100).','Àárín: bit/s = 8 × bytes / seconds. MB = 1,000,000 bytes; MiB = 1,048,576 bytes.'],
 pcm:['Data wey transfer','Data volume unit','Time wey pass (s)','Capacity (bit/s)','Efficiency (%)','Average from measurements you enter; no efficiency factor.','Forecast: t = 8 × bytes / (capacity × efficiency / 100).','Average: bit/s = 8 × bytes / seconds. MB = 1,000,000 bytes; MiB = 1,048,576 bytes.']
};
function finite(value){if(String(value).trim()===''||!Number.isFinite(Number(value)))throw Error('Invalid quantity');return Number(value)}
export function transferInput(id,values){
 if(!['rate','transfer'].includes(id)||!Object.hasOwn(VOLUME_UNITS,values.unit))throw Error('Invalid transfer model');
 const volume=finite(values.volume),bytes=volume*VOLUME_UNITS[values.unit];
 if(volume<0||!Number.isFinite(bytes)||(volume>0&&bytes===0))throw Error('Invalid data volume');
 if(id==='rate'){const seconds=finite(values.seconds);if(seconds<=0)throw Error('Invalid interval');return `${bytes} ${seconds}`}
 const capacity=finite(values.capacity),efficiency=finite(values.efficiency);
 if(capacity<=0||efficiency<=0||efficiency>100)throw Error('Invalid forecast');return `${bytes} ${capacity} ${efficiency}`;
}
export function mountTransferFields(host,id,locale,invalidate,reset=false){
 const copy=words[locale]||words.en,defaults=id==='rate'?{volume:'1000000',unit:'B',seconds:'2'}:{volume:'1000000',unit:'B',capacity:'10000000',efficiency:'80'};
 if(reset||!drafts.has(id))drafts.set(id,{...defaults});
 const values=drafts.get(id),fields={};host.replaceChildren();host.hidden=false;host.className='transfer-quantities';
 function field(key,title,options){const label=document.createElement('label');label.textContent=title;const input=document.createElement(options?'select':'input');input.id='transfer-'+key;
  if(options)for(const unit of options){const option=document.createElement('option');option.value=unit;option.textContent=unit;input.append(option)}
  else{input.type='number';input.step='any';input.min='0';input.required=true;if(key==='efficiency')input.max='100'}
  input.value=values[key];input.addEventListener(options?'change':'input',()=>{values[key]=input.value;input.removeAttribute('aria-invalid');invalidate()});label.append(input);host.append(label);fields[key]=input;
 }
 field('volume',copy[0]);field('unit',copy[1],Object.keys(VOLUME_UNITS));if(id==='rate')field('seconds',copy[2]);else{field('capacity',copy[3]);field('efficiency',copy[4])}
 const note=document.createElement('p');note.textContent=(id==='rate'?copy[5]:copy[6])+' '+copy[7];host.append(note);
 return {read:()=>transferInput(id,values),snapshot:()=>({...values}),markInvalid:()=>{for(const input of Object.values(fields))if(input.tagName==='INPUT')input.setAttribute('aria-invalid','true')}};
}
