import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {seedState} from '../lib/state.mjs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

test('servidor salva, mantém backups, bloqueia sobrescrita e restaura após reinício',async()=>{
 const data=await mkdtemp(path.join(os.tmpdir(),'vida-local-test-'));
 const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
 let child;let base;
 async function start(){
  child=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'0',VIDA_DATA_DIR:data},stdio:['ignore','pipe','pipe']});
  let output='';base=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('Servidor não iniciou: '+output)),10000);child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/127\.0\.0\.1:\d+/);if(match){clearTimeout(timeout);resolve(match[0])}});child.on('error',reject);child.stderr.on('data',c=>output+=c)});
 }
 async function stop(){if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill()})}
 try{
  const legacy=seedState();legacy.profile.name='Perfil anterior à migração';await writeFile(path.join(data,'vida.json'),JSON.stringify(legacy));
  await start();const get=()=>fetch(base+'/api/state').then(r=>r.json());const original=await get();
  assert.deepEqual(original,legacy);assert.deepEqual(JSON.parse(await readFile(path.join(data,'vida-pre-sqlite.json'),'utf8')),legacy);
  const sqliteHeader=await readFile(path.join(data,'vida.sqlite'));assert.equal(sqliteHeader.subarray(0,15).toString(),'SQLite format 3');
  assert.equal((await fetch(base)).status,200);
  assert.equal((await fetch(base+'/data/vida.json')).status,404);
  assert.equal((await fetch(base+'/api/shutdown',{method:'POST'})).status,403);
  const status=await fetch(base+'/api/assistant/status').then(r=>r.json());assert.equal(status.storage,'SQLite');assert.equal(status.configured,false);
  const post=(route,body)=>fetch(base+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.equal((await post('/api/assistant/general',{topic:'pomodoro',state:original})).status,400);
  assert.equal((await post('/api/assistant/general',null)).status,400);
  assert.equal((await post('/api/assistant/general',{topic:'pomodoro'})).status,428);
  assert.equal((await post('/api/assistant/config',{apiKey:'AIza'+'x'.repeat(30),freeTierConfirmed:false})).status,400);
  assert.equal((await post('/api/assistant/config',{apiKey:'AIza'+'x'.repeat(30),freeTierConfirmed:true})).status,200);
  assert.equal((await post('/api/assistant/config',{apiKey:'novo-formato_ficticio.123',freeTierConfirmed:true})).status,200);
  assert.equal((await post('/api/assistant/config',{model:'gemini-3.5-flash-lite'})).status,200);
  assert.equal((await post('/api/assistant/config',{model:'modelo-inventado'})).status,400);
  const configured=await fetch(base+'/api/assistant/status').then(r=>r.text());assert.equal(configured.includes('AIza'),false);
  assert.equal((await post('/api/assistant/config',{forget:true})).status,200);
  const draft=structuredClone(original);draft.profile.name='Teste de persistência';
  const headers={'Content-Type':'application/json',Origin:base};
  const put=body=>fetch(base+'/api/state',{method:'PUT',headers,body:JSON.stringify(body)});
  const results=await Promise.all([put(draft),put(draft)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const saved=await get();assert.equal(saved.profile.name,'Teste de persistência');assert.equal(saved.revision,original.revision+1);
  const backup=JSON.parse(await readFile(path.join(data,'vida-anterior.json'),'utf8'));assert.equal(backup.profile.name,original.profile.name);
  const invalid=structuredClone(saved);invalid.books[0].page=9999;assert.equal((await put(invalid)).status,400);assert.equal((await get()).revision,saved.revision);
  const forbidden=await fetch(base+'/api/state',{method:'PUT',headers:{...headers,Origin:'https://untrusted.example'},body:JSON.stringify(saved)});assert.equal(forbidden.status,403);
  await stop();await start();const persisted=await get();assert.equal(persisted.profile.name,'Teste de persistência');
  const restore={...original,revision:persisted.revision};assert.equal((await fetch(base+'/api/state',{method:'PUT',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify(restore)})).status,200);
  assert.equal((await get()).profile.name,original.profile.name);
  assert.equal((await fetch(base+'/api/session',{method:'POST',headers:{Origin:'https://untrusted.example'}})).status,403);
  const session=await fetch(base+'/api/session',{method:'POST',headers:{Origin:base}});assert.equal(session.status,200);assert.match(session.headers.get('cache-control'),/no-store/);
  const {shutdownToken}=await session.json();assert.equal(typeof shutdownToken,'string');
  const exited=new Promise(resolve=>child.once('exit',resolve));
  assert.equal((await fetch(base+'/api/shutdown',{method:'POST',headers:{Origin:base,'X-Vida-Token':shutdownToken}})).status,200);
  await Promise.race([exited,delay(5000).then(()=>{throw new Error('Servidor não encerrou.')})]);
  await start();assert.equal((await get()).profile.name,original.profile.name);
 }finally{await stop();if(!path.resolve(data).startsWith(path.join(path.resolve(os.tmpdir()),'vida-local-test-')))throw new Error('Pasta de teste fora do local esperado.');await rm(data,{recursive:true,force:true})}
});
