
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DAYS=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const COLORS=['#dcd8fb','#cde9e0','#f9ddc5','#f5d4e2','#d0e5f8','#f2eabf'];
const pad=n=>String(n).padStart(2,'0'), key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const from=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)}, add=(s,n)=>{const d=from(s);d.setDate(d.getDate()+n);return key(d)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<svg aria-hidden="true"><use href="#${n}"/></svg>`, uid=()=>crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
const today=key(new Date()), initial=from(today);let year=initial.getFullYear(),month=initial.getMonth(),level='years',firstYear=year,yearCount=6;
let data={version:2,notes:[],lists:{},sound:true,yearNotes:{},monthBands:[],hideDays:false}, color=COLORS[0],editColor=color,editing=null,listKey='',drag=null,toastTimer,audio,lastSound=0,transition=0,editorStale=false;
function validDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&s>='1900-01-01'&&s<='2100-12-31'&&key(from(s))===s}
function validData(d){if(!d||d.version!==2||!Array.isArray(d.notes)||d.notes.length>20000||!d.lists||typeof d.lists!=='object'||Array.isArray(d.lists))throw Error('Arquivo de anotações inválido.');const ids=new Set;for(const n of d.notes){if(!n||typeof n.id!=='string'||ids.has(n.id)||!validDate(n.start)||!validDate(n.end)||n.start>n.end||typeof n.text!=='string'||n.text.length>4400||!/^#[a-f0-9]{6}$/i.test(n.color))throw Error('Anotação inválida.');ids.add(n.id)}for(const [k,items]of Object.entries(d.lists)){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(k)||!Array.isArray(items)||items.length>5000||items.some(i=>!i||typeof i.id!=='string'||typeof i.text!=='string'||i.text.length>4400||typeof i.done!=='boolean'))throw Error('Lista inválida.')}d.yearNotes??={};d.monthBands??=[];d.hideDays=!!d.hideDays;
if(!d.yearNotes||typeof d.yearNotes!=='object'||Array.isArray(d.yearNotes)||Object.entries(d.yearNotes).some(([y,t])=>!/^\d{4}$/.test(y)||+y<1900||+y>2100||typeof t!=='string'||t.length>4000))throw Error('Observação de ano inválida.');
if(!Array.isArray(d.monthBands)||d.monthBands.length>5000)throw Error('Contornos inválidos.');
const bandIds=new Set,counts={};for(const b of d.monthBands){if(!b||typeof b.id!=='string'||bandIds.has(b.id)||!validMonth(b.startMonth)||!validMonth(b.endMonth)||b.startMonth>b.endMonth||typeof b.text!=='string'||b.text.length>4000||!/^#[a-f0-9]{6}$/i.test(b.color))throw Error('Contorno inválido.');bandIds.add(b.id);for(const m of monthKeys(b.startMonth,b.endMonth)){counts[m]=(counts[m]||0)+1;if(counts[m]>3)throw Error('Um mês não pode ter mais de três contornos.')}}return d}
let loadFailed=false;
function notify(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3400)}
function persist(next){
 if(loadFailed||!calendarActive||saveFailed){notify('O calendário precisa ser reaberto antes de continuar.');return false}
 try{validData(next)}catch(e){notify(e.message);return false}
 const feedback=next.notes!==data.notes||next.lists!==data.lists||next.yearNotes!==data.yearNotes||next.monthBands!==data.monthBands;
 data=next;const revision=calendarRevision++;pendingWrites++;
 $('#save-status').textContent='na sessão';
 window.parent.postMessage({type:'jarvis:calendar-change',calendar:structuredClone(next),revision,generation:calendarGeneration,requestId:++calendarRequest},location.origin);
 if(feedback)sound('save');return true
}

function at(date){return data.notes.filter(n=>n.start<=date&&n.end>=date)}
function pretty(s,long=false){return from(s).toLocaleDateString('pt-BR',{day:'numeric',month:long?'long':'short',...(long?{year:'numeric'}:{})})}
function dateSpan(s,e){return s===e?pretty(s,true):`${pretty(s)} — ${pretty(e,true)}`}
function swatches(target,current,attr){$(target).innerHTML=COLORS.map((c,i)=>`<button type="button" class="swatch" style="--c:${c}" ${attr}="${c}" aria-label="${['Lilás','Verde','Pêssego','Rosa','Azul','Amarelo'][i]}" aria-pressed="${c===current}"></button>`).join('')}
function sound(kind='select'){
  if(!data.sound||!calendarActive)return;
  const now=performance.now();if(kind==='type'&&now-(sound.lastType||0)<85)return;if(kind==='select'&&now-lastSound<45)return;
  if(kind==='type')sound.lastType=now;if(kind==='select')lastSound=now;
  try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
    const tone=(frequency,end,duration,gain,delay=0)=>{const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration+.015)};
    if(kind==='save'){tone(630,680,.09,.025);tone(840,900,.12,.02,.075)}
    else if(kind==='type')tone(260,180,.035,.012);
    else if(kind==='open')tone(340,510,.075,.018);
    else if(kind==='tap')tone(520,370,.045,.015);
    else tone(410,125,.12,.035);
  }catch{}
}

function soundButton(){$('#sound-button').innerHTML=icon(data.sound?'sound':'mute');$('#sound-button').setAttribute('aria-label',data.sound?'Desativar sons':'Ativar sons');$('#sound-button').setAttribute('aria-pressed',!!data.sound)}
function listButton(y,m){const k=`${y}-${pad(m+1)}`,has=data.lists[k]?.length;return `<button class="list-button${has?' has-list':''}" data-list="${k}" aria-label="Lista de ${MONTHS[m]} de ${y}" title="Lista de ${MONTHS[m]}">${icon('list')}</button>`}
function day(s,large=false,outside=false){if(!validDate(s))return'<span></span>';const d=from(s),notes=at(s),last=notes.at(-1),dow=(d.getDay()+6)%7;return `<button class="day${dow>4?' weekend':''}${s===today?' today':''}${last?' marked':''}${notes.some(n=>n.text)?' noted':''}${outside?' outside':''}" data-date="${s}" aria-label="${esc(pretty(s,true))}${notes.length?', com anotação':''}"${s===today?' aria-current="date"':''}${last?` style="--mark:${last.color}"`:''}><span class="num">${d.getDate()}${large?`<span class="day-name">${DAYS[dow]}</span>`:''}</span>${large&&notes.length?`<span class="week-note-peek" aria-hidden="true">${notes.slice(0,4).map(()=>'<i></i>').join('')}</span>`:''}</button>`}
function monthBlock(y,m){const first=new Date(y,m,1,12),offset=(first.getDay()+6)%7,total=new Date(y,m+1,0,12).getDate(),mk=`${y}-${pad(m+1)}`,bands=bandsAt(mk),weekCount=Math.ceil((offset+total)/7),begin=add(mk+'-01',-offset);return `<section class="month${bands.length?' outlined':''}" data-month="${m}" data-month-key="${mk}"><div class="month-top"><button class="month-title" data-open-month="${mk}" aria-label="Ver semanas de ${MONTHS[m]} de ${y}">${MONTHS[m]}</button><div class="month-buttons"><button class="list-button band-button${bands.length?' has-list':''}" data-band-month="${mk}" aria-label="Contornos de ${MONTHS[m]} de ${y}" title="Contornos do mês">▢</button>${listButton(y,m)}</div></div><div class="grid">${DAYS.map(d=>`<span class="weekday" aria-hidden="true">${d[0]}</span>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({length:total},(_,i)=>day(`${mk}-${pad(i+1)}`)).join('')}${'<span></span>'.repeat(42-offset-total)}</div><div class="weeks-summary"><span>${weekCount} semanas</span><div>${Array.from({length:weekCount},(_,w)=>{const s=add(begin,w*7),e=add(s,6);return `<button data-week-start="${s}" data-week-end="${e}" aria-label="Anotar na semana ${w+1} de ${MONTHS[m]} de ${y}" title="Semana ${w+1}">${w+1}</button>`}).join('')}</div></div></section>`}

function render(){hideTip();$('#view').value=level;$('#more-years').hidden=level!=='years';$('#heading-list').innerHTML=level==='months'?yearButton(year):'';$('#hide-days').hidden=level!=='years';$('#hide-days').textContent=data.hideDays?'Mostrar dias':'Ocultar dias';$('#hide-days').setAttribute('aria-pressed',String(data.hideDays));$('#month-mode').hidden=level==='weeks';$('#month-mode').setAttribute('aria-pressed',String(monthMode));$('#hint').innerHTML=monthMode?'Arraste pelos meses para contorná-los.<br>Até três contornos em cada mês.':'Arraste pelos dias para colorir.<br>Clique em um dia para anotar.';$('#breadcrumbs').innerHTML=level==='years'?'Seu calendário':`<button data-level="years">Anos</button>${icon('chevron')}<button data-open-year="${year}">${year}</button>${level==='weeks'?`${icon('chevron')}<span>${MONTHS[month]}</span>`:''}`;
if(level==='years'){$('#title').textContent=`${firstYear} — ${Math.min(2100,firstYear+yearCount-1)}`;$('#calendar').className='calendar years'+(data.hideDays?' hide-days':'')+(monthMode?' selecting-months':'');$('#calendar').innerHTML=Array.from({length:yearCount},(_,i)=>firstYear+i).filter(y=>y>=1900&&y<=2100).map(y=>`<article class="year-card" data-year-card="${y}"><div class="year-top"><button class="year-title" data-open-year="${y}" data-year-tip="${y}">${y}${y===initial.getFullYear()?'<small>este ano</small>':''}</button><div class="year-actions"><span class="zoom-label">aproximar</span>${yearButton(y)}</div></div><div class="mini-months">${MONTHS.map((_,m)=>monthBlock(y,m)).join('')}</div></article>`).join('')}
else if(level==='months'){$('#title').textContent=year;$('#calendar').className='calendar months'+(monthMode?' selecting-months':'');$('#calendar').innerHTML=MONTHS.map((_,m)=>monthBlock(year,m)).join('')}
else{$('#title').textContent=`${MONTHS[month]} ${year}`;$('#heading-list').innerHTML=listButton(year,month);$('#calendar').className='calendar weeks';const start=`${year}-${pad(month+1)}-01`,offset=(from(start).getDay()+6)%7,begin=add(start,-offset),total=new Date(year,month+1,0,12).getDate(),count=Math.ceil((offset+total)/7);$('#calendar').innerHTML=Array.from({length:count},(_,w)=>{const s=add(begin,w*7),e=add(s,6);return `<section class="week-card"><div class="week-head"><span>${pretty(s)} — ${pretty(e)}</span><button data-week-start="${s}" data-week-end="${e}">Anotar na semana</button></div><div class="week-grid">${Array.from({length:7},(_,i)=>{const d=add(s,i);return day(d,true,from(d).getMonth()!==month)}).join('')}</div></section>`}).join('')}
$('#prev').disabled=level==='years'?firstYear<=1900:year<=1900&&(level==='months'||month===0);$('#next').disabled=level==='years'?firstYear+yearCount>2100:year>=2100&&(level==='months'||month===11);$('#earlier').disabled=firstYear<=1900;$('#later').disabled=firstYear+yearCount>2100;scheduleOutlines();}
function navigate(next,y=year,m=month,source){if(next==='weeks')monthMode=false;const token=++transition,old=level;year=y;month=m;level=next;const c=$('#calendar');if(source){const r=source.getBoundingClientRect(),cr=c.getBoundingClientRect();c.style.setProperty('--origin',`${r.x+r.width/2-cr.x}px ${r.y+r.height/2-cr.y}px`)}const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced||!c.animate){render();return}const depth={years:0,months:1,weeks:2},closer=depth[next]>=depth[old];c.getAnimations().forEach(a=>a.cancel());const a=c.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:`scale(${closer?1.035:.965})`}],{duration:135,easing:'ease-in',fill:'forwards'});a.finished.then(()=>{if(token!==transition)return;a.cancel();render();window.scrollTo({top:0,behavior:'instant'});c.animate([{opacity:0,transform:`scale(${closer?.965:1.035})`},{opacity:1,transform:'scale(1)'}],{duration:300,easing:'cubic-bezier(.2,.7,.2,1)'})}).catch(()=>{})}
function hideTip(){$('#tooltip').hidden=true;$$('[aria-describedby="tooltip"]').forEach(e=>e.removeAttribute('aria-describedby'))}
function showTip(el,x,y){if(drag||$('dialog[open]')||!calendarActive)return;let title='',texts=[];if(el.dataset.bandId){const band=data.monthBands.find(b=>b.id===el.dataset.bandId);if(!band){hideTip();return}title=monthName(band.startMonth)+' — '+monthName(band.endMonth);texts=[band.text||'Período contornado']}else if(el.dataset.date){title=pretty(el.dataset.date,true);texts=at(el.dataset.date).map(n=>n.text).filter(Boolean)}else if(el.dataset.yearTip||el.dataset.yearNote){const y=el.dataset.yearTip||el.dataset.yearNote;title=y;texts=[data.yearNotes[y]].filter(Boolean)}else if(el.dataset.monthKey){title=monthName(el.dataset.monthKey);texts=bandsAt(el.dataset.monthKey).map(b=>b.text||'Período contornado')}if(!texts.length){hideTip();return}const tip=$('#tooltip');tip.innerHTML=`<small>${esc(title)}</small>${texts.map(t=>`<div class="tip-item">${esc(t)}</div>`).join('')}`;tip.hidden=false;el.setAttribute('aria-describedby','tooltip');const r=tip.getBoundingClientRect();tip.style.left=`${Math.max(10,Math.min(x+14,innerWidth-r.width-10))}px`;tip.style.top=`${Math.max(10,Math.min(y+18,innerHeight-r.height-10))}px`}

