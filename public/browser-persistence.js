// Compatibility reader only. Normal use never opens browser storage.
import {validateState} from '../lib/state.mjs?v=notes-themes-20261206';
import {emptyCalendar, validateCalendar, defaultPreferences, validatePreferences} from './portable-data.js?v=notes-themes-20261206';
const encoder = new TextEncoder(), decoder = new TextDecoder();
export function from64(text) {
  if (typeof text !== 'string' || text.length > 48000000) throw Error('Arquivo antigo inválido.');
  return Uint8Array.from(atob(text), character => character.charCodeAt(0));
}
export async function derive(secret, salt) {
  if (salt.length !== 16) throw Error('Cofre antigo inválido.');
  const material = await crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000}, material, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
}
export async function decodeOldFile(envelope, secret) {
  const calendar = envelope?.format === 'jarvis-encrypted-v1';
  if (!calendar && envelope?.format !== 'vida-local-encrypted-v1') throw Error('Formato de cofre antigo desconhecido.');
  const key = await derive(secret, from64(envelope.salt)), iv = from64(envelope.iv);
  if (iv.length !== 12) throw Error('Cofre antigo inválido.');
  let value;
  try {
    const bytes = await crypto.subtle.decrypt({name: 'AES-GCM', iv, additionalData: encoder.encode(calendar ? 'Jarvis private calendar v1' : 'Vida Local browser vault v1')}, key, from64(envelope.ciphertext));
    value = JSON.parse(decoder.decode(bytes));
  } catch { throw Error('Senha incorreta para o arquivo antigo ou arquivo danificado. Nada foi substituído.'); }
  return calendar ? validateCalendar(value) : validateState(value);
}
async function readOldLife(indexedDB) {
  if (!indexedDB) return null;
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('vida-local-private-v1'); let absent = false;
    request.onupgradeneeded = () => { absent = true; request.transaction.abort(); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => absent ? resolve(null) : reject(request.error);
    request.onblocked = () => reject(Error('Feche outras abas da versão antiga e tente novamente.'));
  });
  if (!db) return null;
  try {
    if (!db.objectStoreNames.contains('records')) throw Error('O armazenamento antigo está incompleto.');
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('records', 'readonly'), request = tx.objectStore('records').get('current');
      request.onsuccess = () => resolve(request.result ?? null); request.onerror = () => reject(request.error);
    });
  } finally { db.close(); }
}
export function convertLegacyCalendar(old) {
  const calendar = emptyCalendar();
  if (!old || !Array.isArray(old.items)) throw Error('Calendário antigo incompatível.');
  for (const [index, item] of old.items.entries()) {
    const id = typeof item.id === 'string' ? item.id : `legacy-${index}`, text = [item.title, item.notes].filter(Boolean).join('\n');
    if (item.scope === 'month') (calendar.lists[item.start.slice(0, 7)] ??= []).push({id, text, done: !!item.done});
    else calendar.notes.push({id, start: item.start, end: item.end, text, color: /^#[a-f0-9]{6}$/i.test(item.color) ? item.color : '#dcd8fb'});
  }
  return validateCalendar(calendar);
}
export async function recoverOldBrowser(secret, sources = {storage: globalThis.localStorage, indexedDB: globalThis.indexedDB}) {
  const saved = await readOldLife(sources.indexedDB), raw = sources.storage?.getItem('jarvis.calendar.vault.v1');
  const result = {kind: 'recovery'};
  if (saved) result.life = await decodeOldFile(saved, secret);
  if (raw) result.calendar = await decodeOldFile(JSON.parse(raw), secret);
  else {
    const calendar = sources.storage?.getItem('jarvis.calendar.v2'), oldest = sources.storage?.getItem('vida-em-dia.v1');
    if (calendar) result.calendar = validateCalendar(JSON.parse(calendar));
    else if (oldest) result.calendar = convertLegacyCalendar(JSON.parse(oldest));
  }
  if (!result.life && !result.calendar) throw Error('Nenhum registro da versão anterior foi encontrado neste navegador. Importe um JSON se seus dados estiverem em outro aparelho.');
  const preferences = defaultPreferences();
  try {
    preferences.theme = sources.storage?.getItem('vida-theme') || 'system';
    preferences.moduleOrder = JSON.parse(sources.storage?.getItem('vida-module-order') || '[]');
    preferences.assistantMotion = sources.storage?.getItem('vida-orb-motion') || 'full';
    result.preferences = validatePreferences(preferences);
  } catch { /* Bad visual preferences cannot prevent record recovery. */ }
  return result;
}
