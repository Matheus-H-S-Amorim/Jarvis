export const isBrowser=typeof document!=='undefined'&&document.querySelector('meta[name="vida-runtime"]')?.content==='browser';
let runtimePromise;
function runtime(){return runtimePromise??=import('./browser-runtime.js?v=notes-themes-20261206')}
export async function api(path,options){return isBrowser||path==='/api/state'||path.startsWith('/api/portable/')?(await runtime()).request(path,options):fetch(path,options)}
export async function authorizeCalendar(frame){await(await runtime()).authorize(frame)}
