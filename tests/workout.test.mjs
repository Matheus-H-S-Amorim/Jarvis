import {localAnswer} from '../public/local-assistant.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {blankState,validateState} from '../lib/state.mjs';
import {openStorage} from '../lib/storage.mjs';
function fixture(){const s=blankState();s.workoutPlans.push({id:'p',name:'Força A',style:'Misto',goal:'Força',notes:''});s.workoutExercises.push({id:'e',name:'Barra fixa',planId:'p',kind:'Calistenia',muscle:'Costas',sets:3,reps:'6–8',rest:90,load:0,progression:'Com elástico',image:'data:image/webp;base64,UklGRg==',notes:''});s.workoutSessions.push({id:'s',name:'Força A',planId:'p',date:'2026-11-05',minutes:42,effort:7,notes:'3 séries'});return s}
test('migração de backups antigos acrescenta treino sem mudar registros existentes',()=>{const s=blankState();delete s.workoutPlans;delete s.workoutExercises;delete s.workoutSessions;const profile=structuredClone(s.profile);validateState(s);assert.deepEqual(s.workoutPlans,[]);assert.deepEqual(s.profile,profile)});
test('treinos, fotos e sessões sobrevivem ao SQLite e validam vínculos e limites',async()=>{const dir=await mkdtemp(path.join(tmpdir(),'vida-workout-'));let db;try{db=openStorage(dir);const s=fixture();db.save(s);assert.deepEqual(db.load(),s);for(const modify of [x=>x.workoutExercises[0].planId='ausente',x=>x.workoutExercises[0].image='javascript:alert(1)',x=>x.workoutSessions[0].minutes=0,x=>x.workoutSessions[0].effort=11]){const bad=structuredClone(s);modify(bad);assert.throws(()=>validateState(bad))}}finally{db?.close();await rm(dir,{recursive:true,force:true})}});

test('assistente consulta sessões de Treino sem depender de hábitos',()=>{const s=fixture();assert.match(localAnswer(s,'Fiz exercício hoje?','2026-11-05').text,/42 minutos/);assert.match(localAnswer(s,'Fiz exercício hoje?','2026-11-04').text,/ausência de registro/)});