function updateSelection(){if(!drag)return;if(drag.kind==='month'){const[s,e]=[drag.start,drag.end].sort();$$('[data-month-key]').forEach(el=>{const active=el.dataset.monthKey>=s&&el.dataset.monthKey<=e;if(active&&!el.classList.contains('pending-month')){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}el.classList.toggle('pending-month',active)});scheduleOutlines();return;}const [s,e]=[drag.start,drag.end].sort();$$('.day').forEach(el=>{const active=el.dataset.date>=s&&el.dataset.date<=e;if(active&&!el.classList.contains('pending')){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}el.classList.toggle('pending',active)})}
function clearSelection(){$$('.pending,.pending-month,.pop').forEach(el=>el.classList.remove('pending','pop'));document.body.classList.remove('painting');drag=null;scheduleOutlines()}
function countDays(){const s=$('#start').value,e=$('#end').value;$('#end').setCustomValidity(s&&e&&e<s?'A data final deve ser igual ou posterior à inicial.':'');$('#range-count').textContent=validDate(s)&&validDate(e)&&s<=e?`${Math.round((from(e)-from(s))/86400000)+1} dia(s) selecionado(s)`:''}
function openEditor(s,e=s,id=null){hideTip();editing=id;editorStale=false;const item=id?data.notes.find(n=>n.id===id):null;if(item){s=item.start;e=item.end}editColor=item?.color||color;$('#note-form').reset();$('#note').value=item?.text||'';$('#start').value=s;$('#end').value=e;$('#editor-title').textContent=s===e?pretty(s,true):'Um período, uma intenção';$('#editor-eyebrow').textContent=s===e?'ANOTAÇÃO DO DIA':'ANOTAÇÃO DO PERÍODO';$('#delete').hidden=!item;$('#cancel').hidden=!!item;$('#editor-error').hidden=true;$('#related').innerHTML=data.notes.filter(n=>n.id!==id&&n.start<=e&&n.end>=s).map(n=>`<button type="button" data-edit="${esc(n.id)}" style="--c:${n.color}"><small>${esc(dateSpan(n.start,n.end))} · editar</small>${esc(n.text||'Período colorido')}</button>`).join('');swatches('#editor-colors',editColor,'data-edit-color');countDays();$('#editor').showModal();sound('open');setTimeout(()=>$('#note').focus(),30)}
function openDay(s){const own=data.notes.find(n=>n.start===s&&n.end===s);openEditor(s,s,own?.id||null)}
function monthList(k){hideTip();listKey=k;const [y,m]=k.split('-').map(Number);$('#month-editor-title').textContent=`${MONTHS[m-1]} ${y}`;$('#list-input').value='';renderList();$('#month-editor').showModal();sound('open')}
function renderList(){const items=data.lists[listKey]||[];$('#list-entries').innerHTML=items.length?items.map(i=>`<label class="entry${i.done?' done':''}"><input type="checkbox" data-check="${esc(i.id)}" ${i.done?'checked':''} aria-label="Concluir ${esc(i.text)}"><span>${esc(i.text)}</span><button type="button" data-remove="${esc(i.id)}" aria-label="Remover ${esc(i.text)}">×</button></label>`).join(''):'<p class="empty-list">O mês começa com espaço.<br>Adicione seus planos aqui.</p>';const start=`${listKey}-01`,d=from(start),end=key(new Date(d.getFullYear(),d.getMonth()+1,0,12));$('#month-related').innerHTML=data.notes.filter(n=>n.start<=end&&n.end>=start&&n.legacyScope==='month').map(n=>`<button data-edit="${esc(n.id)}" style="--c:${n.color}">${esc(n.text)}</button>`).join('')}
function updateList(items){const next={...data,lists:{...data.lists,[listKey]:items}};if(persist(next)){renderList();refreshListIcons();$('#month-status').textContent='Salvo automaticamente'}else $('#month-status').textContent='Não foi possível salvar'}
function refreshListIcons(){$$('[data-list]').forEach(el=>el.classList.toggle('has-list',!!data.lists[el.dataset.list]?.length))}
$('#calendar').addEventListener('pointerdown',e=>{const el=e.target.closest(monthMode?'[data-month-key]':'[data-date]');if(!el||e.button!==0)return;hideTip();const value=monthMode?el.dataset.monthKey:el.dataset.date;drag={kind:monthMode?'month':'day',start:value,end:value,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,pointer:e.pointerId,touch:e.pointerType==='touch'};if(!drag.touch){e.preventDefault();document.body.classList.add('painting');updateSelection();sound()}});
window.addEventListener('pointermove',e=>{if(!drag){const el=e.target.closest?.('[data-band-id],[data-date],[data-year-tip],[data-year-note],[data-month-key]');if(el)showTip(el,e.clientX,e.clientY);else hideTip();return}if(e.pointerId!==drag.pointer)return;drag.lastX=e.clientX;drag.lastY=e.clientY;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;if(drag.touch&&drag.moved&&Math.abs(e.clientY-drag.y)>Math.abs(e.clientX-drag.x)*1.5){clearSelection();return}if(drag.touch&&drag.moved)document.body.classList.add('painting');const el=document.elementFromPoint(e.clientX,e.clientY)?.closest(drag.kind==='month'?'[data-month-key]':'[data-date]');const value=el&&(drag.kind==='month'?el.dataset.monthKey:el.dataset.date);if(value&&value!==drag.end){drag.end=value;drag.moved=true;sound();updateSelection()}else if(drag.moved)updateSelection()});
window.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pointer)return;const{start,end,moved,kind}=drag;clearSelection();const[s,t]=[start,end].sort();if(kind==='month'){suppressMonthClick=true;setTimeout(()=>suppressMonthClick=false,0);openBand(s,t)}else if(moved)openEditor(s,t);else openDay(s)});
window.addEventListener('pointercancel',clearSelection);window.addEventListener('blur',clearSelection);
function autoScroll(){if(drag&&!drag.touch&&drag.moved){const amount=drag.lastY>innerHeight-55?14:drag.lastY<105?-14:0;if(amount){window.scrollBy(0,amount);const el=document.elementFromPoint(drag.lastX,drag.lastY)?.closest(drag.kind==='month'?'[data-month-key]':'[data-date]');const value=el&&(drag.kind==='month'?el.dataset.monthKey:el.dataset.date);if(value&&value!==drag.end){drag.end=value;updateSelection();sound()}}}requestAnimationFrame(autoScroll)}requestAnimationFrame(autoScroll);
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;if(suppressMonthClick&&el.closest('[data-month-key]'))return;if(el.dataset.yearNote){openYear(el.dataset.yearNote);return}if(el.dataset.bandMonth){openBand(el.dataset.bandMonth);return}if(el.dataset.editBand){openBand(null,null,el.dataset.editBand);return}if(el.dataset.bandColor){bandColor=el.dataset.bandColor;swatches('#band-colors',bandColor,'data-band-color');return}if(el.dataset.openYear){navigate('months',Number(el.dataset.openYear),month,el);return}if(el.dataset.openMonth){const[y,m]=el.dataset.openMonth.split('-').map(Number);navigate('weeks',y,m-1,el);return}if(el.dataset.level){navigate(el.dataset.level,year,month,el);return}if(el.dataset.list){monthList(el.dataset.list);return}if(el.hasAttribute('data-close')){el.closest('dialog').close();return}if(el.dataset.color){color=el.dataset.color;document.documentElement.style.setProperty('--paint',color);swatches('#palette',color,'data-color');return}if(el.dataset.editColor){editColor=el.dataset.editColor;swatches('#editor-colors',editColor,'data-edit-color');return}if(el.dataset.edit){const n=data.notes.find(n=>n.id===el.dataset.edit);if(n){el.closest('dialog')?.close();openEditor(n.start,n.end,n.id)}return}if(el.dataset.weekStart){openEditor(el.dataset.weekStart,el.dataset.weekEnd);return}if(el.dataset.remove){updateList((data.lists[listKey]||[]).filter(i=>i.id!==el.dataset.remove));return}});
$('#calendar').addEventListener('keydown',e=>{const el=e.target.closest('[data-date]');if(!el)return;if(e.key==='Enter'&&drag&&drag.pointer===undefined){e.preventDefault();const[s,t]=[drag.start,drag.end].sort();clearSelection();openEditor(s,t)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();openDay(el.dataset.date)}else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key],target=add(el.dataset.date,step),next=$(`[data-date="${target}"]`);if(e.shiftKey){if(!drag)drag={start:el.dataset.date,end:target,moved:true};else drag.end=target;updateSelection()}next?.focus()}});
$('#calendar').addEventListener('focusin',e=>{const el=e.target.closest('[data-band-id],[data-date],[data-year-tip],[data-year-note],[data-month-key]');if(el){const r=el.getBoundingClientRect();showTip(el,r.x,r.y+r.height)}});$('#calendar').addEventListener('focusout',hideTip);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){clearSelection();hideTip();$('#settings').hidden=true;$('#settings-button').setAttribute('aria-expanded','false')}if(e.key==='Enter'&&drag&&drag.pointer===undefined){e.preventDefault();const[s,t]=[drag.start,drag.end].sort();clearSelection();openEditor(s,t)}});
$('#view').addEventListener('change',e=>navigate(e.target.value));$('#home').onclick=()=>navigate('years');
function shift(n){if(level==='years'){firstYear=Math.max(1900,Math.min(2101-yearCount,firstYear+n*yearCount))}else if(level==='months')year=Math.max(1900,Math.min(2100,year+n));else{const d=new Date(year,month+n,1,12);if(d.getFullYear()<1900||d.getFullYear()>2100)return;year=d.getFullYear();month=d.getMonth()}navigate(level)}
$('#prev').onclick=()=>shift(-1);$('#next').onclick=()=>shift(1);$('#today').onclick=()=>{year=initial.getFullYear();month=initial.getMonth();firstYear=year;navigate(level)};
$('#earlier').onclick=()=>{firstYear=Math.max(1900,firstYear-3);yearCount=Math.min(2101-firstYear,yearCount+3);render()};$('#later').onclick=()=>{yearCount=Math.min(2101-firstYear,yearCount+3);render()};
$('#sound-button').onclick=()=>{const next={...data,sound:!data.sound};if(persist(next)){soundButton();if(data.sound)sound()}};
$('#settings-button').onclick=()=>{const hidden=!$('#settings').hidden;$('#settings').hidden=hidden;$('#settings-button').setAttribute('aria-expanded',!hidden)};document.addEventListener('click',e=>{if(!e.target.closest('#settings')&&!e.target.closest('#settings-button')){$('#settings').hidden=true;$('#settings-button').setAttribute('aria-expanded','false')}});
$('#start').onchange=countDays;$('#end').onchange=countDays;$('#cancel').onclick=()=>$('#editor').close();
$('#note-form').onsubmit=e=>{e.preventDefault();if(editorStale){$('#editor-error').textContent='As anotações mudaram em outra aba. Copie seu texto e reabra esta anotação para editar a versão atual.';$('#editor-error').hidden=false;return}const s=$('#start').value,t=$('#end').value;if(!validDate(s)||!validDate(t)||s>t){$('#editor-error').textContent='Confira as datas do período.';$('#editor-error').hidden=false;return}const n={id:editing||uid(),start:s,end:t,text:$('#note').value.trim(),color:editColor},notes=editing?data.notes.map(i=>i.id===editing?n:i):[...data.notes,n];if(persist({...data,notes})){$('#editor').close();render();notify('Anotação salva. Passe o mouse sobre os dias para vê-la.')}else{$('#editor-error').textContent='Sua anotação ainda não foi salva. Você pode copiar o texto e tentar novamente.';$('#editor-error').hidden=false}};
$('#delete').onclick=()=>{if(editorStale){notify('Reabra a anotação antes de excluí-la.');return}if(!editing)return;if(persist({...data,notes:data.notes.filter(n=>n.id!==editing)})){$('#editor').close();render();notify('Anotação removida.')}};
$('#add-item').onsubmit=e=>{e.preventDefault();const text=$('#list-input').value.trim();if(!text)return;updateList([...(data.lists[listKey]||[]),{id:uid(),text,done:false}]);if($('#month-status').textContent==='Salvo automaticamente'){$('#list-input').value='';$('#list-input').focus()}};
$('#list-entries').onchange=e=>{if(e.target.dataset.check)updateList((data.lists[listKey]||[]).map(i=>i.id===e.target.dataset.check?{...i,done:e.target.checked}:i))};
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}));
$('#export').onclick=()=>{window.parent.postMessage({type:'jarvis:export-all'},location.origin);$('#settings').hidden=true};
$('#import').onclick=()=>{window.parent.postMessage({type:'jarvis:import-all'},location.origin);$('#settings').hidden=true};

