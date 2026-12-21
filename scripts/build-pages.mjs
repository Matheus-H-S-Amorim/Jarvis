import {cp,mkdir,rm,writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),output=path.join(root,'dist');
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
await cp(path.join(root,'index.html'),path.join(output,'index.html'));
const publicAssets=JSON.parse(await readFile(path.join(root,'scripts/public-assets.json'),'utf8'));
for(const name of publicAssets){
 if(typeof name!=='string'||name.includes('\\')||name.split('/').some(p=>!p||p==='.'||p==='..')||!/\.(js|css|svg|jpg|png|webp|txt)$/.test(name))throw Error('Manifesto público inválido.');
 const dest=path.join(output,'public',name);await mkdir(path.dirname(dest),{recursive:true});await cp(path.join(root,'public',name),dest);
}
await mkdir(path.join(output,'lib'),{recursive:true});await cp(path.join(root,'lib/state.mjs'),path.join(output,'lib/state.mjs'));
await cp(path.join(root,'sw.js'),path.join(output,'sw.js'));
await mkdir(path.join(output,'calendario'),{recursive:true});
for(const name of ['index.html','app.js','style.css'])await cp(path.join(root,'calendario',name),path.join(output,'calendario',name));
await writeFile(path.join(output,'.nojekyll'),'');
console.log('Vida Local e calendário preparados. Nenhum banco, backup ou arquivo de execução incluído.');
