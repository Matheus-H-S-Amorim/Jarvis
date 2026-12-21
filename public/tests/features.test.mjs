import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankState,seedState,validateState,upgradeState} from '../lib/state.mjs';
import {nutritionTotals,scaledNutrition,macroLine} from '../public/nutrition.js';

test('backups antigos ganham listas de inglês sem mudar registros existentes',()=>{
 const state=seedState();const transactions=JSON.stringify(state.transactions);delete state.englishMedia;delete state.englishScores;delete state.englishEvents;
 validateState(state);assert.deepEqual(state.englishScores,[]);assert.equal(JSON.stringify(state.transactions),transactions);
});
test('nutrição é opcional, mantém vazio diferente de zero e soma por campo',()=>{
 const rows=[{calories:400,protein:25,carbs:40,fat:10},{calories:'',protein:0},{protein:10}];const totals=nutritionTotals(rows);
 assert.equal(totals.calories.value,400);assert.equal(totals.calories.known,1);assert.equal(totals.calories.count,3);assert.equal(totals.protein.value,35);assert.equal(totals.protein.known,3);assert.equal(totals.fiber.known,0);
 assert.deepEqual(scaledNutrition(rows[0],.5),{calories:200,protein:12.5,carbs:20,fat:5});assert.equal(macroLine({calories:''}),'');
 const state=seedState();state.recipes[0].protein='';validateState(state);state.recipes[0].protein=-5;assert.throws(()=>validateState(state),/Nutriente/);
});
test('notas DET têm limites e subnotas vazias; agenda e materiais são validados',()=>{
 const state=blankState();state.englishScores.push({id:'sim-1',name:'Prática',date:'2026-11-07',score:110,reading:'',listening:105,speaking:'',writing:'',notes:''});validateState(state);
 state.englishScores[0].score=161;assert.throws(()=>validateState(state),/notas/);state.englishScores[0].score=110;
 state.englishMedia.push({id:'media-1',name:'Teste',kind:'Série',level:'Livre',status:'Quero estudar',url:'javascript:alert(1)',notes:''});assert.throws(()=>validateState(state),/http/);
 state.englishMedia[0].url='https://example.org';validateState(state);
 state.englishEvents.push({id:'event-1',name:'Simulado',date:'2026-11-07',time:'10:00',kind:'Simulado',done:false,notes:''});validateState(state);
});
