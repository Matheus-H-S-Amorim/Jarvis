import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
test('a página inicial liga ao calendário por sessão sem gravar registros no navegador',async()=>{
 const app=await readFile(path.join(root,'public/app.js'),'utf8'),calendar=await readFile(path.join(root,'calendario/app.js'),'utf8');
 assert.match(app,/Abrir calendário/);assert.match(app,/src="\.\/calendario\/"/);assert.doesNotMatch(calendar,/localStorage|sessionStorage|indexedDB/);assert.match(calendar,/jarvis:calendar-change/);assert.match(calendar,/event\.source!==window\.parent\|\|event\.origin!==location\.origin/);
 assert.match(await readFile(path.join(root,'index.html'),'utf8'),/name="vida-runtime" content="browser"/);
 assert.match(await readFile(path.join(root,'public/index.html'),'utf8'),/name="vida-runtime" content="local"/);
});
test('a publicação inclui os dois projetos e exclui dados pessoais e código do servidor',async()=>{
 execFileSync(process.execPath,['scripts/build-pages.mjs'],{cwd:root});
 const walk=async(dir,prefix='')=>{let result=[];for(const e of await readdir(dir,{withFileTypes:true})){const key=path.posix.join(prefix,e.name);result.push(key);if(e.isDirectory())result.push(...await walk(path.join(dir,e.name),key))}return result};
 const files=await walk(path.join(root,'dist'));assert.ok(files.includes('calendario/index.html'));assert.ok(files.includes('public/browser-runtime.js'));assert.ok(files.includes('lib/state.mjs'));assert.ok(!files.some(p=>/(^|\/)(data|\.git)(\/|$)|\.sqlite|backup|server\.mjs/.test(p)));
 const html=await readFile(path.join(root,'dist/index.html'),'utf8');assert.match(html,/src="\.\/public\/app\.js(?:\?[^\"]*)?"/);
});
