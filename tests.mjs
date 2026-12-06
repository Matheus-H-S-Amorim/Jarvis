import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
const nodes=new Map(),stored=new Map();let reads=0;
function node(){return{value:'',style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},getAttribute(){},replaceChildren(){},focus(){},close(){},showModal(){},getBoundingClientRect(){return{x:0,y:0,width:0,height:0}}}}
const document={querySelector(s){if(!nodes.has(s))nodes.set(s,node());return nodes.get(s)},querySelectorAll(){return[]},addEventListener(){},body:node(),documentElement:node()};
const context=vm.createContext({performance:{now:()=>1000},document,window:{addEventListener(){}},crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,structuredClone,btoa,atob,console,setTimeout(){},clearTimeout(){},requestAnimationFrame(){},localStorage:{getItem(k){reads++;return stored.get(k)??null},setItem(k,v){stored.set(k,v)},removeItem(k){stored.delete(k)}}});
vm.runInContext(readFileSync(new URL('./app.js',import.meta.url),'utf8'),context);
assert.equal(reads,0,'Do not read or migrate private data before login');
const run=code=>vm.runInContext(code,context);
assert.equal(run('firstYear'),new Date().getFullYear());
assert.equal(run("monthKeys('2026-11','2027-02').join(',')"),'2026-11,2026-12,2027-01,2027-02');
assert.equal(run("validDate('2028-02-29')"),true);
assert.equal(run("validDate('2026-02-29')"),false);
run("const fixture={version:2,notes:[{id:'n',start:'2026-01-01',end:'2026-02-01',text:'PRIVATE TEST NOTE',color:COLORS[0]}],lists:{},yearNotes:{2026:'PRIVATE YEAR NOTE'},monthBands:[],sound:true}; validData(fixture)");
run("fixture.monthBands=[0,1,2].map(i=>({id:'b'+i,startMonth:'2026-01',endMonth:'2026-03',text:'Band '+i,color:COLORS[i]})); validData(fixture)");
assert.throws(()=>run("validData({...fixture,monthBands:[...fixture.monthBands,{...fixture.monthBands[0],id:'fourth'}]})"),/três/);
assert.throws(()=>run("validData({...fixture,yearNotes:{2026:9}})"),/ano/);
assert.throws(()=>run("validData({...fixture,monthBands:[{...fixture.monthBands[0],startMonth:'2026-13'}]})"),/Contorno/);
run("const testSalt=crypto.getRandomValues(new Uint8Array(16))");
await run("deriveVault('test-only-secret',testSalt).then(k=>{globalThis.testKey=k})");
assert.equal(run('testKey.extractable'),false);
await run("encryptVault(fixture,testKey,testSalt).then(v=>{globalThis.envelope=v})");
assert.equal(run("JSON.stringify(envelope).includes('PRIVATE')"),false);
assert.equal(await run("decryptVault(envelope,testKey).then(v=>v.yearNotes['2026'])"),'PRIVATE YEAR NOTE');
assert.notEqual(await run("encryptVault(fixture,testKey,testSalt).then(v=>v.iv)"),run('envelope.iv'),'Fresh nonce per encryption');
await run("deriveVault('wrong-secret',testSalt).then(k=>{globalThis.wrongKey=k})");
await assert.rejects(()=>run('decryptVault(envelope,wrongKey)'));
await assert.rejects(()=>run("decryptVault({...envelope,iv:base64(new Uint8Array(12))},testKey)"));
stored.set('jarvis.calendar.v2',JSON.stringify({version:2,notes:[],lists:{'2026-12':[{id:'i',text:'PREVIOUS PLAN',done:false}]},sound:false}));
assert.equal(run("loadOldData().lists['2026-12'][0].text"),'PREVIOUS PLAN');
assert.ok(stored.has('jarvis.calendar.v2'),'Migration does not delete originals before encrypted write succeeds');
run('vaultKey=testKey;vaultSalt=testSalt');
assert.equal(run('persist(validData(fixture))'),true);await run('saveQueue');
assert.equal(JSON.stringify([...stored.get('jarvis.calendar.vault.v1')]).includes('PRIVATE'),false);
assert.equal(run('pendingWrites'),0);assert.equal(run('saveFailed'),false);
console.log('Passed: current year, dates, legacy migration, three-outline limit, validation, encrypted round trip, wrong-password/tamper rejection, fresh IVs, encrypted persistence.');

