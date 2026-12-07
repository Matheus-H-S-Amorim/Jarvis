import {readPreferences,setPreference} from './preferences.js?v=notes-themes-20261206';
import {actions} from './core.js?v=notes-themes-20261206';
let preference=readPreferences().theme;
const system=matchMedia('(prefers-color-scheme: dark)');
function apply(){const dark=preference==='dark'||(preference==='system'&&system.matches);document.documentElement.dataset.theme=dark?'dark':'light';document.querySelectorAll('[data-action="theme-toggle"]').forEach(b=>{b.setAttribute('aria-label',dark?'Ativar modo claro':'Ativar modo escuro');b.setAttribute('aria-pressed',String(dark));b.textContent=dark?'☀':'☾'})}
actions['theme-toggle']=()=>{preference=document.documentElement.dataset.theme==='dark'?'light':'dark';setPreference('theme',preference);apply()};
document.addEventListener('vida:render',()=>queueMicrotask(apply));new MutationObserver(apply).observe(document.querySelector('#app'),{childList:true});system.addEventListener('change',apply);apply();

document.addEventListener('vida:preferences-restored',()=>{preference=readPreferences().theme;apply()});

document.addEventListener('vida:preferences-changed',()=>{preference=readPreferences().theme;apply()});
