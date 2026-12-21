import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdir,writeFile,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
test('o calendário usa a sessão do portal, e as entradas web e local têm caminhos corretos',async()=>{
 const app=await readFile(path.join(root,'public/app.js'),'utf8'),calendar=await readFile(path.join(root,'calendario/app.js'),'utf8');
 assert.match(app,/Abrir calendário/);assert.match(app,/src="\.\/calendario\/"/);assert.doesNotMatch(calendar,/localStorage|sessionStorage|indexedDB/);assert.match(calendar,/jarvis:calendar-change/);assert.match(calendar,/event\.source!==window\.parent\|\|event\.origin!==location\.origin/);
 assert.match(await readFile(path.join(root,'index.html'),'utf8'),/name="vida-runtime" content="browser"/);
 const local=await readFile(path.join(root,'public/index.html'),'utf8');assert.match(local,/name="vida-runtime" content="local"/);assert.match(local,/src="\.\/app\.js(?:\?[^"]*)?"/);assert.doesNotMatch(local,/src="\.\/public\/app\.js/);
});
test('a publicação inclui os dois projetos e exclui dados pessoais e código do servidor',async()=>{
 execFileSync(process.execPath,['scripts/build-pages.mjs'],{cwd:root});
 const walk=async(dir,prefix='')=>{let result=[];for(const e of await readdir(dir,{withFileTypes:true})){const key=path.posix.join(prefix,e.name);result.push(key);if(e.isDirectory())result.push(...await walk(path.join(dir,e.name),key))}return result};
 const files=await walk(path.join(root,'dist'));assert.ok(files.includes('calendario/index.html'));assert.ok(files.includes('public/browser-runtime.js'));assert.ok(files.includes('lib/state.mjs'));assert.ok(!files.some(p=>/(^|\/)(data|\.git)(\/|$)|\.sqlite|backup|server\.mjs/.test(p)));
 const html=await readFile(path.join(root,'dist/index.html'),'utf8');assert.match(html,/src="\.\/public\/app\.js(?:\?[^\"]*)?"/);
});

test('o empacotamento não copia arquivos privados ou uma cópia acidental do repositório em public',async()=>{
 const dir=path.join(root,'public','__ci-unexpected__');await mkdir(dir,{recursive:true});
 try{await writeFile(path.join(dir,'server.mjs'),'fixture');await writeFile(path.join(dir,'backup.json'),'fixture');execFileSync(process.execPath,['scripts/build-pages.mjs'],{cwd:root});await assert.rejects(readFile(path.join(root,'dist/public/__ci-unexpected__/server.mjs')));await assert.rejects(readFile(path.join(root,'dist/public/__ci-unexpected__/backup.json')));assert.ok(await readFile(path.join(root,'dist/public/sheets.js')));assert.ok(await readFile(path.join(root,'dist/public/vendor/xlsx.full.min.js')))}finally{await rm(dir,{recursive:true,force:true})}
});