// Topology: selected months share one outside boundary, with no internal seams.
function loops(path){return(path.match(/M/g)||[]).length}
function area(path){return path.split('M').filter(Boolean).reduce((sum,part)=>{const points=part.replace('Z','').split('L').map(p=>p.split(' ').map(Number));return sum+Math.abs(points.reduce((a,p,i)=>{const q=points[(i+1)%points.length];return a+p[0]*q[1]-q[0]*p[1]},0)/2)},0)}
assert.equal(area(run('rectUnionPath([{x:0,y:0,w:20,h:20},{x:10,y:0,w:20,h:20}])')),600);
assert.equal(run('rectUnionPath([{x:0,y:0,w:20,h:20},{x:10,y:0,w:20,h:20}])').match(/L/g).length,3,'No seam between neighboring rectangles');
run("function gridCells(start,end,columns=3,year='2026',dx=0,dy=0){return Array.from({length:end-start+1},(_,j)=>{const i=start+j;return{key:year+'-'+String(i+1).padStart(2,'0'),year,x:dx+i%columns*120,y:dy+40+Math.floor(i/columns)*100,w:100,h:80,card:{x:dx-15,y:dy,w:columns*120+10,h:450}}})}");
for(const [label,code] of [
 ['same row',"gridCells(0,2)"],
 ['wrapped diagonal pair',"gridCells(2,3)"],
 ['partial rows',"gridCells(1,4)"],
 ['full year',"gridCells(0,11)"],
 ['four-column layout',"gridCells(2,7,4)"],
 ['year cards side by side',"[...gridCells(10,11),...gridCells(0,1,3,'2027',420,0)]"],
 ['year cards on next row',"[...gridCells(10,11,3,'2026',420,0),...gridCells(0,1,3,'2027',0,500)]"]
])for(let slot=0;slot<3;slot++){
 const path=run(`rectUnionPath(bandRectangles(${code},${slot}))`);
 assert.equal(loops(path),1,`${label}, outline ${slot}: exactly one connected boundary`);
 assert.ok(area(path)>0,`${label}: nonempty area`);
}
run("const overlapping=[{id:'a',startMonth:'2026-01',endMonth:'2026-03'},{id:'b',startMonth:'2026-02',endMonth:'2026-05'},{id:'c',startMonth:'2026-03',endMonth:'2026-04'},{id:'d',startMonth:'2026-06',endMonth:'2026-07'}];const slots=outlineSlots(overlapping)");
assert.equal(run("new Set(['a','b','c'].map(id=>slots.get(id))).size"),3,'Separate lanes for overlapping periods');
assert.equal(run("slots.get('d')"),0,'Reuse lanes after a period ends');

// Audio respects mute, throttles typing and plays confirmation tones.
let oscillators=0,clock=1000;
const parameter={setValueAtTime(){},exponentialRampToValueAtTime(){}};
class AudioContextMock{state='running';currentTime=1;destination={};createOscillator(){oscillators++;return{frequency:parameter,connect(){},start(){},stop(){}}}createGain(){return{gain:parameter,connect(){}}}}
context.window.AudioContext=AudioContextMock;context.performance={now:()=>clock};
run("data.sound=false;sound('save');sound('type');sound('select')");assert.equal(oscillators,0,'Mute silences every event');
run("data.sound=true;sound('type');sound('type')");assert.equal(oscillators,1,'Typing burst is throttled');
clock+=100;run("sound('type')");assert.equal(oscillators,2);
run("sound('save')");assert.equal(oscillators,4,'Save plays a gentle two-tone confirmation');
console.log('Passed: continuous month boundaries across rows/years, three overlap lanes, mute and typing throttling.');