swatches('#palette',color,'data-color');soundButton();

// Observations at year scale and up to three independent month outlines.
let monthMode=false,suppressMonthClick=false,yearEditing=null,bandEditing=null,bandColor=COLORS[0];
function validMonth(m){return typeof m==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m)&&m>='1900-01'&&m<='2100-12'}
function monthKeys(start,end){const result=[];if(!validMonth(start)||!validMonth(end)||start>end)return result;let[y,m]=start.split('-').map(Number);while(`${y}-${pad(m)}`<=end){result.push(`${y}-${pad(m)}`);if(++m===13){m=1;y++}}return result}
function monthName(m){const[y,n]=m.split('-').map(Number);return `${MONTHS[n-1]} ${y}`}
function bandsAt(m){return(data.monthBands||[]).filter(b=>b.startMonth<=m&&b.endMonth>=m)}
function ringColor(hex){const values=hex.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*.67));return`rgb(${values.join(',')})`}
function yearButton(y){return`<button class="list-button year-note-button${data.yearNotes?.[y]?' has-list':''}" data-year-note="${y}" aria-label="Observação do ano ${y}" title="Anotar no ano">${icon('list')}</button>`}
function openYear(y){yearEditing=String(y);editorStale=false;hideTip();$('#year-editor-title').textContent=y;$('#year-note').value=data.yearNotes[y]||'';$('#year-editor').showModal();sound('open');$('#year-note').focus()}
$('#year-form').onsubmit=e=>{e.preventDefault();if(editorStale){notify('Reabra a observação para editar a versão atual.');return}const yearNotes={...data.yearNotes},text=$('#year-note').value.trim();if(text)yearNotes[yearEditing]=text;else delete yearNotes[yearEditing];if(persist({...data,yearNotes})){$('#year-editor').close();render();notify('Observação do ano salva. Passe o mouse sobre o ano para vê-la.')}};
function openBand(start,end=start,id=null){hideTip();bandEditing=id;editorStale=false;const band=id?data.monthBands.find(b=>b.id===id):null;if(id&&!band)return;if(band){start=band.startMonth;end=band.endMonth}bandColor=band?.color||color;$('#band-form').reset();$('#band-note').value=band?.text||'';$('#band-start').value=start;$('#band-end').value=end;$('#band-error').textContent='';$('#band-title').textContent=band?'Editar contorno':'Contornar meses';$('#band-delete').hidden=!band;swatches('#band-colors',bandColor,'data-band-color');$('#band-related').innerHTML=data.monthBands.filter(b=>b.id!==id&&b.startMonth<=end&&b.endMonth>=start).map(b=>`<button type="button" data-edit-band="${esc(b.id)}" style="--c:${b.color}"><small>${esc(monthName(b.startMonth))} — ${esc(monthName(b.endMonth))} · editar</small>${esc(b.text||'Contorno sem rótulo')}</button>`).join('');if(!$('#band-editor').open)$('#band-editor').showModal();sound('open');$('#band-note').focus()}
$('#band-form').onsubmit=e=>{e.preventDefault();const startMonth=$('#band-start').value,endMonth=$('#band-end').value;if(editorStale){$('#band-error').textContent='Reabra o contorno para editar a versão atual.';return}if(!validMonth(startMonth)||!validMonth(endMonth)||startMonth>endMonth){$('#band-error').textContent='Escolha um mês final igual ou posterior ao inicial.';return}const rest=data.monthBands.filter(b=>b.id!==bandEditing),full=monthKeys(startMonth,endMonth).find(m=>rest.filter(b=>b.startMonth<=m&&b.endMonth>=m).length>=3);if(full){$('#band-error').textContent=`${monthName(full)} já tem três contornos. Edite ou remova um deles antes de acrescentar outro.`;return}const band={id:bandEditing||uid(),startMonth,endMonth,text:$('#band-note').value.trim(),color:bandColor};if(persist({...data,monthBands:[...rest,band]})){$('#band-editor').close();render();notify('Contorno salvo. Passe o mouse sobre o mês para ver o rótulo.')}};
$('#band-delete').onclick=()=>{if(editorStale){notify('Reabra o contorno antes de excluí-lo.');return}if(bandEditing&&persist({...data,monthBands:data.monthBands.filter(b=>b.id!==bandEditing)})){$('#band-editor').close();render();notify('Contorno removido.')}};
$('#hide-days').onclick=()=>{if(persist({...data,hideDays:!data.hideDays}))render()};
$('#month-mode').onclick=()=>{monthMode=!monthMode;clearSelection();render()};

