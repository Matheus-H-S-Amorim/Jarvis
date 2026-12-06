import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seedState,blankState,upgradeState,validateState} from '../lib/state.mjs';
import {moveTask,defaultTaskCategories} from '../public/task-state.js';

test('migração preserva tarefas antigas e acrescenta as seis categorias solicitadas',()=>{
 const s=seedState();delete s.taskBoardVersion;delete s.taskCategories;delete s.weeklyPlan;
 s.tasks=[{id:'legacy-1',name:'Antes da atualização',date:'2026-11-05',priority:'Alta',done:false},{id:'legacy-2',name:'Já concluída',date:'2026-11-05',priority:'Normal',done:true}];
 validateState(s);assert.equal(s.tasks[0].status,'Fazer');assert.equal(s.tasks[1].status,'Feito');assert.equal(s.tasks[0].name,'Antes da atualização');assert.deepEqual(s.taskCategories.map(c=>c.name),['Insper','Pessoal','DesComp','Cloud','MDados','RSocias']);
 const before=JSON.stringify(s);upgradeState(s);assert.equal(JSON.stringify(s),before);
});
test('transições mantêm status e conclusão em sincronia, inclusive reabrir',()=>{
 const s=seedState();const t=s.tasks[0];moveTask(t,'Fazendo');assert.equal(t.done,false);moveTask(t,'Feito');assert.equal(t.done,true);moveTask(t,'Fazer');assert.equal(t.done,false);validateState(s);assert.throws(()=>moveTask(t,'Qualquer'));
 t.done=true;assert.throws(()=>validateState(s),/Status/);
});
test('tarefas sem prazo, categorias e modelo semanal são persistíveis e validados',()=>{
 const s=blankState();s.tasks.push({id:'new-task',name:'Preparar aula',date:'',priority:'Crítica',done:false,status:'Fazendo',categoryId:s.taskCategories[0].id,notes:'Anotar dúvidas'});s.weeklyPlan.push({id:'week-one',day:'Segunda',notes:'Estudar\nTreinar'});validateState(s);
 s.weeklyPlan.push({id:'week-two',day:'Segunda',notes:'Duplicado'});assert.throws(()=>validateState(s),/duplicado/);s.weeklyPlan.pop();s.tasks[0].categoryId='categoria-ausente';assert.throws(()=>validateState(s),/Categoria/);
});
