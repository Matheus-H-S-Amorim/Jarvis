import {api,isBrowser} from './platform.js?v=3.2.0';
import {upgradeTasks,taskStatuses,taskPriorities,moveTask} from './task-state.js?v=3.2.0';
export let state;
export const ui={module:'overview',tab:'Meu dia',month:today().slice(0,7),week:0,search:'',book:null};
export const actions={};
export const days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
export const colors=['#7445ce','#cc4a96','#e69c24','#36ac70','#3288ce','#d65353','#51b8ba','#bbb268'];
export const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const number=n=>Number(n||0).toLocaleString('pt-BR',{maximumFractionDigits:1});
export function today(){return iso(new Date())}
export function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export const fmtDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('pt-BR'):'Sem data';
export const sum=(rows,field)=>rows.reduce((a,r)=>a+Number(r[field]||0),0);
export const percent=(a,b)=>b>0?Math.round(a/b*100):0;
export const monthly=(list)=>state[list].filter(r=>r.date?.startsWith(ui.month));
export function weekDates(){const d=new Date(today()+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7)+ui.week*7);return days.map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return iso(x)})}
const paths={back:'m12 19-7-7 7-7M5 12h14',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',wallet:'M3 6h17v14H3zM3 6V4h14v2M16 11h5v5h-5z',calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',home:'m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8',book:'M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1m0-16c4-3 8-2 10-1v16c-4-2-7-1-10 1V5',apple:'M12 6c-4-4-10 0-9 6 1 7 5 11 9 8 4 3 8-1 9-8 1-6-5-10-9-6m0 0c0-4 2-5 5-5',heart:'M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 2 11 8 16 6-5 13-11 8-16',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',plus:'M12 5v14M5 12h14',check:'m5 12 4 4L19 6',bell:'M5 17h14l-2-4V8a5 5 0 0 0-10 0v5l-2 4m5 3h4',trend:'m3 17 6-6 4 3 8-10m-6 0h6v6',chart:'M4 20V9m7 11V3m7 17v-7',arrow:'m9 5 7 7-7 7',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 6 6',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 4v5l3 2',edit:'m4 16 12-12 4 4L8 20H4v-4m10-10 4 4',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',leaf:'M20 3C8 2 1 10 6 17c5 6 15-2 14-14M4 21 16 9',target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8',flame:'M12 2c3 6-2 8 2 10 2-1 3-3 3-4 8 10 0 15-5 14S1 15 7 8c0 4 2 4 3 4 0-4 2-6 2-10',quote:'M4 5h6v7l-5 7H2l4-7H4V5m10 0h6v7l-5 7h-3l4-7h-2V5',sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'};
export const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.grid}"/></svg>`;
export const button=(label,action,attrs='',cls='')=>`<button type="button" class="btn ${cls}" data-action="${action}" ${attrs}>${label}</button>`;
export const addButton=(list,label='Adicionar')=>button(icon('plus',14)+e(label),'add',`data-list="${list}"`,'small');
export const progress=(value,color='var(--green)')=>`<div class="progress" role="progressbar" aria-valuenow="${Math.max(0,Math.min(100,Number(value)||0))}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0,Math.min(100,Number(value)||0))}%;background:${color}"></i></div>`;
export const empty=(text='Nenhum registro por aqui ainda.',list)=>`<div class="empty">${icon('leaf',26)}<p>${e(text)}</p>${list?addButton(list,'Criar primeiro registro'):''}</div>`;
export const panel=(title,content,tone='',tools='')=>`<section class="panel ${tone}"><div class="panel-head"><h2>${title}</h2><div class="panel-tools">${tools}</div></div><div class="panel-body">${content}</div></section>`;
export const stat=(label,value,ico='chart',tone='',foot='')=>`<div class="stat"><div><span class="stat-label">${label}</span><strong class="${tone}">${value}</strong>${foot?`<small>${foot}</small>`:''}</div><span class="stat-icon ${tone}">${icon(ico,25)}</span></div>`;
export const stats=items=>`<div class="stats">${items.join('')}</div>`;
export function toast(message,error=false){const el=document.querySelector('#toast');el.textContent=message;el.className=error?'show error':'show';clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>el.className='',4500)}
export async function initialize(){historyBack.length=0;historyForward.length=0;const r=await api('/api/state');if(!r.ok)throw new Error('Não foi possível carregar seus dados.');state=upgradeTasks(await r.json())}
let pending=false;
let mutationQueue=Promise.resolve();const historyBack=[],historyForward=[];let replaying=false;
export function mutate(fn,message){const op=mutationQueue.then(()=>performMutation(fn,message));mutationQueue=op.catch(()=>{});return op}
export async function travelHistory(forward=false){await mutationQueue;const from=forward?historyForward:historyBack,to=forward?historyBack:historyForward;if(!from.length)return toast('Nenhuma alteração para '+(forward?'refazer.':'desfazer.'));const target=from.at(-1),old=structuredClone(state);replaying=true;const ok=await mutate(s=>{const revision=s.revision;Object.assign(s,structuredClone(target));s.revision=revision},forward?'Alteração refeita.':'Alteração desfeita.');replaying=false;if(ok){from.pop();to.push(old)}}
actions['history-undo']=()=>travelHistory();actions['history-redo']=()=>travelHistory(true);
document.addEventListener('keydown',ev=>{if(['excel','scalidraw'].includes(ui.module))return;if(!(ev.ctrlKey||ev.metaKey)||ev.altKey||ev.target.closest('input,textarea,[contenteditable=true],#draw-canvas,.sheet-grid'))return;if(ev.key.toLowerCase()==='z'||ev.key.toLowerCase()==='y'){ev.preventDefault();travelHistory(ev.shiftKey||ev.key.toLowerCase()==='y')}});

