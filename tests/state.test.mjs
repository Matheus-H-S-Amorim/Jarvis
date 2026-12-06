import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seedState,blankState,validateState,lists} from '../lib/state.mjs';

test('demonstração tem estrutura válida e totais financeiros coerentes',()=>{
  const s=validateState(seedState());
  const income=s.transactions.filter(t=>t.type==='Receita').reduce((a,r)=>a+r.amount,0);
  const expense=s.transactions.filter(t=>t.type==='Despesa').reduce((a,r)=>a+r.amount,0);
  assert.equal(income,6000);assert.ok(Math.abs(expense-3872.67)<0.001);
  assert.equal(s.investments.reduce((a,r)=>a+r.amount,0),14500);
  assert.equal(s.categories.length,9);assert.equal(s.meals.length,28);
});
test('espaço vazio e vínculos iniciais são válidos',()=>{
  assert.equal(validateState(blankState()).demo,false);
  for(const key of lists)assert.ok(Array.isArray(blankState()[key]));
});
test('backup inválido, IDs duplicados e campos incompletos são rejeitados',()=>{
  assert.throws(()=>validateState({schema:2}));
  const s=seedState();s.transactions.push({...s.transactions[0]});assert.throws(()=>validateState(s),/Registro inválido/);
  const a=seedState();a.books[0].page=999;assert.throws(()=>validateState(a),/livro/);
  const b=seedState();b.transactions[0].amount='6000';assert.throws(()=>validateState(b),/amount/);
  const c=seedState();c.categories[0].id='x" onclick="bad';assert.throws(()=>validateState(c));
});
test('não aceita vínculos órfãos ou registros diários duplicados',()=>{
  const s=seedState();s.categories=[];assert.throws(()=>validateState(s),/vínculos/);
  const a=seedState();a.health.push({...a.health[0],id:'extra'});assert.throws(()=>validateState(a),/duplicado/);
});
test('datas, horários, números e preferências são verificados',()=>{
  for(const apply of [s=>s.transactions[0].date='2026-02-31',s=>s.schedule[0].time='27:90',s=>s.profile.waterGoal='<img>',s=>s.health[0].sleep=30,s=>s.transactions[0].amount=-1]){
    const s=seedState();apply(s);assert.throws(()=>validateState(s));
  }
});
