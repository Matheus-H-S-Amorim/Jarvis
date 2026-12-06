export const generalTopics={
 pomodoro:{label:'Entender a técnica Pomodoro',prompt:'Explique a técnica Pomodoro para um iniciante, com um exemplo genérico.'},
 planning:{label:'Planejar uma semana com calma',prompt:'Apresente um método simples de planejamento semanal, com um exemplo inteiramente fictício.'},
 reading:{label:'Criar o hábito de leitura',prompt:'Explique estratégias gerais para criar o hábito de leitura, sem recomendações personalizadas.'},
 budget:{label:'Entender um orçamento pessoal',prompt:'Explique receitas, despesas e orçamento com valores totalmente fictícios. Não recomende investimentos.'},
 learning:{label:'Aprender com repetição espaçada',prompt:'Explique repetição espaçada e recuperação ativa, com exemplo genérico de estudo.'},
 organize:{label:'Organizar uma lista de compras',prompt:'Explique como organizar uma lista de compras por categorias, com um exemplo genérico.'}
};
export const GEMINI_MODEL='gemini-3.5-flash-lite';
export const GEMINI_MODELS=['gemini-3.5-flash-lite','gemini-3.8-flash','gemini-2.5-flash'];
export function normalizeApiKey(value){
 if(typeof value!=='string'||!value.trim())throw new Error('Cole o valor da chave de API no campo indicado.');
 const key=value.trim();
 if(key.length>512||/[^\x21-\x7e]/.test(key))throw new Error('Cole somente o valor da chave, sem espaços internos ou quebras de linha.');
 // Key prefixes and lengths are controlled by Google, not by this application.
 return key;
}
export function buildGeneralRequest(topic){
 if(!Object.hasOwn(generalTopics,topic))throw new Error('Escolha um dos temas gerais disponíveis.');
 // Deliberately accepts no chat history, user text, personal records or files.
 return {systemInstruction:{parts:[{text:'Responda em português brasileiro, em até 180 palavras, de forma clara e acolhedora. Esta é uma explicação geral, sem acesso a dados de qualquer pessoa. Não diga que consultou registros.'}]},contents:[{role:'user',parts:[{text:generalTopics[topic].prompt}]}],generationConfig:{maxOutputTokens:3072,temperature:0.5}};
}
export async function askGemini(topic,key,fetcher=fetch,onResponse=()=>{},model=GEMINI_MODEL){
 if(!GEMINI_MODELS.includes(model))throw new Error('Modelo não permitido.');
 const body=buildGeneralRequest(topic);
 let result;try{result=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body),signal:AbortSignal.timeout(30000),redirect:'error'})}catch(cause){const blocked=['EACCES','EPERM'].includes(cause.cause?.code);const error=new Error(blocked?'A rede deste processo está bloqueada pelo ambiente que iniciou o aplicativo. Encerre o servidor e abra INICIAR.cmd pelo Windows. Não houve resposta do Gemini.':'Não foi possível alcançar o Gemini. Nenhuma resposta de IA foi recebida. Tente mais tarde.');error.code=blocked?'NETWORK_BLOCKED':'NETWORK_ERROR';throw error}
 if(!result.ok){const reasons={429:'Cota gratuita do Gemini indisponível ou esgotada.',400:'O Google recusou os parâmetros ou a chave.',401:'A autenticação foi recusada pelo Google.',403:'O Google recusou o acesso: confira a chave, permissões e região.',404:`O modelo ${model} não foi encontrado ou não está disponível para esta chave. Escolha outro modelo explicitamente em Conexão e voz.`,500:'Erro interno do Google.',503:'O Google informou indisponibilidade temporária.'};const error=new Error(`Gemini HTTP ${result.status}: ${reasons[result.status]||'O Google não atendeu à solicitação.'} Nenhuma resposta local foi usada como substituição.`);error.code='HTTP_'+result.status;throw error}
 const data=await result.json();const text=data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('\n').trim();
 if(!text)throw new Error('O Gemini não retornou uma resposta de texto.');onResponse({httpStatus:result.status,model:typeof data.modelVersion==='string'?data.modelVersion:model,inputTokens:Number(data.usageMetadata?.promptTokenCount||0),outputTokens:Number(data.usageMetadata?.candidatesTokenCount||0)});return text.slice(0,12000);
}
