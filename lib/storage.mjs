import {DatabaseSync} from 'node:sqlite';
import path from 'node:path';
import {lists,validateState} from './state.mjs';

// Rows are independently addressable; JSON payloads preserve the existing backup contract.
export function openStorage(directory){
 const db=new DatabaseSync(path.join(directory,'vida.sqlite'));
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS records (collection TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL, date TEXT, payload TEXT NOT NULL CHECK(json_valid(payload)), PRIMARY KEY(collection,id));
 CREATE INDEX IF NOT EXISTS records_by_date ON records(collection,date);
 CREATE TABLE IF NOT EXISTS assistant_usage (day TEXT PRIMARY KEY, calls INTEGER NOT NULL DEFAULT 0);`);
 const insert=db.prepare('INSERT INTO records(collection,id,position,date,payload) VALUES(?,?,?,?,?)');
 return {
  load(){const meta=db.prepare('SELECT value FROM metadata WHERE key=?').get('state');if(!meta)return null;const value=JSON.parse(meta.value);for(const list of lists)value[list]=[];for(const row of db.prepare('SELECT collection,payload FROM records ORDER BY collection,position').all()){if(value[row.collection])value[row.collection].push(JSON.parse(row.payload))}return validateState(value)},
  save(state){validateState(state);db.exec('BEGIN IMMEDIATE');try{db.exec('DELETE FROM records');for(const list of lists)state[list].forEach((row,i)=>insert.run(list,row.id,i,row.date||null,JSON.stringify(row)));const meta={...state};for(const list of lists)delete meta[list];db.prepare('INSERT OR REPLACE INTO metadata(key,value) VALUES(?,?)').run('state',JSON.stringify(meta));db.exec('COMMIT')}catch(err){db.exec('ROLLBACK');throw err}},
  reserveCall(day){db.prepare('INSERT OR IGNORE INTO assistant_usage(day,calls) VALUES(?,0)').run(day);return db.prepare('UPDATE assistant_usage SET calls=calls+1 WHERE day=? AND calls<5').run(day).changes===1},
  usage(day){return db.prepare('SELECT calls FROM assistant_usage WHERE day=?').get(day)?.calls||0},
  releaseBlockedCall(day){db.prepare('UPDATE assistant_usage SET calls=MAX(0,calls-1) WHERE day=?').run(day)},
  geminiStatus(){return JSON.parse(db.prepare('SELECT value FROM metadata WHERE key=?').get('gemini-diagnostics')?.value||'{"successes":0,"failures":0}')},
  recordGemini(event){const current=JSON.parse(db.prepare('SELECT value FROM metadata WHERE key=?').get('gemini-diagnostics')?.value||'{"successes":0,"failures":0}');current[event.ok?'successes':'failures']++;current.last={...event,time:new Date().toISOString()};db.prepare('INSERT OR REPLACE INTO metadata(key,value) VALUES(?,?)').run('gemini-diagnostics',JSON.stringify(current))},
  close(){db.close()}
 };
}
