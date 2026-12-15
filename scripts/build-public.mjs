import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
export const PUBLIC_FILES=['public/index.html','public/style.css','public/app.js','public/model.mjs','public/account-client.mjs','public/catalogue.json','public/archive-catalogue.json','public/library.json','public/resources/introduction-to-linux.pdf','public/resources/NOTICE-linux.txt','public/media/cyberspace-walkthrough.mp4','public/media/cyberspace-walkthrough.jpg','public/media/cyberspace-walkthrough.en.vtt','.well-known/hb-product.json'];
export async function buildPublic(root,out){
 root=path.resolve(root);out=path.resolve(out);if(out===root||out===path.dirname(root)||out.startsWith(root+path.sep)&&out!==path.join(root,'dist-public'))throw Error('Use dist-public or a separate build directory');
 let entries=[];try{entries=await fs.readdir(out);}catch(error){if(error.code!=='ENOENT')throw error;}
 if(entries.length&&!entries.includes('.cyberspace-public-build'))throw Error('Refusing to overwrite an unowned directory');
 const inputs=[...PUBLIC_FILES];try{const manifest=JSON.parse(await fs.readFile(path.join(root,'public/learning/asset-manifest.json'),'utf8'));for(const [name,sha]of Object.entries(manifest.sha256)){if(name.startsWith('/')||name.split('/').includes('..')||name.includes('\\'))throw Error('Unsafe learning asset path');const bytes=await fs.readFile(path.join(root,'public/learning',name));if(createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Learning asset checksum mismatch: '+name);inputs.push('public/learning/'+name);}inputs.push('public/learning/asset-manifest.json');}catch(error){if(error.code!=='ENOENT')throw error;}
 const records=[];for(const relative of inputs){const source=path.join(root,relative);if(!(await fs.lstat(source)).isFile())throw Error('Public input must be a regular file');const bytes=await fs.readFile(source);records.push({name:relative.startsWith('public/')?relative.slice(7):relative,bytes});}
 // Content-address every executable dependency before hashing the entry module.
 const digest=name=>createHash('sha256').update(records.find(x=>x.name===name).bytes).digest('hex').slice(0,16);
 const module=records.find(x=>x.name==='app.js');module.bytes=Buffer.from(module.bytes.toString().replace("'./model.mjs'","'./model.mjs?v="+digest('model.mjs')+"'").replace("'./account-client.mjs'","'./account-client.mjs?v="+digest('account-client.mjs')+"'").replace("fetch('./catalogue.json')","fetch('./catalogue.json?v="+digest('catalogue.json')+"')").replace("fetch('library.json')","fetch('library.json?v="+digest('library.json')+"')"));
 const html=records.find(x=>x.name==='index.html');html.bytes=Buffer.from(html.bytes.toString().replace('href="style.css"','href="style.css?v='+digest('style.css')+'"').replace('src="app.js"','src="app.js?v='+digest('app.js')+'"'));
 const product=JSON.parse(records.find(x=>x.name==='.well-known/hb-product.json').bytes);if(product.name!=='AdigunCyberSpace'||product.url!=='https://adiguncyberspace.hephzibahbehulah.com/'||!['published','unlisted'].includes(product.status))throw Error('Unexpected public product identity');
 await fs.rm(out,{recursive:true,force:true});await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'.cyberspace-public-build'),'Owned generated public lab build\n');
 const hashes={};for(const record of records){const target=path.join(out,record.name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,record.bytes);hashes[record.name]=createHash('sha256').update(record.bytes).digest('hex');}
 let commit=process.env.GITHUB_SHA||'';if(!/^[a-f0-9]{40}$/.test(commit))try{commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{commit='unknown';}
 await fs.writeFile(path.join(out,'release.json'),JSON.stringify({version:'browser-labs-1',commit,labs:4,fixtureTerminal:true,sha256:hashes},null,2)+'\n');await fs.writeFile(path.join(out,'.nojekyll'),'');return {files:Object.keys(hashes),commit};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){const root=fileURLToPath(new URL('../',import.meta.url));console.log(JSON.stringify(await buildPublic(root,path.join(root,'dist-public'))));}
