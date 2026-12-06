import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BrowserStore,derive,bytes64} from '../public/browser-persistence.js';
import {blankState,validateState} from '../lib/state.mjs';
class MemoryAdapter{
 current=null;previous=null;
 async read(){return structuredClone(this.current)}
 async compareAndPut(envelope,expected){if((this.current?.revision??null)!==expected)throw Error('Os registros mudaram em outra aba.');this.previous=this.current;this.current=structuredClone(envelope)}
}
const PASSWORD=String.fromCharCode(50,55,51,33);
test('navegador criptografa registros, rejeita senha errada e preserva versão anterior',async()=>{
 const db=new MemoryAdapter(),first=new BrowserStore(db);await assert.rejects(()=>first.unlock('wrong-password'),/incorretos/);assert.equal(db.current,null);
 const state=await first.unlock(PASSWORD);assert.equal(state.demo,false);assert.equal(state.transactions.length,0);
 state.profile.name='DADO PRIVADO';state.journal.push({id:'journal-test',name:'Diário privado',date:'2026-12-06',mood:'Bem',notes:'Nota confidencial'});assert.equal(await first.save(state),1);
 assert.equal(JSON.stringify(db.current).includes('DADO PRIVADO'),false);assert.equal(JSON.stringify(db.current).includes('confidencial'),false);assert.equal(db.previous.revision,0);
 const reopened=new BrowserStore(db);await assert.rejects(()=>reopened.unlock('wrong-password'));assert.equal((await reopened.unlock(PASSWORD)).journal[0].notes,'Nota confidencial');
 const old=reopened.read();await first.save({...first.read(),profile:{...first.read().profile,name:'Outra aba'}});await assert.rejects(()=>reopened.save(old),/outra aba/);assert.equal(reopened.read().revision,1);
 first.lock();assert.throws(()=>first.read(),/bloqueado/);
});
test('entrada no portal reconhece um cofre de calendário existente sem modificá-lo',async()=>{
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(PASSWORD,salt),enc=new TextEncoder();
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('Jarvis private calendar v1')},key,enc.encode(JSON.stringify({version:2,notes:[{text:'Calendário privado'}],lists:{}})));
 const calendar={format:'jarvis-encrypted-v1',salt:bytes64(salt),iv:bytes64(iv),ciphertext:bytes64(new Uint8Array(bytes))},original=JSON.stringify(calendar),db=new MemoryAdapter();
 await assert.rejects(()=>new BrowserStore(db).unlock('wrong-password',calendar));assert.equal(db.current,null);
 await new BrowserStore(db).unlock(PASSWORD,calendar);assert.equal(JSON.stringify(calendar),original);assert.equal(JSON.stringify(db.current).includes('Calendário privado'),false);
});
test('validador compartilhado aceita os backups do programa local',()=>{const old=blankState();old.profile.name='Importação local';assert.equal(validateState(structuredClone(old)).profile.name,'Importação local')});
