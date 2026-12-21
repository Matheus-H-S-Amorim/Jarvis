import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ManualSession,parseImport,emptyCalendar,validateCalendar,defaultPreferences} from '../public/portable-data.js';
import {seedState,blankState} from '../lib/state.mjs';
import {decodeOldFile,recoverOldBrowser} from '../public/browser-persistence.js';
const PASSWORD=String.fromCharCode(50,55,51,33);
function calendar(){return{...emptyCalendar(),notes:[{id:'note1',start:'2026-12-01',end:'2026-12-15',text:'Observação privada',color:'#dcd8fb'}],lists:{'2026-12':[{id:'list1',text:'Plano do mês',done:true}]},yearNotes:{2026:'Intenção do ano'},monthBands:[{id:'band1',startMonth:'2026-11',endMonth:'2027-03',text:'Projeto de vários meses',color:'#cde9e0'}],sound:false,hideDays:true}}
test('um JSON transporta todos os módulos, fotos, calendário, contornos e preferências',()=>{
 const first=new ManualSession(),life=seedState();life.demo=false;life.workoutPlans.push({id:'plan1',name:'Treino',style:'Misto',goal:'Força',notes:''});life.workoutExercises.push({id:'ex1',name:'Barra',planId:'plan1',kind:'Calistenia',muscle:'Costas',sets:3,reps:'8',rest:90,load:0,progression:'',image:'data:image/webp;base64,UklGRg==',notes:''});first.saveLife({...life,revision:0});first.saveCalendar(calendar(),0,0);first.savePreferences({...defaultPreferences(),theme:'dark',moduleOrder:['calendar','overview']});
 const snapshot=first.snapshot(),encoded=JSON.stringify(snapshot.payload),second=new ManualSession();second.restore(parseImport(JSON.parse(encoded)),'arquivo.json');
 const actual=second.read(),expected=first.read();actual.revision=expected.revision;assert.deepEqual(actual,expected);assert.deepEqual(second.readCalendar(),calendar());assert.deepEqual(second.preferences,first.preferences);assert.equal(second.dirty,false);assert.equal(new ManualSession().read().transactions.length,0,'outra sessão não recupera registros automaticamente');
});
test('importação inválida é atômica: não muda vida, calendário nem preferências',()=>{
 const s=new ManualSession();s.saveCalendar(calendar(),0,0);const before=s.snapshot();const bad=s.snapshot().payload;bad.vida.profile.name='OUTRO';bad.calendar.monthBands[0].endMonth='2026-01';assert.throws(()=>parseImport(bad));assert.deepEqual(s.snapshot(before.payload.exportedAt?new Date(before.payload.exportedAt):undefined),before);
 assert.throws(()=>s.restore({life:{...blankState(),profile:{name:'Inválido'}}}));assert.deepEqual(s.readCalendar(),calendar());
});
test('arquivos antigos substituem apenas sua parte e pedem nova exportação completa',()=>{
 const s=new ManualSession();s.saveCalendar(calendar(),0,0);const life=blankState();life.profile.name='Meu perfil';s.restore(parseImport(life),'vida.json');assert.deepEqual(s.readCalendar(),calendar());assert.equal(s.read().profile.name,'Meu perfil');assert.equal(s.dirty,true);
 s.restore(parseImport({...calendar(),yearNotes:{2026:'Nova nota'}}),'jarvis.json');assert.equal(s.read().profile.name,'Meu perfil');assert.equal(s.readCalendar().yearNotes[2026],'Nova nota');
});
test('alterações feitas durante exportação continuam pendentes; revisões antigas não sobrescrevem',()=>{
 const s=new ManualSession();s.saveCalendar(calendar(),0,0);const snapshot=s.snapshot();s.saveLife({...s.read(),profile:{...s.read().profile,name:'Depois do clique'}});s.markExported(snapshot.changes,'anterior.json');assert.equal(s.dirty,true);
 s.markExported(s.changes,'atual.json');assert.equal(s.dirty,false);assert.throws(()=>s.saveCalendar(emptyCalendar(),0,0),/mudou/);
 s.restore(parseImport(s.snapshot().payload));assert.throws(()=>s.saveCalendar(emptyCalendar(),s.calendarRevision,0),/mudou/);
});
test('preserva três contornos por mês e rejeita datas inexistentes e IDs duplicados',()=>{
 const value=calendar();value.monthBands=Array.from({length:3},(_,i)=>({...value.monthBands[0],id:'b'+i}));validateCalendar(value);value.monthBands.push({...value.monthBands[0],id:'fourth'});assert.throws(()=>validateCalendar(value),/três/);
 const date=calendar();date.notes[0].start='2026-02-30';assert.throws(()=>validateCalendar(date));const list=calendar();list.lists['2026-12'].push({...list.lists['2026-12'][0]});assert.throws(()=>validateCalendar(list),/inválido/);
});
async function encrypted(value,format){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),enc=new TextEncoder(),material=await crypto.subtle.importKey('raw',enc.encode(PASSWORD),'PBKDF2',false,['deriveKey']),key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt']);const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(format==='jarvis-encrypted-v1'?'Jarvis private calendar v1':'Vida Local browser vault v1')},key,enc.encode(JSON.stringify(value)));const b64=v=>Buffer.from(v).toString('base64');return{format,salt:b64(salt),iv:b64(iv),ciphertext:b64(bytes)}}
test('lê backups cifrados antigos sem gerar um novo cofre, rejeitando senha errada',async()=>{
 for(const [value,format]of [[calendar(),'jarvis-encrypted-v1'],[seedState(),'vida-local-encrypted-v1']]){const saved=await encrypted(value,format),copy=JSON.stringify(saved);assert.deepEqual(await decodeOldFile(saved,PASSWORD),value);await assert.rejects(()=>decodeOldFile(saved,'errada'));assert.equal(JSON.stringify(saved),copy)}
});
test('recuperação explícita lê o calendário antigo sem gravar nem apagar registros',async()=>{
 let reads=0;const saved=await encrypted(calendar(),'jarvis-encrypted-v1');const storage={getItem(key){reads++;return key==='jarvis.calendar.vault.v1'?JSON.stringify(saved):null},setItem(){throw Error('Proibido gravar')},removeItem(){throw Error('Proibido apagar')}};
 const restored=await recoverOldBrowser(PASSWORD,{storage,indexedDB:null});assert.deepEqual(restored.calendar,calendar());assert.ok(reads>0);
});
