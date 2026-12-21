// Repair a full repository accidentally uploaded inside public/. Never reads app records.
import {access,readFile,mkdir,cp,rm,mkdtemp} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const arg=process.argv.indexOf('--root');
const root=arg>=0?path.resolve(process.argv[arg+1]):path.resolve(import.meta.dirname,'..');
const exists=async p=>{try{await access(p);return true}catch{return false}};
const pub=path.join(root,'public');
if(!await exists(path.join(pub,'public','index.html'))||!await exists(path.join(pub,'package.json'))){console.log('Estrutura: nenhuma cópia duplicada do projeto detectada.');process.exit(0)}
let meta;try{meta=JSON.parse(await readFile(path.join(pub,'package.json'),'utf8'))}catch{throw Error('Não foi possível identificar a cópia em public. Nada foi alterado.')}
if(meta.name!=='vida-local')throw Error('O conteúdo de public não foi identificado como este projeto. Nada foi alterado.');
const backup=await mkdtemp(path.join(os.tmpdir(),'jarvis-structure-'));
const current=await readFile(path.join(pub,'index.html'),'utf8');
const nested=await readFile(path.join(pub,'public','index.html'),'utf8');
if(/name="vida-runtime" content="browser"/.test(current)&&current.includes('./public/')){
 if(!/name="vida-runtime" content="local"/.test(nested)||nested.includes('./public/app.js'))throw Error('Não foi encontrado um index local válido. Nada foi alterado.');
 await cp(path.join(pub,'index.html'),path.join(backup,'index.html'));
 await cp(path.join(pub,'public','index.html'),path.join(pub,'index.html'));
 console.log('Restaurado public/index.html da cópia local identificada.');
}
const misplaced=['public','.github','.gitignore','.nojekyll','android','calendario','docs','downloads','lib','scripts','tests','package.json','package-lock.json','server.mjs','iniciar.mjs','sw.js','README.md','LEIA-ME-PRIMEIRO.txt','ENCERRAR.cmd','INICIAR.cmd'];
for(const name of misplaced){const source=path.join(pub,name);if(!await exists(source))continue;await mkdir(path.dirname(path.join(backup,name)),{recursive:true});await cp(source,path.join(backup,name),{recursive:true});await rm(source,{recursive:true,force:true});console.log('Removida da publicação a cópia duplicada: public/'+name)}
console.log('Cópia de segurança da estrutura removida: '+backup);
console.log('Registros do navegador/tablet e arquivos pessoais fora desses caminhos não foram acessados.');
