export const isBrowser=typeof document!=='undefined'&&document.querySelector('meta[name="vida-runtime"]')?.content==='browser';
let runtimePromise;
function runtime(){return runtimePromise??=import('./browser-runtime.js')}
export async function api(path,options){return isBrowser?(await runtime()).request(path,options):fetch(path,options)}
export async function authorizeCalendar(frame){if(isBrowser)await(await runtime()).authorize(frame)}
