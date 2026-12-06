import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
await import('./server.mjs');
const url=`http://127.0.0.1:${process.env.PORT||3210}`;
for(let attempt=0;attempt<40;attempt++){
  try{
    const response=await fetch(url+'/api/state');
    if(response.ok){
      if(process.platform==='win32')spawn('explorer.exe',[url],{windowsHide:true,stdio:'ignore'}).unref();
      else console.log('Abra '+url+' no navegador.');
      break;
    }
  }catch{}
  await delay(200);
}
