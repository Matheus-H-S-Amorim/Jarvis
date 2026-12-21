const bridge = typeof window !== 'undefined' ? window.VidaLocalFiles : null;
const requests = new Map();
if (bridge) bridge.onmessage = event => {
  let response; try { response = JSON.parse(event.data); } catch { return; }
  const pending = requests.get(response.id); if (!pending) return;
  requests.delete(response.id);
  if (response.ok) pending.resolve(response); else pending.reject(Error(response.error || 'Exportação cancelada. Suas alterações continuam nesta sessão.'));
};
export function nativeExport(filename, json) {
  if (!bridge) return null;
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    requests.set(id, {resolve, reject});
    try { bridge.postMessage(JSON.stringify({action: 'export', id, filename, json})); }
    catch (error) { requests.delete(id); reject(error); }
  });
}

export const nativeStorage = !!bridge;
export function localRequest(action, payload) {
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    requests.set(id, {resolve, reject});
    try { bridge.postMessage(JSON.stringify({action, id, ...(payload ? {json: JSON.stringify(payload)} : {})})); }
    catch (error) { requests.delete(id); reject(error); }
  });
}
export async function nativeBinaryExport(filename,blob){if(blob.size>256*1024*1024)throw Error('No APK, exporte arquivos de até 256 MB por vez.');const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));const id=crypto.randomUUID();return new Promise((resolve,reject)=>{requests.set(id,{resolve,reject});try{bridge.postMessage(JSON.stringify({action:'export-binary',id,filename,mime:blob.type||'application/octet-stream',base64:btoa(binary)}))}catch(err){requests.delete(id);reject(err)}})}
