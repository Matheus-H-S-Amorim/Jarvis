import './build-pages.mjs';
import {cp,mkdir,rm,readFile,writeFile} from 'node:fs/promises';
const target = new URL('../android/app/src/main/assets/www/', import.meta.url);
await rm(target,{recursive:true,force:true}); await mkdir(target,{recursive:true});
await cp(new URL('../dist/',import.meta.url),target,{recursive:true});
console.log('O APK usa exatamente a mesma interface e os mesmos módulos do site.');

const entry = new URL('index.html', target);
const html = await readFile(entry, 'utf8');
await writeFile(entry, html.replace('Abra sua sessão e importe o JSON mais recente para continuar.', 'Entre para acessar seus dados salvos neste tablet.').replace('Seus dados ficam apenas na sessão aberta.<br>Use Exportar tudo antes de fechar ou recarregar.', 'Seus registros salvos permanecem neste tablet.<br>Use Exportar tudo para criar backups.'));
