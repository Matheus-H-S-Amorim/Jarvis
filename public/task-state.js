export const taskStatuses=['Fazer','Fazendo','Feito','Fazer Depois'];
export const taskPriorities=['Crítica','Alta','Normal','Baixa'];
export const defaultTaskCategories=[['insper','Insper','#a86a7e'],['pessoal','Pessoal','#72955e'],['descomp','DesComp','#7086bf'],['cloud','Cloud','#5c9eaa'],['mdados','MDados','#9b7cc4'],['rsocias','RSocias','#c19b50']].map(([id,name,color])=>({id:'task-cat-'+id,name,color}));
export function upgradeTasks(value){
 if(!value||typeof value!=='object'||value.schema!==1)return value;
 if(value.taskBoardVersion===undefined){
  if(!Array.isArray(value.taskCategories)||value.taskCategories.length===0)value.taskCategories=defaultTaskCategories.map(c=>({...c}));
  value.taskBoardVersion=1;
 }
 if(value.taskCategories===undefined)value.taskCategories=[];
 if(value.weeklyPlan===undefined)value.weeklyPlan=[];
 for(const key of ['workoutPlans','workoutExercises','workoutSessions'])if(value[key]===undefined)value[key]=[];
 if(Array.isArray(value.tasks))for(const task of value.tasks){if(!task||typeof task!=='object')continue;if(task.status===undefined)task.status=task.done?'Feito':'Fazer';if(task.categoryId===undefined)task.categoryId='';if(task.notes===undefined)task.notes='';if(task.urgency==='medium')task.urgency='low';if(task.importance==='medium')task.importance='low';if(task.urgency===undefined)task.urgency='low';if(task.importance===undefined)task.importance='low';}
 return value;
}
export function moveTask(task,status){if(!taskStatuses.includes(status))throw new Error('Status inválido.');task.status=status;task.done=status==='Feito';}
