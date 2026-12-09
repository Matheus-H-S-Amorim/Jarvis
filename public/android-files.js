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
