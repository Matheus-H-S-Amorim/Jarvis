import {api} from './platform.js?v=3.3.1';
import {actions, e, initialize, isSaving, toast, confirmAction} from './core.js?v=3.3.1';
import {MAX_FILE_BYTES} from './portable-data.js?v=3.3.1';
import {flushCalendar, hasUnsaved} from './browser-runtime.js?v=3.3.1';
import {nativeExport} from './android-files.js?v=3.3.1';

async function response(path, options) {
  const result = await api(path, options), value = await result.json();
  if (!result.ok) throw Error(value.error || 'Não foi possível concluir.');
  return value;
}
const post = (path, body) => response(path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
let exporting = false, importing = false;
export async function exportEverything() {
  if (exporting || importing || isSaving()) return toast('Aguarde a operação anterior terminar.');
  exporting = true;
  try {
    const snapshot = await response('/api/portable/snapshot');
    const text = JSON.stringify(snapshot.payload, null, 2), blob = new Blob([text], {type: 'application/json'});
    if (blob.size > MAX_FILE_BYTES) throw Error('O arquivo excede 32 MB. Reduza imagens dos treinos antes de exportar.');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `vida-local-completo-${stamp}.json`, native = nativeExport(filename, text);
    if (native) await native;
    else {
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = filename; document.body.append(link);
      try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
    }
    await post('/api/portable/exported', {changes: snapshot.changes, filename});
    toast(native ? 'JSON completo salvo no local escolhido.' : 'JSON gerado. Para levar também os anexos, use Backup completo (.zip).');
  } catch (error) { toast(error.message, true); }
  finally { exporting = false; }
}

async function applyImport(parsed, filename) {
  if (importing || exporting || isSaving()) { toast('Aguarde a operação anterior terminar.'); return false; }
  importing = true;
  try {
    await post('/api/portable/import', {parsed, filename});
    await initialize(); document.dispatchEvent(new Event('vida:render'));
    toast(parsed.kind === 'complete' ? 'Arquivo completo importado. Pode continuar de onde parou.' : 'Dados importados. Exporte tudo para reuni-los em um único JSON.');
    return true;
  } catch (error) { toast(error.message, true); return false; }
  finally { importing = false; }
}
function confirmImport(parsed, filename) {
  const section = parsed.kind === 'complete' ? 'todos os dados do Vida Local, do calendário e as preferências' : parsed.kind === 'life' ? 'os registros do Vida Local; o calendário atual será mantido' : parsed.kind === 'calendar' ? 'os dados do calendário; os outros registros serão mantidos' : 'as partes encontradas da versão anterior';
  confirmAction('Importar este arquivo?', `${filename} substituirá ${section} nesta sessão. ${hasUnsaved() ? 'Há alterações ainda não exportadas: cancele e exporte primeiro se quiser preservá-las. ' : ''}O arquivo original não será alterado.`, () => applyImport(parsed, filename));
}

document.addEventListener('change', async event => {
  if (event.target.id !== 'portable-file' || !event.target.files?.[0]) return;
  const file = event.target.files[0]; event.target.value = '';
  try {
    if (file.size > MAX_FILE_BYTES) throw Error('O arquivo excede 32 MB.');
    const payload = JSON.parse(await file.text());
    const parsed = await post('/api/portable/preview', {payload});
    await flushCalendar(); confirmImport(parsed, file.name);
  } catch (error) { toast('Não foi possível importar: ' + error.message, true); }
});
actions.export = exportEverything;
actions['import-all'] = () => { if (isSaving()) return toast('Aguarde o registro terminar.'); document.querySelector('#portable-file').click(); };
actions['recover-old'] = async () => {
  try { const parsed = await response('/api/portable/recover'); confirmImport(parsed, 'Dados antigos deste navegador'); }
  catch (error) { toast(error.message, true); }
};
document.addEventListener('vida:export-all', exportEverything);

export function updateFileStatus(status) {
  if (!status) return;
  for (const element of document.querySelectorAll('[data-file-status]')) {
    element.textContent = status.localError?'Falha no salvamento · faça um backup':status.localPending?'Salvando…':'Salvo neste dispositivo · faça backups regularmente';
    element.dataset.dirty = String(status.dirty);
  }
  for (const element of document.querySelectorAll('[data-file-name]')) element.textContent = status.filename || 'Nenhum arquivo importado';
}
document.addEventListener('vida:file-status', event => updateFileStatus(event.detail));
document.addEventListener('vida:render', () => response('/api/portable/status').then(updateFileStatus).catch(() => {}));
export function fileToolbar() {
  return `<section class="manual-filebar" aria-label="Seu arquivo de dados"><div><strong>Seu arquivo, com você</strong><span data-file-status role="status">Na sessão aberta</span><small data-file-name></small></div><div class="manual-file-actions"><button class="btn primary" data-action="export">Exportar tudo (.json)</button><button class="btn" data-action="import-all">Importar JSON</button><button class="btn" data-action="backup-zip">Backup completo (.zip)</button><button class="btn" data-action="backup-import">Restaurar ZIP</button></div></section>`;
}
export function manualSettings() {
  return `<section class="panel"><div class="panel-head"><h2>Seu arquivo JSON</h2></div><div class="panel-body"><p>O mesmo arquivo guarda todos os registros do Vida Local, o calendário completo e suas preferências.</p><ol><li>${window.VidaLocalFiles ? "Importe seu JSON na primeira utilização ou quando quiser atualizar os dados." : "Os dados salvos são reabertos automaticamente neste navegador."}</li><li>Faça suas alterações e salve os formulários.</li><li>Toque em <b>Exportar tudo</b> e guarde o novo arquivo.</li><li>Transfira esse arquivo para o outro aparelho e importe-o lá.</li></ol><div class="button-group"><button class="btn primary" data-action="export">Exportar tudo (.json)</button><button class="btn" data-action="import-all">Importar JSON</button><button class="btn" data-action="backup-zip">Backup completo (.zip)</button><button class="btn" data-action="backup-import">Restaurar ZIP</button></div><p class="footnote">${window.VidaLocalFiles ? "Os registros salvos permanecem no tablet ao fechar o aplicativo." : "Os registros salvos permanecem neste navegador ao fechar ou reiniciar. Limpar os dados do site ou usar modo privado pode removê-los."} O site gera um novo download; ele não altera automaticamente seu JSON original. O arquivo contém seus dados em texto legível: guarde-o em local privado.</p></div></section><section class="panel"><div class="panel-head"><h2>Dados da versão anterior</h2></div><div class="panel-body"><p>Se você usava a versão que guardava dados neste navegador, recupere-os uma vez e exporte o JSON completo. Nada será gravado ou apagado no armazenamento antigo.</p><button class="btn" data-action="recover-old">Recuperar dados antigos deste navegador</button><p class="footnote">Backups antigos do Vida Local e do calendário também podem ser importados. O tipo de arquivo é conferido antes de substituir a sessão.</p></div></section>`;
}
