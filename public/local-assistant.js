const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const brl=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const sum=(rows,key)=>rows.reduce((a,r)=>a+Number(r[key]||0),0);
const names=rows=>rows.slice(0,12).map(r=>'• '+r.name+(r.date?' ('+r.date.split('-').reverse().join('/')+')':'')).join('\n');
export function localAnswer(state,message,date){
 const q=normalize(message);
 if(/\bontem\b/.test(q)){const previous=new Date(date+'T12:00:00');previous.setDate(previous.getDate()-1);date=`${previous.getFullYear()}-${String(previous.getMonth()+1).padStart(2,'0')}-${String(previous.getDate()).padStart(2,'0')}`;}
 const month=date.slice(0,7),health=state.health.find(r=>r.date===date);
 const stamp=date.split('-').reverse().join('/');
 const result=(text,action)=>({text:(state.demo?'Dados de demonstração.\n\n':'')+text,action:action||null,source:'local'});
 const water=()=>health?`Em ${stamp}, há ${health.water} ml de água registrados, de uma meta pessoal de ${state.profile.waterGoal} ml. Faltam ${Math.max(0,state.profile.waterGoal-health.water)} ml para a meta informada.`:`Não há registro de água em ${stamp}. Isso não significa que você não bebeu água; apenas que não foi registrado.`;
 const tasks=state.tasks.filter(r=>!r.done&&r.date<=date).sort((a,b)=>a.date.localeCompare(b.date));
 const books=state.books.filter(r=>r.status==='Lendo');
 if(/(registr|adicion|bebi|tomei|anot).*(\d+)\s*(ml|litro|litros|l\b)/.test(q)&&/agua|hidrat/.test(q)){
  const match=q.match(/(\d+(?:[.,]\d+)?)\s*(ml|litros?|l\b)/);const amount=Number(match[1].replace(',','.'))*(match[2]==='ml'?1:1000);
  if(amount<=0||amount>5000)return result('Informe uma quantidade entre 1 e 5.000 ml por registro.');
  return result(`Posso adicionar ${amount} ml ao total registrado em ${stamp}. Confirme no botão abaixo.`,{kind:'water',amount,date});
 }
 if(/agua|hidrat/.test(q))return result(water());
 if(/trein|exerc|academia|atividade fisica/.test(q)){
  const sessions=(state.workoutSessions||[]).filter(r=>r.date===date);
  if(sessions.length)return result(`Treinos registrados em ${stamp}:\n`+sessions.map(r=>`• ${r.name}: ${r.minutes} min; esforço ${r.effort}/10`).join('\n')+`\nTotal: ${sum(sessions,'minutes')} minutos. Estes registros vêm da área Treino.`);
  const habits=state.habits.filter(r=>/trein|exerc|academia|caminh|corrida/.test(normalize(r.name)));
  if(!habits.length)return result('Não há sessão de treino registrada nesta data nem hábito de exercício cadastrado. Você pode registrar uma sessão em Treino. A ausência de registro não prova que você não treinou.');
  const rows=habits.map(r=>({r,done:state.habitChecks.some(c=>c.habitId===r.id&&c.date===date)}));
  if(/marq|marc|conclu|fiz|registr/.test(q)&&rows.length===1&&!rows[0].done)return result(`Posso marcar “${rows[0].r.name}” em ${stamp}. Confirme abaixo.`,{kind:'habit',id:rows[0].r.id,date});
  return result(`Exercícios em ${stamp}:\n`+rows.map(({r,done})=>`• ${r.name}: ${done?'marcado como concluído':'sem marcação'}`).join('\n')+'\nA ausência de marcação não prova que a atividade não aconteceu.');
 }
 if(/livro|leitur|ler|pagina|estante/.test(q))return result(books.length?`Você tem ${books.length} livros em andamento:\n`+books.map(b=>{const remaining=b.total-b.page;const days=b.deadline?Math.max(1,Math.ceil((new Date(b.deadline+'T12:00:00')-new Date(date+'T12:00:00'))/86400000)):0;return `• ${b.name}: página ${b.page}/${b.total}; faltam ${remaining}.${days?' Meta: '+Math.ceil(remaining/days)+' páginas/dia até '+b.deadline.split('-').reverse().join('/')+'.':''}`}).join('\n'):'Nenhum livro está marcado como “Lendo”. Abra Leitura para escolher o próximo.');
 if(/financ|gast|despes|receit|saldo|dinheiro|conta|invest|patrimonio|orcamento/.test(q)){
  const rows=state.transactions.filter(r=>r.date.startsWith(month));const income=sum(rows.filter(r=>r.type==='Receita'),'amount'),expense=sum(rows.filter(r=>r.type==='Despesa'),'amount');const pending=rows.filter(r=>r.type==='Despesa'&&!r.paid);
  return result(`Finanças de ${month.split('-').reverse().join('/')} (valores previstos):\n• Receitas: ${brl(income)}\n• Despesas: ${brl(expense)}\n• Saldo: ${brl(income-expense)}\n• Carteira atual informada: ${brl(sum(state.investments,'amount'))}\n• Contas em aberto: ${pending.length}, total ${brl(sum(pending,'amount'))}.\n${names(pending)}\nOs valores são registros manuais; não consultei bancos.`);
 }
 if(/comid|aliment|refeic|cardap|almoc|jantar|cafe da manha|dieta/.test(q)){
  const day=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][new Date(date+'T12:00:00').getDay()];const planned=state.meals.filter(r=>r.day===day),logged=state.foodLog.filter(r=>r.date===date);
  return result(`Cardápio planejado para ${day.toLowerCase()}:\n${planned.map(r=>'• '+r.kind+': '+r.name).join('\n')||'Nenhuma refeição planejada.'}\n\nDiário alimentar de ${stamp}:\n${names(logged)||'Nenhum consumo registrado.'}\nPlanejar uma refeição não significa que ela foi consumida.`);
 }
 if(/mercado|compr|despensa|casa|manutenc|comodo|co-op|seguranc|utilidade|contato|telefone/.test(q)){
  const missing=state.shopping.filter(r=>!r.done);const chores=state.chores.filter(r=>!r.done);const maintenance=state.maintenance.filter(r=>!r.done);
  return result(`Casa e compras:\n${missing.length} itens pendentes no mercado:\n${names(missing)||'Lista em dia.'}\n\nTarefas da casa:\n${names(chores)||'Nenhuma pendência.'}\n\nManutenções:\n${names(maintenance)||'Nenhuma pendência.'}\n\nDespensa:\n${state.pantry.slice(0,12).map(r=>'• '+r.name+': '+r.quantity+'; validade '+r.date.split('-').reverse().join('/')).join('\n')||'Nenhum item.'}\n\nContatos úteis:\n${state.utilities.slice(0,12).map(r=>'• '+r.name+': '+r.contact).join('\n')||'Nenhum contato.'}`);
 }
 if(/saude|sono|dormi|peso|humor|bem.estar|consulta|exame|medic/.test(q))return result(`Bem-estar em ${stamp}:\n${health?`• Sono informado: ${health.sleep} h\n• Água: ${health.water} ml\n• Peso: ${health.weight||'não informado'}${health.weight?' kg':''}\n• Humor: ${health.mood}`:'Sem check-in registrado.'}\n\nConsultas ainda não concluídas:\n${names(state.appointments.filter(r=>!r.done))||'Nenhuma.'}\n\nMedicamentos cadastrados:\n${state.medications.map(r=>'• '+r.name+' — '+r.dosage+' às '+r.time).join('\n')||'Nenhum.'}\nUse doses e metas orientadas pelos profissionais que acompanham você.`);
 if(/meta|desejo|viag|objetivo/.test(q))return result(`Metas:\n${state.goals.map(r=>`• ${r.name}: ${r.current} de ${r.target} (${r.target?Math.round(r.current/r.target*100):0}%).`).join('\n')||'Nenhuma meta cadastrada.'}\n\nViagens:\n${names(state.trips)||'Nenhuma viagem cadastrada.'}`);
 if(/diario|revisao|foco/.test(q))return result(`Registros pessoais:\n• Diário: ${state.journal.length} entradas.\n• Revisões: ${state.reviews.length}.\n• Foco: ${sum(state.focus,'minutes')} minutos em ${state.focus.length} sessões.\n\nEntradas do diário:\n${names(state.journal.slice(-5))||'Nenhuma entrada.'}`);
 if(/habito/.test(q)){const checks=state.habitChecks.filter(c=>c.date===date);return result(`Hábitos em ${stamp}: ${checks.length}/${state.habits.length} marcados.\n`+state.habits.map(h=>'• '+h.name+': '+(checks.some(c=>c.habitId===h.id)?'concluído':'sem marcação')).join('\n'))}
 if(/tarefa|fazer|pendenc|agenda|dia|hoje|rotina|prioridade|resumo/.test(q))return result(`Seu dia em ${stamp}:\n\n${water()}\n\nTarefas pendentes para esta data ou atrasadas:\n${names(tasks)||'Nenhuma tarefa pendente.'}\n\nHábitos marcados: ${state.habitChecks.filter(c=>c.date===date).length}/${state.habits.length}.\nLivros em andamento: ${books.length}.\n\nSugestão de organização: revise as tarefas por prazo e prioridade e escolha uma próxima ação. Estas respostas são calculadas localmente a partir dos registros.`);
 return result('Posso consultar seu dia, água, exercícios, hábitos, tarefas, livros, alimentação, finanças, casa, metas e saúde. Experimente “Como está meu dia?” ou “Quanto de água registrei?”. Perguntas sobre seus dados ficam aqui e nunca são encaminhadas ao Gemini. Para explicações gerais, use a aba Ideias com Gemini.');
}
