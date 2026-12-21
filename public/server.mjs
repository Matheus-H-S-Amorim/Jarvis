import http from 'node:http';
import {readFile,writeFile,mkdir,rename,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {openStorage} from './lib/storage.mjs';
import {askGemini,generalTopics,GEMINI_MODEL,GEMINI_MODELS,normalizeApiKey} from './lib/gemini.mjs';
import {validateState,seedState} from './lib/state.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const dataDir=process.env.VIDA_DATA_DIR || path.join(root,'data');
const file=path.join(dataDir,'vida.json');
const stopToken=randomUUID();
await mkdir(dataDir,{recursive:true});
let state;
const storage=openStorage(dataDir);
try {state=storage.load();if(!state){const parsed=JSON.parse(await readFile(file,'utf8'));if(parsed.schema===1 && parsed.assetHistory===undefined)parsed.assetHistory=parsed.demo?seedState().assetHistory:[];state=validateState(parsed);try{await copyFile(file,path.join(dataDir,'vida-pre-sqlite.json'),1)}catch(e){if(e.code!=='EEXIST')throw e}storage.save(state)}} catch(err) {
  if(err.code!=='ENOENT'){console.error('Não foi possível ler data/vida.json. O arquivo foi preservado. Restaure um backup antes de iniciar.',err.message);process.exit(1)}
  state=seedState();storage.save(state);await writeFile(file,JSON.stringify(state,null,2));
}
// Repair the JSON compatibility mirror from the authoritative database on startup.
await writeFile(file,JSON.stringify(state,null,2));
let geminiKey='';let geminiModel=GEMINI_MODEL;let geminiBusy=false;
const localDay=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
async function readJSON(req){
 if(!req.headers['content-type']?.startsWith('application/json'))throw new Error('Envie dados em JSON.');
 let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>16384)throw new Error('Solicitação muito grande.')}const input=JSON.parse(body);if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Objeto inválido.');return input;
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
let queue=Promise.resolve();
function send(res,status,payload){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(payload))}
const server=http.createServer(async(req,res)=>{
 try {
  const url=new URL(req.url,'http://127.0.0.1');
  if(!/^((127\.0\.0\.1|localhost)(:\d+)?|\[::1\](:\d+)?)$/.test(req.headers.host||''))return send(res,403,{error:'Host não permitido.'});
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors "+(url.pathname.startsWith('/calendario/')?"'self'":"'none'"));
  // Reject cross-origin writes, including requests from other local websites.
  if(req.method!=='GET' && (req.headers.origin && req.headers.origin!==`http://${req.headers.host}` || !['same-origin','none',undefined].includes(req.headers['sec-fetch-site']))) return send(res,403,{error:'Origem não permitida.'});
  if(url.pathname==='/api/session'&&req.method==='POST')return send(res,200,{shutdownToken:stopToken});
  if(url.pathname==='/api/shutdown'&&req.method==='POST'){
   if(req.headers['x-vida-token']!==stopToken)return send(res,403,{error:'Chave de encerramento inválida.'});
   await queue;send(res,200,{message:'Vida Local encerrado.'});server.close();return;
  }
  if(url.pathname==='/api/state' && req.method==='GET') return send(res,200,state);
  if(url.pathname==='/api/assistant/status'&&req.method==='GET')return send(res,200,{configured:Boolean(geminiKey),model:geminiModel,models:GEMINI_MODELS,callsToday:storage.usage(localDay()),dailyLimit:5,diagnostics:storage.geminiStatus(),topics:Object.entries(generalTopics).map(([id,t])=>({id,label:t.label})),storage:'SQLite',keyPersistence:'session'});
  if(url.pathname==='/api/assistant/config'&&req.method==='POST'){
   let input;try{input=await readJSON(req)}catch{return send(res,400,{error:'Configuração inválida.'})}
   if(input.forget===true&&Object.keys(input).length===1){geminiKey='';return send(res,200,{configured:false})}
   if(Object.keys(input).length===1&&GEMINI_MODELS.includes(input.model)){geminiModel=input.model;return send(res,200,{model:geminiModel})}
   if(Object.keys(input).some(k=>!['apiKey','freeTierConfirmed'].includes(k)))return send(res,400,{error:'Configuração com campos inesperados.'});
   if(input.freeTierConfirmed!==true)return send(res,400,{error:'Marque a confirmação de que o projeto está no Free Tier, sem faturamento. A chave ainda não foi verificada pelo Google.'});
   let key;try{key=normalizeApiKey(input.apiKey)}catch(err){return send(res,400,{error:err.message})}
   geminiKey=key;return send(res,200,{configured:true});
  }
  if(url.pathname==='/api/assistant/general'&&req.method==='POST'){
   let input;try{input=await readJSON(req)}catch{return send(res,400,{error:'Solicitação inválida.'})}
   // No arbitrary prompt, user history or state can cross this boundary.
   if(Object.keys(input).length!==1||!Object.hasOwn(generalTopics,input.topic))return send(res,400,{error:'Somente um tema geral predefinido é aceito. Perguntas pessoais ficam no modo local.'});
   if(!geminiKey)return send(res,428,{error:'Configure sua chave de sessão primeiro. As consultas locais já funcionam sem ela.'});
   if(geminiBusy)return send(res,429,{error:'Já existe uma pergunta geral em andamento. Aguarde.'});
   if(!storage.reserveCall(localDay()))return send(res,429,{error:'Limite local de 5 tentativas por dia atingido. O assistente pessoal local continua disponível.'});
   const requestDay=localDay();geminiBusy=true;try{let proof;const text=await askGemini(input.topic,geminiKey,fetch,details=>proof=details,geminiModel);storage.recordGemini({ok:true,...proof});return send(res,200,{text,source:'gemini',topic:input.topic,proof})}catch(err){if(err.code==='NETWORK_BLOCKED')storage.releaseBlockedCall(requestDay);storage.recordGemini({ok:false,code:err.code||'PROVIDER_ERROR'});return send(res,502,{error:err.message})}finally{geminiBusy=false}
  }
  if(url.pathname==='/api/state' && req.method==='PUT') {
   if(!req.headers['content-type']?.startsWith('application/json'))return send(res,415,{error:'Use JSON.'});
   let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>8*1024*1024)return send(res,413,{error:'O backup excede 8 MB.'})}
   let incoming;try{incoming=validateState(JSON.parse(body))}catch(e){return send(res,400,{error:e.message})}
   const operation=queue.then(async()=>{
    if(incoming.revision!==state.revision)return send(res,409,{error:'Os dados mudaram em outra janela. Recarregue a página antes de continuar.'});
    const next={...incoming,revision:state.revision+1};
    const temp=path.join(dataDir,'vida.tmp');
    await writeFile(temp,JSON.stringify(next,null,2));
    await copyFile(file,path.join(dataDir,'vida-anterior.json'));
    // Keep an independent daily restore point, outside the rotating previous save.
    const day=new Date().toISOString().slice(0,10);
    try{await copyFile(file,path.join(dataDir,`backup-${day}.json`),1)}catch(e){if(e.code!=='EEXIST')throw e}
    storage.save(next);state=next;
    try{await rename(temp,file)}catch{console.error('Espelho JSON não atualizado. Os dados estão salvos no SQLite.');}
    send(res,200,{revision:state.revision});
   });queue=operation.catch(()=>{});await operation;return;
  }
  if(url.pathname.startsWith('/api/'))return send(res,404,{error:'Rota não encontrada.'});
  if(req.method!=='GET' && req.method!=='HEAD')return send(res,405,{error:'Método não permitido.'});
  if(url.pathname==='/lib/state.mjs'||url.pathname==='/public/task-state.js'){const content=await readFile(path.join(root,url.pathname.slice(1)));res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache'});return res.end(req.method==='HEAD'?undefined:content)}
  const calendarRoute=url.pathname.startsWith('/calendario/');
  const base=path.join(root,calendarRoute?'calendario':'public');
  const rawPath=calendarRoute?url.pathname.slice('/calendario'.length):url.pathname;
  const pathname=decodeURIComponent(rawPath==='/'?'/index.html':rawPath);
  const target=path.resolve(base,'.'+pathname);
  if(!target.startsWith(base+path.sep))return send(res,403,{error:'Acesso negado.'});
  const content=await readFile(target);res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:content);
 }catch(e){if(e.code==='ENOENT')return send(res,404,{error:'Arquivo não encontrado.'});console.error(e);if(!res.headersSent)send(res,500,{error:'Não foi possível salvar. Verifique o espaço e as permissões da pasta data.'})}
});
server.on('error',e=>{if(e.code==='EADDRINUSE')console.error('O endereço já está em uso. Abra http://127.0.0.1:'+ (process.env.PORT||3210));else console.error(e.message);process.exitCode=1});
server.listen(Number(process.env.PORT||3210),'127.0.0.1',async()=>{
 try{await writeFile(path.join(dataDir,'runtime.json'),JSON.stringify({port:server.address().port,token:stopToken}))}catch(e){console.error('Não foi possível criar o controle de encerramento:',e.message)}
 console.log(`Vida Local em http://127.0.0.1:${server.address().port}\nDados: ${file}\nCtrl+C para encerrar.`);
});
