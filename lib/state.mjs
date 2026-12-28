import {validateWorkbook} from '../public/sheet-data.js?v=3.3.1';
import {upgradeTasks,taskStatuses,taskPriorities} from '../public/task-state.js?v=3.3.1';
export const lists = ['transactions','investments','assetHistory','goals','trips','limits','habits','habitChecks','schedule','tasks','journal','reviews','focus','categories','shopping','rooms','chores','pantry','maintenance','household','security','utilities','books','quotes','loans','meals','recipes','foodLog','fasts','health','appointments','medications'];
lists.push('notebookPages','workbooks');
lists.push('englishMedia','englishScores','englishEvents');
lists.push('taskCategories','weeklyPlan','workoutPlans','workoutExercises','workoutSessions');
const rowFields={transactions:'name type category amount date paid',investments:'name kind amount contributed',goals:'name target current date area',trips:'name destination date budget saved notes',limits:'name amount',habits:'name icon',habitChecks:'habitId date',schedule:'name day time',tasks:'name date priority done',journal:'name date mood notes',reviews:'name date wins learned next',focus:'name date minutes notes',categories:'name color icon',shopping:'name categoryId done quantity price',rooms:'name notes',chores:'name frequency person date done',pantry:'name quantity date minimum',maintenance:'name date cost done',household:'name person notes',security:'name done notes',utilities:'name contact notes',books:'name author total page status started deadline rating notes',quotes:'name book page notes',loans:'name person date done',meals:'day kind name ingredients notes',recipes:'name ingredients notes minutes servings',foodLog:'name date kind notes',fasts:'name date start end notes',health:'name date water sleep weight mood notes',appointments:'name professional date time notes done',medications:'name dosage time notes'};
rowFields.assetHistory='name date amount';
rowFields.tasks='name date priority done status categoryId notes';rowFields.taskCategories='name color';rowFields.weeklyPlan='day notes';
rowFields.englishMedia='name kind level status url notes';rowFields.englishScores='name date score reading listening speaking writing notes';rowFields.englishEvents='name date time kind done notes';
rowFields.workoutPlans='name style goal notes';rowFields.workoutExercises='name planId kind muscle sets reps rest load progression image notes';rowFields.workoutSessions='name planId date minutes effort notes';
rowFields.workbooks='name content updatedAt';
rowFields.notebookPages='name space parentId content createdAt updatedAt archived';
const numeric=new Set('sets rest load effort amount contributed target current budget saved price cost total page rating minutes servings water sleep weight'.split(' '));
const boolean=new Set(['paid','done','archived']);
for(const key of ['score','reading','listening','speaking','writing'])numeric.add(key);
export function upgradeState(value){
 if(value?.schema===1&&value.workbooks===undefined)value.workbooks=[];
 if(value?.schema===1&&value.notebookPages===undefined)value.notebookPages=[];
 if(value?.schema===1){for(const key of ['englishMedia','englishScores','englishEvents'])if(value[key]===undefined)value[key]=[];}
 return upgradeTasks(value);
}
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00'))&&new Date(v+'T12:00:00').toISOString().slice(0,10)===v;
export function validateState(value) {
  upgradeState(value);
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.schema !== 1) throw new Error('Formato de backup incompatível.');
  if (!value.profile || typeof value.profile !== 'object' || typeof value.profile.name !== 'string' || !value.profile.name.trim() || value.profile.name.length > 120 || !Number.isInteger(value.profile.readingGoal) || value.profile.readingGoal<1 || value.profile.readingGoal>10000 || !Number.isFinite(value.profile.waterGoal) || value.profile.waterGoal<1 || value.profile.waterGoal>20000) throw new Error('Perfil inválido.');
  if(!Number.isSafeInteger(value.revision)||value.revision<0||typeof value.demo!=='boolean')throw new Error('Versão de dados inválida.');
  if(value.taskBoardVersion!==1)throw new Error('Versão do quadro de tarefas inválida.');
  if(Object.keys(value).some(k=>!['schema','revision','demo','profile','taskBoardVersion',...lists].includes(k))||Object.keys(value.profile).some(k=>!['name','readingGoal','waterGoal'].includes(k)))throw new Error('O backup possui campos desconhecidos.');
  for (const key of lists) {
    if (!Array.isArray(value[key]) || value[key].length > 20000) throw new Error(`Lista inválida: ${key}`);
    const ids = new Set();
    for (const row of value[key]) {
      if (!row || typeof row !== 'object' || Array.isArray(row) || typeof row.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(row.id) || ids.has(row.id)) throw new Error(`Registro inválido: ${key}`);
      ids.add(row.id);
      if(['meals','recipes','foodLog'].includes(key))for(const field of ['calories','protein','carbs','fat','fiber']){const n=row[field];if(n!==undefined&&n!==''&&(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1000000))throw new Error(`Nutriente inválido: ${field}`)}
      for(const field of rowFields[key].split(' ')){
        const item=row[field];const type=numeric.has(field)?'number':boolean.has(field)?'boolean':'string';
        if(key==='englishScores'&&['reading','listening','speaking','writing'].includes(field)&&item==='')continue;
        if(typeof item!==type)throw new Error(`Campo ausente ou inválido: ${key}.${field}`);
        if(type==='number'&&(!Number.isFinite(item)||item<0||item>1e12))throw new Error(`Valor inválido: ${key}.${field}`);
        if(['date','started','deadline'].includes(field)&&!((['started','deadline'].includes(field)||key==='tasks')&&item==='')&&!validDate(item))throw new Error(`Data inválida: ${key}.${field}`);
        if(['time','start','end'].includes(field)&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(item))throw new Error(`Horário inválido: ${key}.${field}`);
      }
      if(row.name!==undefined&&!row.name.trim())throw new Error(`Nome vazio: ${key}`);
      if(['workoutPlans','workoutExercises'].includes(key)&&!['Musculação','Calistenia','Misto'].includes(row[key==='workoutPlans'?'style':'kind']))throw new Error('Modalidade de treino inválida.');
      if(key==='workoutExercises'&&(row.sets>100||row.sets<1||!Number.isInteger(row.sets)||row.rest>3600||row.load>2000))throw new Error('Séries, descanso ou carga inválidos.');
      if(key==='workoutSessions'&&(row.minutes<=0||row.minutes>1440||row.effort>10))throw new Error('Duração ou esforço inválido.');
      if(key==='workoutExercises'&&row.image&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(row.image)){let u;try{u=new URL(row.image)}catch{throw new Error('Imagem inválida.')}if(u.protocol!=='https:')throw new Error('Use um link de imagem HTTPS.');}
      if(key==='tasks'&&(!['low','high'].includes(row.urgency)||!['low','high'].includes(row.importance)))throw Error('Urgência ou importância inválida.');
      if(key==='tasks'&&(!taskStatuses.includes(row.status)||!taskPriorities.includes(row.priority)||row.done!==(row.status==='Feito')))throw new Error('Status ou prioridade da tarefa inválido.');
      if(key==='weeklyPlan'&&!['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'].includes(row.day))throw new Error('Dia do planejamento inválido.');
      if(key==='taskCategories'&&!/^#[a-fA-F0-9]{6}$/.test(row.color))throw new Error('Cor da categoria inválida.');
      if(key==='englishScores'&&['score','reading','listening','speaking','writing'].some(f=>row[f]!==''&&(row[f]<10||row[f]>160||!Number.isInteger(row[f]))))throw new Error('Informe notas inteiras de 10 a 160.');
      if(key==='englishMedia'&&row.url){let url;try{url=new URL(row.url)}catch{throw new Error('Link inválido.')}if(!['https:','http:'].includes(url.protocol))throw new Error('Use um link http ou https.');}
      if(key==='transactions'&&(!['Receita','Despesa'].includes(row.type)||row.amount<=0))throw new Error('Lançamento financeiro inválido.');
      if(['meals','schedule'].includes(key)&&!['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'].includes(row.day))throw new Error('Dia da semana inválido.');
      if(key==='categories'&&!/^#[a-fA-F0-9]{6}$/.test(row.color))throw new Error('Cor inválida.');
      if(key==='books'&&(row.page>row.total||row.total<1||row.rating>5||![row.page,row.total,row.rating].every(Number.isInteger)||!['Quero ler','Lendo','Lido'].includes(row.status)))throw new Error('Dados do livro inválidos.');
      if(key==='health'&&row.sleep>24)throw new Error('O sono deve ser informado em horas, até 24.');
      for (const [field, item] of Object.entries(row)) {
        if (['__proto__','constructor','prototype'].includes(field) || !['string','number','boolean'].includes(typeof item) || (typeof item === 'number' && !Number.isFinite(item)) || (typeof item === 'string' && item.length > (key==='workbooks'&&field==='content'?16000000:key==='tasks'&&['rich','tags','attachments','checklist','links'].includes(field)?2000000:key==='notebookPages'&&field==='content'&&row.space==='scalidraw'?2000000:key==='workoutExercises'&&field==='image'?300000:20000))) throw new Error(`Campo inválido: ${key}.${field}`);
      }
    }
  }
  for(const row of value.workbooks)validateWorkbook(JSON.parse(row.content));
  for(const t of value.tasks){if(t.color!==undefined&&t.color!==''&&!/^#[a-f0-9]{6}$/i.test(t.color))throw Error('Cor de tarefa inválida.');for(const key of ['tags','attachments','checklist'])if(t[key]!==undefined){let a;try{a=JSON.parse(t[key])}catch{throw Error('Metadados de tarefa inválidos.')}if(!Array.isArray(a)||a.some(x=>key==='tags'?typeof x!=='string':key==='checklist'?!x||typeof x.text!=='string'||typeof x.done!=='boolean':!x||typeof x.id!=='string'||typeof x.name!=='string'||typeof x.type!=='string'||!Number.isFinite(x.size)||x.size<0))throw Error('Metadados de tarefa inválidos.')}}
  const noteMap=new Map(value.notebookPages.map(n=>[n.id,n]));
  for(const note of value.notebookPages){
    if(!['motion','ocidian','scalidraw'].includes(note.space)||note.name.length>180||!Number.isFinite(Date.parse(note.createdAt))||!Number.isFinite(Date.parse(note.updatedAt)))throw new Error('Página de notas inválida.');
    if(note.parentId&&(!noteMap.has(note.parentId)||noteMap.get(note.parentId).space!==note.space))throw new Error('Página superior ausente ou de outra área.');
    const seen=new Set([note.id]);let parent=note.parentId;
    while(parent){if(seen.has(parent)||seen.size>50)throw new Error('Hierarquia de páginas circular ou muito profunda.');seen.add(parent);parent=noteMap.get(parent)?.parentId||'';}
    if(note.space==='scalidraw'){let shapes;try{shapes=JSON.parse(note.content)}catch{throw new Error('Quadro inválido.')}if(!Array.isArray(shapes)||shapes.length>5000||shapes.some(s=>!s||typeof s.id!=='string'||!['pen','rect','ellipse','diamond','line','arrow','text'].includes(s.type)||!(/^(?:#[0-9a-f]{3,8}|white|black|red|blue|green|gray|grey|orange|purple|pink|yellow|transparent|none)$/i.test(s.color))||![s.x,s.y,s.x2,s.y2].every(Number.isFinite)||(s.type==='pen'&&(!Array.isArray(s.points)||s.points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))))||(s.type==='text'&&typeof s.text!=='string')))throw new Error('Desenho inválido.');}
    if(note.space==='motion'){
      let blocks;try{blocks=JSON.parse(note.content)}catch{throw new Error('Blocos da página inválidos.')}
      if(!Array.isArray(blocks)||blocks.length>200)throw new Error('A página aceita até 200 blocos.');
      const ids=new Set();for(const b of blocks){if(!b||typeof b.id!=='string'||ids.has(b.id)||!['text','h1','h2','h3','bullet','number','todo','quote','code','divider','callout','toggle','page','image'].includes(b.type)||typeof b.text!=='string'||b.text.length>15000||typeof b.done!=='boolean')throw new Error('Bloco de notas inválido.');ids.add(b.id)}
    }
  }
  const plans=new Set(value.workoutPlans.map(r=>r.id));if(value.workoutExercises.some(r=>!plans.has(r.planId))||value.workoutSessions.some(r=>r.planId&&!plans.has(r.planId)))throw new Error('Treino associado ausente.');
  const categories=new Set(value.categories.map(c=>c.id));const habits=new Set(value.habits.map(c=>c.id));
  const taskCategories=new Set(value.taskCategories.map(c=>c.id));if(value.tasks.some(t=>t.categoryId&&!taskCategories.has(t.categoryId)))throw new Error('Categoria de tarefa ausente.');
  if(new Set(value.weeklyPlan.map(r=>r.day)).size!==value.weeklyPlan.length)throw new Error('Dia duplicado no planejamento semanal.');
  if(value.shopping.some(r=>!categories.has(r.categoryId))||value.habitChecks.some(r=>!habits.has(r.habitId)))throw new Error('O backup possui vínculos ausentes.');
  for(const [key,getUnique] of [['meals',r=>r.day+'|'+r.kind],['health',r=>r.date],['habitChecks',r=>r.habitId+'|'+r.date]]){
    const seen=new Set();for(const row of value[key]){const id=getUnique(row);if(seen.has(id))throw new Error(`Registro duplicado: ${key}`);seen.add(id)}
  }
  return value;
}
export function blankState() {
  return upgradeTasks({schema:1,revision:0,demo:false,profile:{name:'Matheus',readingGoal:12,waterGoal:2000},...Object.fromEntries(lists.map(key=>[key,[]]))});
}
export function seedState() {
  const s=blankState();s.demo=true;
  const now=new Date();const month=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const date=d=>`${month}-${String(Math.min(d,new Date(now.getFullYear(),now.getMonth()+1,0).getDate())).padStart(2,'0')}`;
  const add=(key,rows)=>s[key]=rows.map((r,i)=>({id:`${key}-${i+1}`,...r}));
  add('transactions',[
    {name:'Salário',type:'Receita',category:'Trabalho',amount:6000,date:date(1),paid:true},
    {name:'Aluguel',type:'Despesa',category:'Moradia',amount:1300,date:date(3),paid:true},
    {name:'Compras da semana',type:'Despesa',category:'Alimentação',amount:590,date:date(4),paid:true},
    {name:'Curso de inglês',type:'Despesa',category:'Educação',amount:450,date:date(5),paid:true},
    {name:'Luz',type:'Despesa',category:'Contas da casa',amount:125,date:date(Math.min(now.getDate()+2,28)),paid:false},
    {name:'Internet',type:'Despesa',category:'Contas da casa',amount:110,date:date(10),paid:false},
    {name:'Cinema e jantar',type:'Despesa',category:'Lazer',amount:220,date:date(4),paid:true},
    {name:'Academia',type:'Despesa',category:'Saúde',amount:129.9,date:date(6),paid:true},
    {name:'Transporte',type:'Despesa',category:'Transporte',amount:247.77,date:date(4),paid:true},
    {name:'Aporte mensal',type:'Despesa',category:'Investimentos',amount:700,date:date(2),paid:true}
  ]);
  add('investments',[{name:'Reserva de emergência',kind:'Renda fixa',amount:10000,contributed:9200},{name:'Tesouro IPCA+',kind:'Tesouro direto',amount:3000,contributed:2800},{name:'ETF de ações',kind:'Renda variável',amount:1500,contributed:1600}]);
  add('assetHistory',[10000,10800,11600,12400,13300,14500].map((amount,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);return {name:'Patrimônio investido',date:localISO(d),amount}}));
  add('goals',[{name:'Reserva de 6 meses',target:24000,current:10000,date:`${now.getFullYear()+1}-06-30`,area:'Finanças'},{name:'Conhecer um lugar novo',target:5000,current:1250,date:`${now.getFullYear()+1}-03-01`,area:'Pessoal'}]);
  add('trips',[{name:'Fim de semana na serra',destination:'Serra da Mantiqueira',date:`${now.getFullYear()+1}-03-01`,budget:2500,saved:800,notes:'Pesquisar pousadas e trilhas.'}]);
  add('limits',[{name:'Alimentação',amount:900},{name:'Lazer',amount:350},{name:'Transporte',amount:400}]);
  add('habits',[{name:'Beber 2L de água',icon:'💧'},{name:'Treinar',icon:'🏋️'},{name:'Ler 30min',icon:'📖'},{name:'Meditar 10min',icon:'🧘'},{name:'Dormir até 23h',icon:'🌙'},{name:'Sem celular após 22h',icon:'📵'}]);
  const monday=new Date(now);monday.setDate(now.getDate()-((now.getDay()+6)%7));
  s.habits.forEach((h,j)=>{for(let i=0;i<7;i++){const d=new Date(monday);d.setDate(d.getDate()+i);if(d<=now && (i+j)%4!==2)s.habitChecks.push({id:`check-${j}-${i}`,habitId:h.id,date:localISO(d)})}});
  add('schedule',[{name:'Acordar',day:'Segunda',time:'07:00'},{name:'Banho + café da manhã',day:'Segunda',time:'08:00'},{name:'Treino',day:'Segunda',time:'09:00'},{name:'Trabalhar',day:'Segunda',time:'10:00'},{name:'Leitura',day:'Segunda',time:'20:00'},{name:'Treino',day:'Terça',time:'09:00'},{name:'Trabalhar',day:'Terça',time:'10:00'},{name:'Caminhada',day:'Quarta',time:'09:00'},{name:'Treino',day:'Quinta',time:'09:00'},{name:'Revisar a semana',day:'Sexta',time:'17:00'},{name:'Feira',day:'Sábado',time:'09:00'}]);
  add('tasks',[{name:'Organizar os exames',date:date(now.getDate()),priority:'Alta',done:false},{name:'Planejar a próxima semana',date:date(Math.min(now.getDate()+2,28)),priority:'Normal',done:false}]);
  add('journal',[{name:'Um passo de cada vez',date:date(now.getDate()),mood:'Bem',notes:'Quero criar uma rotina com mais espaço para o que importa.'}]);
  add('reviews',[]);add('focus',[]);
  add('categories',[{name:'Hortifruti',color:'#38a536',icon:'🥬'},{name:'Açougue e Peixaria',color:'#c63734',icon:'🥩'},{name:'Laticínios e Frios',color:'#d7ad19',icon:'🥛'},{name:'Mercearia',color:'#7548c7',icon:'🥫'},{name:'Padaria',color:'#db921b',icon:'🥖'},{name:'Congelados',color:'#d4ae15',icon:'🍦'},{name:'Limpeza',color:'#20a4b5',icon:'🧽'},{name:'Higiene Pessoal',color:'#309dd0',icon:'🧴'},{name:'Bebidas',color:'#7851c9',icon:'🧃'}]);
  const goods=[['Cebola roxa','Berinjela','Alho','Batata','Cenoura','Maçã','Banana','Melão'],['Carne moída','Filé mignon','Sobrecoxa','Peito de frango','Salmão'],['Leite desnatado','Iogurte grego','Requeijão light','Queijo','Ovos'],['Azeite de oliva','Lentilha','Macarrão','Extrato de tomate','Açúcar','Milho','Creme de leite','Café'],['Pão francês','Pão de forma','Bolo de laranja'],['Sorvete','Pão de queijo','Pizza congelada','Batata frita'],['Esponja','Sabão','Detergente'],['Lenços umedecidos','Cotonetes','Shampoo'],['Suco de uva','Café','Água com gás','Chá']];
  goods.forEach((rows,i)=>rows.forEach((name,j)=>s.shopping.push({id:`shop-${i}-${j}`,name,categoryId:s.categories[i].id,done:[0,1,4].includes(j)&&i%3===0,quantity:'1',price:0})));
  add('rooms',[{name:'Sala',notes:'Plantas, sofá e estante.'},{name:'Cozinha',notes:'Revisar a despensa aos sábados.'}]);
  add('chores',[{name:'Lavar roupa',frequency:'Semanal',person:'Eu',date:date(7),done:false},{name:'Limpar a cozinha',frequency:'Diária',person:'Eu',date:date(now.getDate()),done:false}]);
  add('pantry',[{name:'Arroz',quantity:'2 kg',date:date(28),minimum:'1 kg'},{name:'Café',quantity:'500 g',date:date(20),minimum:'250 g'}]);
  add('maintenance',[{name:'Limpar filtro do ar',date:date(25),cost:0,done:false}]);
  add('household',[{name:'Divisão das tarefas',person:'Eu',notes:'Combinar a organização da semana.'}]);
  add('security',[{name:'Conferir portas e janelas',done:false,notes:'Antes de dormir.'}]);
  add('utilities',[{name:'Internet',contact:'Anotar telefone do provedor',notes:'Plano residencial'}]);
  add('books',[{name:'Memórias póstumas de Brás Cubas',author:'Machado de Assis',total:240,page:160,status:'Lendo',started:date(1),deadline:date(28),rating:0,notes:'Um narrador que transforma cada página em uma surpresa.'},{name:'Hábitos atômicos',author:'James Clear',total:320,page:108,status:'Lendo',started:date(1),deadline:`${now.getFullYear()+1}-01-10`,rating:0,notes:''},{name:'O pequeno príncipe',author:'Antoine de Saint-Exupéry',total:96,page:96,status:'Lido',started:date(1),deadline:date(5),rating:5,notes:''},{name:'Dom Casmurro',author:'Machado de Assis',total:256,page:0,status:'Quero ler',started:'',deadline:'',rating:0,notes:''}]);
  add('quotes',[{name:'A leitura abre espaço para outras vidas.',book:'Anotação pessoal',page:0,notes:'O que quero levar para a minha rotina?'}]);add('loans',[]);
  const menus=[['Pão integral + ovo + café','Frango grelhado + arroz + brócolis','Iogurte + granola','Sopa de legumes'],['Tapioca com queijo + suco verde','Strogonoff de frango + arroz','Banana com pasta de amendoim','Sanduíche natural'],['Vitamina de banana + aveia','Macarrão à bolonhesa','Mix de castanhas','Omelete de queijo'],['Ovos mexidos + torrada','Carne moída + batata-doce + salada','Fruta + iogurte','Sopa de abóbora'],['Panqueca de aveia','Peixe assado + purê + salada','Vitamina de frutas','Wrap de frango'],['Café da manhã reforçado','Arroz + feijão + carne + salada','Shake de proteína + banana','Pizza caseira'],['Frutas + pão com queijo','Almoço em família','Iogurte natural','Salada com ovos']];
  const days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  menus.forEach((rows,i)=>rows.forEach((name,j)=>s.meals.push({id:`meal-${i}-${j}`,day:days[i],kind:['Café da manhã','Almoço','Lanche','Jantar'][j],name,ingredients:'',notes:''})));
  add('recipes',[{name:'Panqueca de aveia',ingredients:'2 ovos\n1 banana\n3 colheres de aveia',notes:'Misturar e dourar em uma frigideira.',minutes:10,servings:1}]);
  add('foodLog',[]);add('fasts',[]);
  add('health',[{name:'Registro da manhã',date:date(now.getDate()),water:500,sleep:7.5,weight:74.2,mood:'Bem',notes:'Dados fictícios de demonstração.'}]);
  add('appointments',[{name:'Consulta de rotina',professional:'Clínico geral',date:`${now.getFullYear()+1}-01-15`,time:'10:00',notes:'Levar exames anteriores.',done:false}]);
  add('medications',[]);
  return upgradeState(s);
}
function localISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
