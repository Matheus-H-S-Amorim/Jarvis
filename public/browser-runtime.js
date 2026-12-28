import {storeGet,storePut,persistRequest} from './local-store.js?v=3.2.0';
import {nativeStorage, localRequest} from './android-files.js?v=3.2.0';
import {ManualSession, parseImport} from './portable-data.js?v=3.2.0';
import {readPreferences, replacePreferences} from './preferences.js?v=3.2.0';
const INITIAL_VERIFIER = '51a5361346acbd035377432a359bfc946038949d729685a09b06908252cf195b';
let session = null, sessionSecret = '', resolveReady;
const ready = new Promise(resolve => resolveReady = resolve);
const pendingFlushes = new Map();
let frameDraft = false, discardPermitted = false;
let writes = Promise.resolve(), pendingWrites = 0, storageError = false;
function mutate(fn) {
  pendingWrites++; changed();
  const operation = writes.then(async () => {
    const next = Object.assign(new ManualSession(), structuredClone(session));
    const result = fn(next);
    if(nativeStorage) await localRequest('save-local', next.snapshot().payload);
    else await storePut('records','current',next.snapshot().payload);
    session = next; storageError = false;
    return result;
  });
  writes = operation.catch(error => { storageError = true; console.error(error); }).finally(() => { pendingWrites--; changed(); });
  return operation;
}
export function permitDiscard(){discardPermitted=true}
window.vidaHasUnsaved=()=>!discardPermitted&&hasUnsaved();
document.querySelector('#vida-login')?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = document.querySelector('#vida-login-submit'), error = document.querySelector('#vida-login-error');
  button.disabled = true; button.textContent = 'Abrindo…'; error.textContent = '';
  try {
    if (!crypto.subtle) throw Error('Abra o site pelo endereço HTTPS.');
    const secret = document.querySelector('#vida-password').value;
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret)))).map(value => value.toString(16).padStart(2, '0')).join('');
    if (document.querySelector('#vida-user').value.trim().toLowerCase() !== 'matheus' || digest !== INITIAL_VERIFIER) throw Error('Usuário ou senha incorretos.');
    session = new ManualSession(); sessionSecret = secret;
    if (nativeStorage) {
      const stored = await localRequest('load-local');
      if (stored.json !== null) session.restore(parseImport(JSON.parse(stored.json)), 'Armazenamento local');
    } else {
      const stored=await storeGet('records','current');
      if(stored)session.restore(parseImport(stored),'Armazenamento local');
    }
    replacePreferences(session.preferences);persistRequest();
    document.querySelector('#vida-password').value = '';
    document.querySelector('#vida-gate').hidden = true; document.body.classList.remove('vida-locked');
    resolveReady(); changed();
  } catch (err) { error.textContent = err.message || 'Não foi possível abrir a sessão.'; }
  finally { button.disabled = false; button.textContent = 'Entrar'; }
});
const loginButton = document.querySelector('#vida-login-submit');
if (loginButton) loginButton.disabled = false;
function frame() { return document.querySelector('#visual-calendar'); }
function post(message) { frame()?.contentWindow?.postMessage(message, location.origin); }
function changed() { document.dispatchEvent(new CustomEvent('vida:file-status', {detail: session ? {...session.status(), localError: storageError, localPending: pendingWrites > 0} : undefined})); }
export function hasDrafts() { return frameDraft || !!document.querySelector('dialog[open] [data-manual-dirty], .page-content [data-manual-dirty]'); }
export function hasUnsaved() { return (pendingWrites > 0 || storageError) || hasDrafts(); }
document.addEventListener('input', event => {
  const target = event.target;
  if (target.closest('#vida-gate') || target.matches('[type="file"],[type="search"],#month') || target.closest('.task-search-form')) return;
  if (target.closest('form') || target.matches('textarea')) target.dataset.manualDirty = 'true';
});
document.addEventListener('vida:preferences-changed', event => { if (session) { mutate(next => next.savePreferences(event.detail)).then(changed).catch(error => alert(error.message)); } });
export async function flushCalendar() {
  const target = frame();
  if (!target) { frameDraft = false; return; }
  const requestId = crypto.randomUUID();
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pendingFlushes.delete(requestId); reject(Error('O calendário ainda está abrindo. Aguarde e tente exportar novamente.')); }, 5000);
    pendingFlushes.set(requestId, {resolve: () => { clearTimeout(timer); resolve(); }});
    target.contentWindow.postMessage({type: 'vida:calendar-flush', requestId}, location.origin);
  });
}
export async function request(path, options = {}) {
  await ready;
  try {
    const method = options.method || 'GET';
    if (path === '/api/state' && method === 'GET') return Response.json(session.read());
    if (path === '/api/state' && method === 'PUT') { const revision = await mutate(next => next.saveLife(JSON.parse(options.body))); changed(); return Response.json({revision}); }
    if (path === '/api/portable/status') return Response.json({...session.status(), localError: storageError, localPending: pendingWrites > 0});
    if (path === '/api/portable/snapshot') { await flushCalendar(); if (hasDrafts()) throw Error('Salve ou cancele o formulário aberto antes de exportar.'); await mutate(next => next.savePreferences(readPreferences())); return Response.json(session.snapshot()); }
    if (path === '/api/portable/exported' && method === 'POST') { const input = JSON.parse(options.body); session.markExported(input.changes, input.filename); changed(); return Response.json({...session.status(), localError: storageError, localPending: pendingWrites > 0}); }
    if (path === '/api/portable/preview' && method === 'POST') {
      const input = JSON.parse(options.body); let payload = input.payload;
      if (['jarvis-encrypted-v1', 'vida-local-encrypted-v1'].includes(payload?.format)) payload = await (await import('./browser-persistence.js?v=3.2.0')).decodeOldFile(payload, sessionSecret);
      return Response.json(parseImport(payload));
    }
    if (path === '/api/portable/import' && method === 'POST') {
      await flushCalendar(); const input = JSON.parse(options.body);
      await mutate(next => next.restore(input.parsed, input.filename)); frameDraft = false;
      replacePreferences(session.preferences); changed();
      return Response.json({state: session.read(), status: session.status()});
    }
    if (path === '/api/portable/recover' && window.VidaLocalFiles) throw Error('Recupere os dados no navegador onde usava a versão antiga, exporte o JSON completo e importe-o neste aplicativo.');
    if (path === '/api/portable/recover' && method === 'GET') return Response.json(await (await import('./browser-persistence.js?v=3.2.0')).recoverOldBrowser(sessionSecret));
    if (path === '/api/assistant/status') return Response.json({configured: false, browserOnly: true, model: '', models: [], callsToday: 0, dailyLimit: 0, diagnostics: {}, topics: [], storage: 'Arquivo JSON · exportação manual', keyPersistence: 'none'});
    return Response.json({error: 'Este recurso depende do programa local com servidor. Execute INICIAR.cmd para usá-lo.'}, {status: 501});
  } catch (err) { return Response.json({error: err.message}, {status: 409}); }
}
export async function authorize(target) {
  await ready;
  if (target?.contentWindow) { frameDraft = false; target.contentWindow.postMessage({type: 'vida:calendar-session', calendar: session.readCalendar(), revision: session.calendarRevision, generation: session.generation}, location.origin); }
}
window.addEventListener('message', async event => {
  const target = frame();
  if (!session || !target || event.source !== target.contentWindow || event.origin !== location.origin) return;
  const message = event.data;
  if (message?.type === 'jarvis:calendar-change') {
    try { const revision = await mutate(next => next.saveCalendar(message.calendar, message.revision, message.generation)); post({type: 'vida:calendar-accepted', requestId: message.requestId, revision}); changed(); }
    catch (error) { post({type: 'vida:calendar-error', error: error.message}); }
  }
  if (message?.type === 'jarvis:calendar-draft') frameDraft = !!message.dirty;
  if (message?.type === 'jarvis:calendar-flushed') { await writes; frameDraft = !!message.dirty; pendingFlushes.get(message.requestId)?.resolve(); pendingFlushes.delete(message.requestId); }
  if (message?.type === 'jarvis:export-all') document.dispatchEvent(new Event('vida:export-all'));
  if (message?.type === 'jarvis:import-all') document.querySelector('#portable-file')?.click();
  if (message?.type === 'jarvis:lock') document.dispatchEvent(new Event('vida:lock-request'));
});
window.addEventListener('beforeunload', event => { if (!discardPermitted && hasUnsaved()) { event.preventDefault(); event.returnValue = ''; } });
window.addEventListener('pagehide', () => { sessionSecret = ''; session = null; });
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
