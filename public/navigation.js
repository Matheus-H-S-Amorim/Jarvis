import {readPreferences,setPreference} from './preferences.js?v=notes-themes-20261206';
export const defaultModuleOrder=['overview','calendar','assistant','routine','diet','workout','finance','house','reading','english','health'];
export function normalizeModuleOrder(saved,keys=defaultModuleOrder){const valid=Array.isArray(saved)?saved.filter((k,i)=>keys.includes(k)&&saved.indexOf(k)===i):[];return [...valid,...keys.filter(k=>!valid.includes(k))]}
let order=readPreferences().moduleOrder;
export function orderedModules(modules){return normalizeModuleOrder(order,[...defaultModuleOrder,...Object.keys(modules).filter(k=>k!=='settings'&&!defaultModuleOrder.includes(k))]).map(k=>[k,modules[k]]).filter(([,v])=>v)}
let dragging='',suppressUntil=0;
document.addEventListener('dragstart',ev=>{const tab=ev.target.closest('.module-nav button');if(!tab)return;dragging=tab.dataset.module;ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',dragging);tab.classList.add('nav-dragging')});
document.addEventListener('dragover',ev=>{const tab=ev.target.closest('.module-nav button');if(tab&&dragging){ev.preventDefault();ev.dataTransfer.dropEffect='move'}});
document.addEventListener('drop',ev=>{const tab=ev.target.closest('.module-nav button');if(!tab||!dragging)return;ev.preventDefault();const keys=[...tab.parentElement.children].map(el=>el.dataset.module);const from=keys.indexOf(dragging),to=keys.indexOf(tab.dataset.module);if(from<0||to<0)return;keys.splice(from,1);keys.splice(to,0,dragging);order=keys;setPreference('moduleOrder',order);suppressUntil=Date.now()+300;dragging='';document.dispatchEvent(new Event('vida:render'))});
document.addEventListener('dragend',()=>{dragging='';document.querySelector('.nav-dragging')?.classList.remove('nav-dragging')});
document.addEventListener('click',ev=>{if(Date.now()<suppressUntil&&ev.target.closest('.module-nav')){ev.stopImmediatePropagation();ev.preventDefault()}},true);
// An accessible alternative uses the same tabs without adding controls.
document.addEventListener('keydown',ev=>{const tab=ev.target.closest('.module-nav button');if(!tab||!ev.altKey||!['ArrowLeft','ArrowRight'].includes(ev.key))return;ev.preventDefault();const keys=[...tab.parentElement.children].map(el=>el.dataset.module),i=keys.indexOf(tab.dataset.module),j=i+(ev.key==='ArrowLeft'?-1:1);if(j<0||j>=keys.length)return;[keys[i],keys[j]]=[keys[j],keys[i]];order=keys;setPreference('moduleOrder',order);document.dispatchEvent(new Event('vida:render'));document.querySelector(`.module-nav [data-module="${tab.dataset.module}"]`)?.focus()});

document.addEventListener('vida:preferences-restored',()=>{order=readPreferences().moduleOrder});
