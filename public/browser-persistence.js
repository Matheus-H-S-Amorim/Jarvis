import {blankState,validateState} from '../lib/state.mjs';
const encoder=new TextEncoder(),decoder=new TextDecoder();
const INITIAL_VERIFIER='51a5361346acbd035377432a359bfc946038949d729685a09b06908252cf195b';
const AAD='Vida Local browser vault v1';
export function bytes64(bytes){let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text)}
export function from64(text){if(typeof text!=='string'||text.length>24000000)throw Error('Arquivo local inválido.');return Uint8Array.from(atob(text),c=>c.charCodeAt(0))}
export async function derive(secret,salt){if(salt.length!==16)throw Error('Cofre inválido.');const material=await crypto.subtle.importKey('raw',encoder.encode(secret),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function decipher(envelope,key,aad=AAD){const iv=from64(envelope.iv);if(iv.length!==12)throw Error('Cofre inválido.');const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:encoder.encode(aad)},key,from64(envelope.ciphertext));return JSON.parse(decoder.decode(bytes))}
async function cipher(state,key,salt){const iv=crypto.getRandomValues(new Uint8Array(12)),bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(AAD)},key,encoder.encode(JSON.stringify(state)));return{format:'vida-local-encrypted-v1',revision:state.revision,salt:bytes64(salt),iv:bytes64(iv),ciphertext:bytes64(new Uint8Array(bytes))}}
export class BrowserStore{
 constructor(adapter){this.adapter=adapter;this.state=null;this.key=null;this.salt=null}
 async unlock(secret,calendarEnvelope=null){
  const saved=await this.adapter.read();let state,key,salt;
  if(saved){if(saved.format!=='vida-local-encrypted-v1')throw Error('Formato dos dados locais desconhecido. Nada foi substituído.');salt=from64(saved.salt);key=await derive(secret,salt);try{state=validateState(await decipher(saved,key))}catch{throw Error('Senha incorreta ou arquivo local danificado. Nada foi alterado.')}}
  else{
   if(calendarEnvelope){if(calendarEnvelope.format!=='jarvis-encrypted-v1')throw Error('O cofre do calendário precisa ser verificado. Abra a página do calendário.');const calendarKey=await derive(secret,from64(calendarEnvelope.salt));try{await decipher(calendarEnvelope,calendarKey,'Jarvis private calendar v1')}catch{throw Error('Senha incorreta para o calendário existente.')}}
   else{const digest=bytes64(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(secret))));const expected=bytes64(Uint8Array.from(INITIAL_VERIFIER.match(/../g),v=>parseInt(v,16)));if(digest!==expected)throw Error('Usuário ou senha incorretos.')}
   state=validateState(blankState());salt=crypto.getRandomValues(new Uint8Array(16));key=await derive(secret,salt);await this.adapter.compareAndPut(await cipher(state,key,salt),null);
  }
  this.state=state;this.key=key;this.salt=salt;return structuredClone(state);
 }
 read(){if(!this.key)throw Error('Espaço bloqueado.');return structuredClone(this.state)}
 async save(incoming){
  if(!this.key)throw Error('Espaço bloqueado.');const next=validateState(structuredClone(incoming));if(next.revision!==this.state.revision)throw Error('Os registros mudaram. Recarregue antes de continuar.');const revision=next.revision;next.revision++;
  await this.adapter.compareAndPut(await cipher(next,this.key,this.salt),revision);this.state=next;return next.revision;
 }
 lock(){this.key=null;this.salt=null;this.state=null}
}
export async function openBrowserAdapter(){
 const db=await new Promise((resolve,reject)=>{const request=indexedDB.open('vida-local-private-v1',1);request.onupgradeneeded=()=>request.result.createObjectStore('records');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error('Feche outras abas do Vida Local e tente novamente.'))});
 return{
  read(){return new Promise((resolve,reject)=>{const tx=db.transaction('records','readonly'),request=tx.objectStore('records').get('current');request.onsuccess=()=>resolve(request.result??null);request.onerror=()=>reject(request.error)})},
  compareAndPut(envelope,expected){return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite'),store=tx.objectStore('records'),read=store.get('current');let conflict=false;
   read.onsuccess=()=>{const previous=read.result??null;if((previous?.revision??null)!==expected){conflict=true;tx.abort();return}if(previous)store.put(previous,'previous');store.put(envelope,'current')};
   tx.oncomplete=resolve;tx.onabort=()=>reject(Error(conflict?'Os registros mudaram em outra aba. Recarregue antes de salvar.':'Não foi possível salvar. Exporte um backup antes de sair.'));tx.onerror=()=>reject(tx.error)
  })}
 }
}
