import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
try{
 const file=new URL('./data/runtime.json',import.meta.url);
 const {port,token}=JSON.parse(await readFile(fileURLToPath(file),'utf8'));
 if(!Number.isInteger(port)||port<1||port>65535||typeof token!=='string')throw new Error('Controle de encerramento inválido.');
 const response=await fetch(`http://127.0.0.1:${port}/api/shutdown`,{method:'POST',headers:{'X-Vida-Token':token}});
 if(!response.ok)throw new Error('Não foi possível encerrar esta instância. Use Ctrl+C na janela que iniciou o app.');
 console.log('Vida Local encerrado. Seus dados estão salvos.');
}catch(e){if(e.code==='ENOENT'||e.cause?.code==='ECONNREFUSED')console.log('O aplicativo já está encerrado.');else console.log(e.message)}
