import './build-pages.mjs';
import {cp,mkdir,rm} from 'node:fs/promises';
const target = new URL('../android/app/src/main/assets/www/', import.meta.url);
await rm(target,{recursive:true,force:true}); await mkdir(target,{recursive:true});
await cp(new URL('../dist/',import.meta.url),target,{recursive:true});
console.log('O APK usa exatamente a mesma interface e os mesmos módulos do site.');