// Record state lives only in this open page and its parent session.
let calendarActive=false,calendarRevision=0,calendarGeneration=0,calendarRequest=0,saveFailed=false,pendingWrites=0;
function hasCalendarDrafts(){return !!($('dialog[open] [data-manual-dirty]')||($('#month-editor').open&&$('#list-input').value.trim())||drag||saveFailed)}
function reportDraft(){if(window.parent&&window.parent!==window)window.parent.postMessage({type:'jarvis:calendar-draft',dirty:hasCalendarDrafts()},location.origin)}
document.addEventListener('input',event=>{if(event.target.closest('dialog')){if(!event.target.closest('#add-item'))event.target.dataset.manualDirty='true';reportDraft()}});
document.addEventListener('close',event=>{event.target.querySelectorAll('[data-manual-dirty]').forEach(field=>delete field.dataset.manualDirty);reportDraft()},true);
$('#login-form').onsubmit=event=>{event.preventDefault();$('#login-error').textContent='Abra o calendário pela página inicial do Vida Local.'};
function lockApp(){window.parent.postMessage({type:'jarvis:lock'},location.origin)}
$('#lock-app').onclick=lockApp;

// The perimeter is the outside edge of a union, never a border on each month.
function outlineSlots(bands){
  const active=[],slots=new Map();
  for(const band of [...bands].sort((a,b)=>a.startMonth.localeCompare(b.startMonth)||b.endMonth.localeCompare(a.endMonth)||a.id.localeCompare(b.id))){
    for(let i=active.length-1;i>=0;i--)if(active[i].endMonth<band.startMonth)active.splice(i,1);
    const used=new Set(active.map(b=>slots.get(b.id)));let slot=0;while(used.has(slot))slot++;
    slots.set(band.id,slot);active.push(band);
  }
  return slots;
}
function bandRectangles(cells,slot=0){
  const inset=3+slot*5.5,thickness=9,rects=[];
  const selected=cells.map(c=>({...c,box:{x:c.x+inset,y:c.y+inset,w:Math.max(8,c.w-2*inset),h:Math.max(8,c.h-2*inset)}}));
  for(const cell of selected)rects.push(cell.box);
  const bridge=(points,width=thickness)=>{for(let i=1;i<points.length;i++){const[a,b]=[points[i-1],points[i]];rects.push({x:Math.min(a[0],b[0])-width/2,y:Math.min(a[1],b[1])-width/2,w:Math.abs(a[0]-b[0])+width,h:Math.abs(a[1]-b[1])+width})}};
  const groups=new Map();for(const cell of selected){const group=groups.get(cell.year)||[];group.push(cell);groups.set(cell.year,group)}
  for(const group of groups.values()){
    const rows=[];for(const cell of group){let row=rows.find(r=>Math.abs(r[0].y-cell.y)<1);if(!row)rows.push(row=[]);row.push(cell)}rows.sort((a,b)=>a[0].y-b[0].y);
    for(const row of rows){row.sort((a,b)=>a.x-b.x);for(let i=1;i<row.length;i++){const a=row[i-1].box,b=row[i].box,top=Math.max(a.y,b.y),bottom=Math.min(a.y+a.h,b.y+b.h);rects.push({x:a.x+a.w-.5,y:top,w:b.x-a.x-a.w+1,h:bottom-top})}}
    for(let r=1;r<rows.length;r++){
      const previous=rows[r-1],next=rows[r];let connected=false;
      const left=Math.max(previous[0].box.x,next[0].box.x),right=Math.min(previous.at(-1).box.x+previous.at(-1).box.w,next.at(-1).box.x+next.at(-1).box.w);
      if(right>left){const top=previous[0].box.y+previous[0].box.h-.5;rects.push({x:left,y:top,w:right-left,h:next[0].box.y-top+.5});connected=true}

      // A wrapped pair such as March/April needs a short corridor in the row gap.
      if(!connected){const a=previous.at(-1).box,b=next[0].box,mid=(a.y+a.h+b.y)/2;bridge([[a.x+a.w/2,a.y+a.h-1],[a.x+a.w/2,mid],[b.x+b.w/2,mid],[b.x+b.w/2,b.y+1]])}
    }
  }
  const years=[...groups.keys()].sort();
  for(let i=1;i<years.length;i++){
    const previous=groups.get(years[i-1]).sort((a,b)=>a.key.localeCompare(b.key)),next=groups.get(years[i]).sort((a,b)=>a.key.localeCompare(b.key)),a=previous.at(-1),b=next[0],ar=a.box,br=b.box;
    if(Math.abs(a.card.y-b.card.y)<2&&b.card.x>a.card.x){const gutter=(a.card.x+a.card.w+b.card.x)/2+(slot-1)*5;bridge([[ar.x+ar.w-1,ar.y+ar.h/2],[gutter,ar.y+ar.h/2],[gutter,br.y+br.h/2],[br.x+1,br.y+br.h/2]])}
    else{const gutter=(a.card.y+a.card.h+b.card.y)/2+(slot-1)*5,left=br.x-10;bridge([[ar.x+ar.w/2,ar.y+ar.h-1],[ar.x+ar.w/2,gutter],[left,gutter],[left,br.y+br.h/2],[br.x+1,br.y+br.h/2]])}
  }
  return rects.filter(r=>r.w>0&&r.h>0);
}
function rectUnionPath(rectangles){
  if(!rectangles.length)return'';
  const round=n=>Math.round(n*10)/10;
  const rects=rectangles.map(r=>({x:round(r.x),y:round(r.y),right:round(r.x+r.w),bottom:round(r.y+r.h)}));
  const xs=[...new Set(rects.flatMap(r=>[r.x,r.right]))].sort((a,b)=>a-b),ys=[...new Set(rects.flatMap(r=>[r.y,r.bottom]))].sort((a,b)=>a-b),width=xs.length-1,height=ys.length-1;
  const xi=new Map(xs.map((x,i)=>[x,i])),yi=new Map(ys.map((y,i)=>[y,i])),filled=new Uint8Array(width*height);
  for(const r of rects)for(let y=yi.get(r.y);y<yi.get(r.bottom);y++)for(let x=xi.get(r.x);x<xi.get(r.right);x++)filled[y*width+x]=1;
  const inside=(x,y)=>x>=0&&y>=0&&x<width&&y<height&&filled[y*width+x],edges=new Map();
  const edge=(x1,y1,x2,y2)=>{const key=`${x1},${y1}`,list=edges.get(key)||[];list.push([x2,y2]);edges.set(key,list)};
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(inside(x,y)){
    if(!inside(x,y-1))edge(x,y,x+1,y);if(!inside(x+1,y))edge(x+1,y,x+1,y+1);
    if(!inside(x,y+1))edge(x+1,y+1,x,y+1);if(!inside(x-1,y))edge(x,y+1,x,y);
  }
  const paths=[];
  while(edges.size){const start=edges.keys().next().value;let current=start;const points=[];
    do{const[x,y]=current.split(',').map(Number);points.push([xs[x],ys[y]]);const nexts=edges.get(current);if(!nexts?.length)throw Error('Open month perimeter');const next=nexts.pop();if(!nexts.length)edges.delete(current);current=next.join(',')}while(current!==start);
    const corners=points.filter((p,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];return!((a[0]===p[0]&&p[0]===b[0])||(a[1]===p[1]&&p[1]===b[1]))});
    if(corners.length)paths.push('M'+corners.map(p=>p.join(' ')).join('L')+'Z');
  }
  return paths.join(' ');
}
let outlineFrame=0;
function scheduleOutlines(){if(outlineFrame)return;outlineFrame=requestAnimationFrame(()=>{outlineFrame=0;drawOutlines()})}
function drawOutlines(){
  const calendar=$('#calendar');calendar.querySelector('.month-outline')?.remove();if(!calendarActive||level==='weeks')return;
  const elements=$$('[data-month-key]');if(!elements.length||!calendar.offsetWidth)return;
  const bounds=calendar.getBoundingClientRect(),sx=bounds.width/calendar.offsetWidth||1,sy=bounds.height/calendar.offsetHeight||1;
  const box=el=>{const r=el.getBoundingClientRect();return{x:(r.left-bounds.left)/sx,y:(r.top-bounds.top)/sy,w:r.width/sx,h:r.height/sy}};
  const cells=elements.map(el=>({key:el.dataset.monthKey,year:el.dataset.monthKey.slice(0,4),...box(el),card:box(el.closest('[data-year-card]')||calendar)}));
  const slots=outlineSlots(data.monthBands),bands=[...data.monthBands];
  if(drag?.kind==='month'){const[startMonth,endMonth]=[drag.start,drag.end].sort();bands.push({id:'__preview__',startMonth,endMonth,color,text:'Seleção de meses',preview:true})}
  const paths=[];
  for(const band of bands){const selected=cells.filter(c=>c.key>=band.startMonth&&c.key<=band.endMonth);if(!selected.length)continue;
    const d=rectUnionPath(bandRectangles(selected,band.preview?0:slots.get(band.id)||0));
    paths.push(`<path d="${d}" stroke="${ringColor(band.color)}" class="${band.preview?'outline-preview':''}"${band.preview?'':` data-band-id="${esc(band.id)}" tabindex="0" role="button" aria-label="Editar contorno: ${esc(band.text||'período sem rótulo')}"`}></path>`);
  }
  if(paths.length)calendar.insertAdjacentHTML('beforeend',`<svg class="month-outline" viewBox="0 0 ${calendar.offsetWidth} ${calendar.offsetHeight}" preserveAspectRatio="none" aria-label="Contornos dos períodos selecionados">${paths.join('')}</svg>`);
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(scheduleOutlines).observe($('#calendar'));
window.addEventListener('resize',scheduleOutlines);
$('#calendar').addEventListener('click',e=>{const path=e.target.closest('[data-band-id]');if(path&&!monthMode)openBand(null,null,path.dataset.bandId)});
$('#calendar').addEventListener('keydown',e=>{const path=e.target.closest('[data-band-id]');if(path&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openBand(null,null,path.dataset.bandId)}});
// A light key sound is throttled, so a long description stays unobtrusive.
document.addEventListener('input',e=>{if(e.target.matches('#note,#year-note,#band-note,#list-input'))sound('type')});
document.addEventListener('click',e=>{const button=e.target.closest('button');if(button&&button.id!=='sound-button'&&!button.matches('[data-date],.primary,[data-band-month],[data-year-note],[data-list]'))sound('tap')},{capture:true});
document.addEventListener('change',e=>{if(e.target.matches('#view,input[type="date"],input[type="month"]'))sound('tap')});

if(window.parent&&window.parent!==window){
 document.documentElement.classList.add('embedded-calendar');
 window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.origin!==location.origin)return;
  const message=event.data;
  if(message?.type==='vida:calendar-session'){
   if(calendarActive)return;
   try{data=validData(structuredClone(message.calendar));calendarRevision=message.revision;calendarGeneration=message.generation;calendarActive=true;loadFailed=false;
    $('#login-screen').hidden=true;$('#app-shell').hidden=false;$('#app-shell').inert=false;document.body.classList.remove('locked');render();soundButton();$('#home').focus({preventScroll:true});
   }catch{notify('Não foi possível abrir o calendário desta sessão.')}
  }
  if(message?.type==='vida:calendar-accepted'){pendingWrites=Math.max(0,pendingWrites-1);$('#save-status').textContent='na sessão'}
  if(message?.type==='vida:calendar-error'){saveFailed=true;$('#save-status').textContent='revisar';notify(message.error);reportDraft()}
  if(message?.type==='vida:calendar-flush')window.parent.postMessage({type:'jarvis:calendar-flushed',requestId:message.requestId,dirty:hasCalendarDrafts()||!calendarActive},location.origin);
 });
 window.parent.postMessage({type:'jarvis:ready'},location.origin);
}else if(window.parent===window){location.replace('../#calendar/Calend%C3%A1rio%20visual')}