export const isSaving=()=>pending;
async function performMutation(fn,message='Salvo no dispositivo.'){
 if(pending){toast('Aguarde o registro anterior terminar.');document.dispatchEvent(new Event('vida:render'));return false}pending=true;
 const before=structuredClone(state),draft=structuredClone(state);
 try{fn(draft);upgradeTasks(draft);for(const list of ['englishMedia','englishScores','englishEvents'])if(draft[list]===undefined)draft[list]=[];const response=await api('/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)});const result=await response.json();if(!response.ok)throw new Error(result.error);draft.revision=result.revision;if(!replaying){historyBack.push(before);if(historyBack.length>40)historyBack.shift();historyForward.length=0}state=draft;document.dispatchEvent(new Event('vida:render'));if(message)toast(message);return true}
 catch(err){toast(err.message,true);document.dispatchEvent(new Event('vida:render'));return false}finally{pending=false}
}
export const field=(name,label,type='text',extra={})=>({name,label,type,...extra});
const f=field;const options=(name,label,values)=>f(name,label,'select',{options:values});
export const schemas={
 englishMedia:{title:'Material de inglês',fields:[f('name','Título'),options('kind','Tipo',['Série','Filme','Livro','Vídeo','Podcast']),options('level','Nível sugerido',['A1–A2','B1–B2','B2–C1','Livre']),options('status','Status',['Quero estudar','Em andamento','Concluído']),f('url','Link (opcional)','url',{optional:true}),f('notes','Vocabulário e notas','textarea')]},
 englishScores:{title:'Simulado de inglês',fields:[f('name','Nome / origem do simulado'),f('date','Data','date'),f('score','Nota geral (10–160)','number',{min:10,max:160,step:1,default:100}),...['reading','listening','speaking','writing'].map(key=>f(key,key[0].toUpperCase()+key.slice(1)+' (opcional)','number',{min:10,max:160,step:1,optional:true,blankMissing:true,default:''})),f('notes','Observações e pontos para revisar','textarea')]},
 englishEvents:{title:'Compromisso de inglês',fields:[f('name','Atividade'),f('date','Data','date'),f('time','Horário','time',{default:'19:00'}),options('kind','Tipo',['Estudo','Simulado','Série / filme','Leitura','Conversação']),f('done','Concluído','checkbox'),f('notes','Detalhes','textarea')]},
 transactions:{title:'Lançamento',fields:[f('name','Descrição'),options('type','Tipo',['Despesa','Receita']),f('amount','Valor (R$)','number',{min:0.01,step:0.01}),f('category','Categoria','text',{suggest:['Moradia','Alimentação','Educação','Contas da casa','Lazer','Saúde','Transporte','Investimentos','Trabalho']}),f('date','Data','date'),f('paid','Pago / recebido','checkbox')]},
 investments:{title:'Investimento',fields:[f('name','Nome'),options('kind','Tipo',['Renda fixa','Tesouro direto','Renda variável','Fundos','Outros']),f('contributed','Total aplicado (R$)','number'),f('amount','Saldo atual (R$)','number')]},
 assetHistory:{title:'Registro de patrimônio',fields:[f('name','Descrição','text',{default:'Patrimônio investido'}),f('date','Data do registro','date'),f('amount','Patrimônio total (R$)','number')]},
 goals:{title:'Meta ou desejo',fields:[f('name','Nome'),options('area','Área',['Finanças','Pessoal','Saúde','Estudos']),f('target','Meta (R$ ou unidades)','number',{min:1}),f('current','Progresso atual','number'),f('date','Prazo','date')]},
 trips:{title:'Viagem',fields:[f('name','Nome'),f('destination','Destino'),f('date','Partida','date'),f('budget','Orçamento (R$)','number'),f('saved','Reservado (R$)','number'),f('notes','Planejamento','textarea')]},
 limits:{title:'Limite de gastos',fields:[f('name','Categoria (igual à dos lançamentos)'),f('amount','Limite mensal (R$)','number',{min:1})]},
 habits:{title:'Hábito',fields:[f('name','Hábito'),f('icon','Emoji','text',{default:'🌱'})]},
 schedule:{title:'Compromisso semanal',fields:[f('name','Atividade'),options('day','Dia',days),f('time','Horário','time')]},
 tasks:{title:'Tarefa',fields:[f('name','Tarefa'),options('status','Status',taskStatuses),f('categoryId','Categoria','select',{options:()=>[['','Sem categoria'],...state.taskCategories.map(c=>[c.id,c.name])],optional:true}),{...options('priority','Prioridade',taskPriorities),default:'Normal'},f('date','Prazo (opcional)','date',{optional:true,default:''}),f('notes','Descrição e observações','textarea')]},
 taskCategories:{title:'Categoria de tarefa',fields:[f('name','Nome da categoria'),f('color','Cor','color',{default:'#72955e'})]},
 journal:{title:'Página do diário',fields:[f('name','Título'),f('date','Data','date'),options('mood','Como você está?',['Bem','Muito bem','Neutro','Cansado','Difícil']),f('notes','Seu dia, nas suas palavras','textarea')]},
 reviews:{title:'Revisão da semana',fields:[f('name','Título'),f('date','Data','date'),f('wins','O que funcionou?','textarea'),f('learned','O que aprendi?','textarea'),f('next','Prioridades da próxima semana','textarea')]},
 focus:{title:'Sessão de foco',fields:[f('name','Atividade'),f('date','Data','date'),f('minutes','Minutos','number',{min:1}),f('notes','Observações','textarea')]},
 categories:{title:'Categoria do mercado',fields:[f('name','Nome'),f('icon','Emoji','text',{default:'🛍️'}),f('color','Cor','color',{default:'#5278bd'})]},
 shopping:{title:'Item do mercado',fields:[f('name','Item'),f('categoryId','Categoria','select',{options:()=>state.categories.map(c=>[c.id,c.name])}),f('quantity','Quantidade','text',{default:'1'}),f('price','Preço estimado total (R$)','number'),f('done','Comprado','checkbox')]},
 rooms:{title:'Cômodo',fields:[f('name','Nome'),f('notes','Organização e observações','textarea')]},
 chores:{title:'Tarefa da casa',fields:[f('name','Tarefa'),options('frequency','Frequência',['Diária','Semanal','Quinzenal','Mensal','Pontual']),f('person','Responsável'),f('date','Próxima data','date'),f('done','Concluída','checkbox')]},
 pantry:{title:'Item da despensa',fields:[f('name','Produto'),f('quantity','Quantidade'),f('minimum','Estoque mínimo'),f('date','Validade','date')]},
 maintenance:{title:'Manutenção',fields:[f('name','Serviço'),f('date','Data','date'),f('cost','Custo previsto (R$)','number'),f('done','Concluída','checkbox')]},
 household:{title:'Combinado da casa',fields:[f('name','Combinado'),f('person','Responsável'),f('notes','Detalhes','textarea')]},
 security:{title:'Checklist de segurança',fields:[f('name','Verificação'),f('notes','Observações','textarea'),f('done','Verificado','checkbox')]},
 utilities:{title:'Contato útil',fields:[f('name','Serviço'),f('contact','Telefone ou contato'),f('notes','Observações','textarea')]},
 books:{title:'Livro',fields:[f('name','Título'),f('author','Autor'),f('total','Total de páginas','number',{min:1,step:1}),f('page','Página atual','number',{step:1}),options('status','Status',['Quero ler','Lendo','Lido']),f('started','Início da leitura','date',{optional:true}),f('deadline','Meta de conclusão','date',{optional:true}),f('rating','Avaliação (0 a 5)','number',{max:5,step:1}),f('notes','Notas','textarea')]},
 quotes:{title:'Citação ou insight',fields:[f('name','Trecho ou ideia','textarea'),f('book','Livro / origem'),f('page','Página','number',{step:1}),f('notes','Sua reflexão','textarea')]},
 loans:{title:'Empréstimo de livro',fields:[f('name','Livro'),f('person','Emprestado para'),f('date','Devolver até','date'),f('done','Devolvido','checkbox')]},
 meals:{title:'Refeição do cardápio',fields:[options('day','Dia',days),options('kind','Refeição',['Café da manhã','Almoço','Lanche','Jantar','Ceia','Pós-treino']),f('name','O que você vai comer?'),f('ingredients','Ingredientes para a lista (um por linha)','textarea'),f('notes','Observações','textarea')]},
 recipes:{title:'Receita',fields:[f('name','Nome'),f('minutes','Preparo (min)','number',{min:1}),f('servings','Porções','number',{min:1}),f('ingredients','Ingredientes (um por linha)','textarea'),f('notes','Modo de preparo','textarea')]},
 foodLog:{title:'Diário alimentar',fields:[f('name','O que você comeu?'),f('date','Data','date'),options('kind','Refeição',['Café da manhã','Almoço','Lanche','Jantar','Ceia','Pós-treino']),f('notes','Fome, saciedade e observações','textarea')]},
 fasts:{title:'Registro de jejum',fields:[f('name','Descrição'),f('date','Data','date'),f('start','Início','time'),f('end','Fim','time'),f('notes','Observações','textarea')]},
 health:{title:'Registro de bem-estar',fields:[f('name','Título','text',{default:'Registro do dia'}),f('date','Data','date'),f('water','Água consumida no dia (ml)','number',{step:50}),f('sleep','Sono da noite anterior (horas)','number',{max:24,step:0.5}),f('weight','Peso (kg)','number',{step:0.1,optional:true}),options('mood','Como você está?',['Bem','Muito bem','Neutro','Cansado','Difícil']),f('notes','Observações','textarea')]},
 appointments:{title:'Consulta ou exame',fields:[f('name','Consulta / exame'),f('professional','Profissional ou local'),f('date','Data','date'),f('time','Horário','time'),f('notes','Preparação e observações','textarea'),f('done','Realizada','checkbox')]},
 medications:{title:'Medicamento',fields:[f('name','Nome'),f('dosage','Dose conforme prescrição'),f('time','Horário','time'),f('notes','Orientação recebida','textarea')]}
};
for(const list of ['recipes','meals','foodLog']){schemas[list].description=list==='recipes'?'Nutrição opcional: informe os valores da receita inteira. A divisão pelas porções será calculada automaticamente.':list==='meals'?'Nutrição opcional: informe os valores desta refeição planejada. Ela só será contabilizada como consumo se você registrar no diário.':'Nutrição opcional: informe os valores da quantidade realmente consumida. Campos vazios não serão estimados.';schemas[list].fields.push(...[['calories','Calorias (kcal)'],['protein','Proteínas (g)'],['carbs','Carboidratos (g)'],['fat','Gorduras (g)'],['fiber','Fibras (g)']].map(([key,label])=>f(key,label+' · opcional','number',{optional:true,blankMissing:true,default:'',max:1000000})));}
const dialog=()=>document.querySelector('#modal');
export function closeModal(){dialog().close()}
function showModal(content){const el=dialog();el.innerHTML=content;el.showModal();el.querySelector('input,textarea,select,button')?.focus()}
export function edit(list,id,defaults={}){
 if(list==='tasks'&&actions['open-task-editor'])return actions['open-task-editor']({id,defaults});
 const schema=schemas[list];if(!schema)return;const record=id?state[list].find(r=>r.id===id):defaults;if(!record)return;
 showModal(`<form id="record-form" data-list="${list}" data-id="${e(id||'')}"><div class="modal-head"><div><span class="eyebrow">${id?'EDITAR REGISTRO':'NOVO REGISTRO'}</span><h2 id="modal-title">${schema.title}</h2></div>${button('×','close','','icon-btn')}</div>${schema.description?`<p class="form-hint">${e(schema.description)}</p>`:""}<div class="form-grid">${schema.fields.map(x=>{
 const value=record[x.name]??x.default??(x.type==='date'?today():x.type==='number'?0:'');
 const attributes=`name="${x.name}" id="field-${x.name}" ${x.optional||['textarea','checkbox','color'].includes(x.type)?'':'required'} ${x.type==='number'?`min="${x.min??0}" max="${x.max??100000000000}" step="${x.step??0.01}"`:''} ${['text','textarea'].includes(x.type)?'maxlength="20000"':''}`;
 let input;
 if(x.type==='select'){const opts=typeof x.options==='function'?x.options():x.options;input=`<select ${attributes}>${opts.map(v=>{const [val,label]=Array.isArray(v)?v:[v,v];return `<option value="${e(val)}" ${value===val?'selected':''}>${e(label)}</option>`}).join('')}</select>`}
 else if(x.type==='textarea')input=`<textarea ${attributes} rows="4">${e(value)}</textarea>`;
 else input=`<input type="${x.type}" ${attributes} ${x.type==='checkbox'?(value?'checked':''):`value="${e(value)}"`} ${x.suggest?`list="suggest-${x.name}"`:''}>${x.suggest?`<datalist id="suggest-${x.name}">${x.suggest.map(v=>`<option value="${e(v)}">`).join('')}</datalist>`:''}`;
 return `<label class="field ${x.type==='textarea'?'wide':''} ${x.type==='checkbox'?'checkbox-field':''}" for="field-${x.name}"><span>${e(x.label)}</span>${input}</label>`}).join('')}</div><p class="form-error" role="alert"></p><div class="modal-foot">${id?button(icon('trash',14)+'Excluir','delete',`data-list="${list}" data-id="${e(id)}"`,'danger'):''}<span class="spacer"></span>${button('Cancelar','close')}<button class="btn primary" type="submit">Salvar registro</button></div></form>`);
}
export function confirmAction(title,message,callback){showModal(`<div class="modal-head"><h2 id="modal-title">${e(title)}</h2>${button('×','close','','icon-btn')}</div><p class="confirm-message">${e(message)}</p><div class="modal-foot">${button('Cancelar','close')}${button('Confirmar','confirm','','primary')}</div>`);actions.confirm=async()=>{if(await callback())closeModal()}}
export function collection(list,{title,rows,columns}={}){
 const schema=schemas[list];rows=rows??state[list];title=title||schema.title;
 if(ui.search){const q=ui.search.toLocaleLowerCase('pt-BR');rows=rows.filter(r=>Object.values(r).some(v=>String(v).toLocaleLowerCase('pt-BR').includes(q)))}
 columns=columns||schema.fields.filter(x=>x.type!=='textarea').slice(0,6).map(x=>[x.name,x.label]);
 const body=rows.length?`<div class="table-scroll"><table><thead><tr>${columns.map(([,label])=>`<th>${e(label)}</th>`).join('')}<th><span class="sr-only">Ações</span></th></tr></thead><tbody>${rows.map(r=>`<tr>${columns.map(([key])=>{const field=schema.fields.find(f=>f.name===key);let val=r[key];if(field?.type==='checkbox')val=`<input type="checkbox" aria-label="${e(field.label)}: ${e(r.name)}" data-toggle="${list}" data-id="${e(r.id)}" data-key="${key}" ${val?'checked':''}>`;else if(field?.type==='date')val=e(fmtDate(val));else if(['amount','cost','budget','saved','contributed','target','current','price'].includes(key))val=e(money(val));else if(key==='categoryId')val=e((list==='tasks'?state.taskCategories:state.categories).find(c=>c.id===val)?.name||'Sem categoria');else if(key==='color')val=`<span class="color-dot" style="background:${safeColor(val)}"></span>`;else val=e(val===''?'—':val??'—');return `<td>${val}</td>`}).join('')}<td class="row-action">${button(icon('edit',15),'edit',`data-list="${list}" data-id="${e(r.id)}" aria-label="Editar ${e(r.name||schema.title)}"`,'icon-btn')}</td></tr>`).join('')}</tbody></table></div>`:empty('Nenhum registro encontrado.',list);
 return panel(e(title),body,'',`<span class="muted">${rows.length} registros</span>${addButton(list)}`);
}
export function safeColor(c){return /^#[0-9a-f]{6}$/i.test(c)?c:'#727c6b'}
export function lineChart(values,labels,color='#8a72b0',currency=true){
 if(!values.length)return empty('Adicione registros para ver a evolução.');const max=Math.max(...values,1)*1.15,min=Math.min(0,...values);const range=max-min||1;
 const y=v=>145-(v-min)/range*125;const pts=values.map((v,i)=>`${55+i*(650/Math.max(values.length-1,1))},${y(v)}`).join(' ');
 return `<div class="chart-line"><svg viewBox="0 0 740 185" role="img" aria-label="${e(labels.map((l,i)=>l+': '+(currency?money(values[i]):number(values[i]))).join('; '))}"><defs><linearGradient id="area-${color.replace('#','')}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity=".02"/></linearGradient></defs>${[0,.5,1].map(v=>`<line x1="55" x2="710" y1="${20+v*125}" y2="${20+v*125}" stroke="var(--line)"/><text x="46" y="${24+v*125}" text-anchor="end">${e(currency?number((max-v*range)/1000)+'k':number(max-v*range))}</text>`).join('')}<polygon points="55,145 ${pts} ${55+(values.length-1)*(650/Math.max(values.length-1,1))},145" fill="url(#area-${color.replace('#','')})"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5"/>${values.map((v,i)=>`<circle cx="${55+i*(650/Math.max(values.length-1,1))}" cy="${y(v)}" r="3" fill="${color}"><title>${e(labels[i])}: ${currency?money(v):number(v)}</title></circle>`).join('')}${labels.map((l,i)=>`<text x="${55+i*(650/Math.max(labels.length-1,1))}" y="174" text-anchor="middle">${e(l)}</text>`).join('')}</svg></div>`;
}
export function donut(entries){const total=sum(entries,'value');if(!total)return empty('Sem valores para este período.');let cursor=0;const gradient=entries.map((v,i)=>{const start=cursor;cursor+=v.value/total*100;return `${colors[i%colors.length]} ${start}% ${cursor}%`}).join(',');return `<div class="donut-layout"><div class="donut" style="background:conic-gradient(${gradient})" role="img" aria-label="${e(entries.map(v=>v.label+': '+money(v.value)).join('; '))}"><div><small>Total</small><strong>${money(total)}</strong></div></div><div class="legend">${entries.map((v,i)=>`<div><span class="color-dot" style="background:${colors[i%colors.length]}"></span><span>${e(v.label)}</span><strong>${money(v.value)}</strong></div>`).join('')}</div></div>`}
export async function downloadJSON(){return(await import('./file-actions.js?v=3.2.0')).exportEverything()}

actions.add=el=>edit(el.dataset.list,undefined,el.dataset.category?{categoryId:el.dataset.category}:{});
actions.edit=el=>edit(el.dataset.list,el.dataset.id);
actions.close=closeModal;
actions.delete=el=>{const {list,id}=el.dataset;confirmAction('Excluir registro?',list==='workoutPlans'?'O treino e seus exercícios serão removidos. As sessões já registradas serão preservadas no histórico. Exporte seu JSON antes de confirmar se quiser manter uma cópia.':'Este registro será removido. Exporte seu JSON antes de confirmar se quiser manter uma cópia.',()=>mutate(s=>{s[list]=s[list].filter(r=>r.id!==id);if(list==='workoutPlans'){s.workoutExercises=s.workoutExercises.filter(r=>r.planId!==id);s.workoutSessions.forEach(r=>{if(r.planId===id)r.planId=''})}if(list==='habits')s.habitChecks=s.habitChecks.filter(c=>c.habitId!==id);if(list==='categories')s.shopping=s.shopping.filter(c=>c.categoryId!==id);if(list==='taskCategories')s.tasks.forEach(t=>{if(t.categoryId===id)t.categoryId=''})},'Registro excluído.'))};
actions.export=downloadJSON;
document.addEventListener('click',event=>{const el=event.target.closest('[data-action]');if(el)Promise.resolve(actions[el.dataset.action]?.(el)).catch(err=>toast(err.message,true))});
document.addEventListener('change',event=>{const el=event.target;if(el.dataset.toggle)mutate(s=>{const row=s[el.dataset.toggle].find(r=>r.id===el.dataset.id);if(el.dataset.toggle==='tasks')moveTask(row,el.checked?'Feito':'Fazer');else row[el.dataset.key||'done']=el.checked});});
document.addEventListener('submit',async event=>{
 if(event.target.id!=='record-form')return;event.preventDefault();const form=event.target;const {list,id}=form.dataset;const data=new FormData(form);const row={id:id||crypto.randomUUID()};
 for(const f of schemas[list].fields){row[f.name]=f.type==='checkbox'?data.has(f.name):f.type==='number'?(f.blankMissing&&String(data.get(f.name)||'').trim()===''?'':Number(data.get(f.name))):String(data.get(f.name)||'').trim()}
 if(list==='workoutExercises'&&!id)row.image='';if(list==='tasks')row.done=row.status==='Feito';const error=form.querySelector('.form-error');if(list==='taskCategories'&&state.taskCategories.some(c=>c.id!==id&&c.name.toLocaleLowerCase()===row.name.toLocaleLowerCase())){error.textContent='Já existe uma categoria com esse nome.';return}
 if(list==='books'&&row.page>row.total){error.textContent='A página atual não pode ultrapassar o total.';return}
 if(list==='books'&&row.status==='Lido')row.page=row.total;
 if(list==='meals'&&state.meals.some(r=>r.id!==id&&r.day===row.day&&r.kind===row.kind)){error.textContent='Já existe essa refeição nesse dia. Edite o cartão correspondente.';return}
 if(list==='health'&&state.health.some(r=>r.id!==id&&r.date===row.date)){error.textContent='Já existe um registro neste dia. Edite o registro existente para atualizar os totais.';return}
 if(list==='limits'&&state.limits.some(r=>r.id!==id&&r.name.toLowerCase()===row.name.toLowerCase())){error.textContent='Essa categoria já tem um limite.';return}
 const submit=form.querySelector('[type="submit"]');submit.disabled=true;
 const ok=await mutate(s=>{if(id)s[list][s[list].findIndex(r=>r.id===id)]={...s[list].find(r=>r.id===id),...row};else s[list].push(row)});submit.disabled=false;if(ok){document.dispatchEvent(new CustomEvent('vida:record-saved',{detail:{list,id,fromTimer:form.dataset.fromTimer==='true'}}));closeModal();}
});
