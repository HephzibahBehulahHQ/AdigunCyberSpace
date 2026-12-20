import {deviceKey,deviceOwner,readDevice,writeDevice} from './progress-ownership.js';
const KEY='adiguncyberspace-progress-snapshots-v1';
export function deviceProgressStore({storage=localStorage,owner=deviceOwner(),randomUUID=()=>crypto.randomUUID()}={}){
 const key=deviceKey(KEY,owner);
 function read(){const raw=readDevice(KEY,storage,owner);if(!raw)return [];const data=JSON.parse(raw);if(data.version!==1||!Array.isArray(data.records)||data.records.length>100)throw Error('Saved device snapshots are unsupported; they were not overwritten.');return data.records}
 function write(records){writeDevice(KEY,JSON.stringify({version:1,records}),storage,owner)}
 return {list:()=>read().map(({payload,...record})=>record),read:id=>read().find(x=>x.id===id)||null,
 save({id=randomUUID(),title,payload,expectedVersion=0}){if(typeof title!=='string'||!title.trim()||title.length>120||!payload||typeof payload!=='object'||Array.isArray(payload)||new TextEncoder().encode(JSON.stringify(payload)).length>262144)throw Error('Enter a snapshot name and keep progress below 256 KiB.');const records=read(),old=records.find(x=>x.id===id);if((old?.version||0)!==expectedVersion)throw Error('Device snapshot changed; reopen before overwriting.');if(!old&&records.length>=100)throw Error('Device snapshot quota reached. Download or remove an old snapshot first.');const saved={id,title:title.trim(),payload,version:(old?.version||0)+1,updatedAt:new Date().toISOString()};if(old)records[records.indexOf(old)]=saved;else records.push(saved);write(records);return {id:saved.id,version:saved.version}},
 remove(id,expectedVersion){const records=read(),record=records.find(x=>x.id===id);if(!record)return false;if(record.version!==expectedVersion)throw Error('Device snapshot changed; reopen before deleting.');write(records.filter(x=>x.id!==id));return true}
 };
}
