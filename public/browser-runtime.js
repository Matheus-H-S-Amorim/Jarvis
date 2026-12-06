import {BrowserStore,openBrowserAdapter} from './browser-persistence.js';
let store=null,sessionSecret='',resolveReady;
const ready=new Promise(resolve=>resolveReady=resolve);
const form=document.querySelector('#vida-login');
if(form)form.addEventListener('submit',async event=>{
 event.preventDefault();const button=document.querySelector('#vida-login-submit'),error=document.querySelector('#vida-login-error');button.disabled=true;button.textContent='Abrindo…';error.textContent='';
 try{
  if(document.querySelector('#vida-user').value.trim().toLowerCase()!=='matheus')throw Error('Usuário ou senha incorretos.');if(!crypto.subtle)throw Error('Abra o site pelo endereço HTTPS.');
  const secret=document.querySelector('#vida-password').value;if(!store)store=new BrowserStore(await openBrowserAdapter());const raw=localStorage.getItem('jarvis.calendar.vault.v1');await store.unlock(secret,raw?JSON.parse(raw):null);sessionSecret=secret;
  document.querySelector('#vida-password').value='';document.querySelector('#vida-gate').hidden=true;document.body.classList.remove('vida-locked');resolveReady();
 }catch(err){error.textContent=err.message||'Não foi possível abrir seus dados. Nada foi substituído.'}finally{button.disabled=false;button.textContent='Entrar'}
});
export async function request(path,options={}){
 await ready;
 try{
  if(path==='/api/state'&&(!options.method||options.method==='GET'))return Response.json(store.read());
  if(path==='/api/state'&&options.method==='PUT')return Response.json({revision:await store.save(JSON.parse(options.body))});
  if(path==='/api/assistant/status')return Response.json({configured:false,browserOnly:true,model:'',models:[],callsToday:0,dailyLimit:0,diagnostics:{},topics:[],storage:'Navegador criptografado',keyPersistence:'none'});
  return Response.json({error:'Este recurso depende do programa local com servidor. Execute INICIAR.cmd para usá-lo.'},{status:501});
 }catch(err){return Response.json({error:err.message},{status:409})}
}
export async function authorize(frame){await ready;if(frame?.contentWindow&&sessionSecret)frame.contentWindow.postMessage({type:'vida:calendar-auth',secret:sessionSecret},location.origin)}
window.addEventListener('pagehide',()=>{sessionSecret='';store?.lock()});

window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
