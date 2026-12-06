import {actions} from './core.js';
let preference='system';try{preference=localStorage.getItem('vida-theme')||'system'}catch{}
const system=matchMedia('(prefers-color-scheme: dark)');
function apply(){const dark=preference==='dark'||(preference==='system'&&system.matches);document.documentElement.dataset.theme=dark?'dark':'light';document.querySelectorAll('[data-action="theme-toggle"]').forEach(b=>{b.setAttribute('aria-label',dark?'Ativar modo claro':'Ativar modo escuro');b.setAttribute('aria-pressed',String(dark));b.textContent=dark?'☀':'☾'})}
actions['theme-toggle']=()=>{preference=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('vida-theme',preference)}catch{}apply()};
document.addEventListener('vida:render',()=>queueMicrotask(apply));new MutationObserver(apply).observe(document.querySelector('#app'),{childList:true});system.addEventListener('change',apply);apply();
