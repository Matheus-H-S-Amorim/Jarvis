import {validCover} from './cover-validation.js?v=3.3.1';
import {blankState, validateState} from '../lib/state.mjs?v=3.3.1';

export const PORTABLE_FORMAT = 'vida-local-completo';
export const MAX_FILE_BYTES = 32 * 1024 * 1024;
export const emptyCalendar = () => ({version: 2, notes: [], lists: {}, yearNotes: {}, monthBands: [], sound: true, hideDays: false});
export const defaultGraphPreferences = () => ({theme:'system', background:null, lineColor:null, lineWidth:2, opacity:0.85, nodeSize:1, nodeColor:null, repulsion:2, attraction:2});
export function validateGraphPreferences(input = {}) {
  const d=defaultGraphPreferences(), v=object(input)?input:{};
  const color=k=>validColor(v[k])?v[k]:null;
  const number=(k,min,max)=>typeof v[k]==='number'&&Number.isFinite(v[k])?Math.max(min,Math.min(max,v[k])):d[k];
  return {theme:['system','light','dark'].includes(v.theme)?v.theme:d.theme,background:color('background'),lineColor:color('lineColor'),lineWidth:number('lineWidth',0.5,5),opacity:number('opacity',0.1,1),nodeSize:number('nodeSize',0.5,2.5),nodeColor:color('nodeColor'),repulsion:number('repulsion',0.5,5),attraction:number('attraction',0.5,5)};
}
export const defaultPreferences = () => ({matrixColors:{}, pageCovers:{}, ocidianGraph: defaultGraphPreferences(), aesthetic: 'soft', sidebarCollapsed: false, theme: 'system', moduleOrder: [], assistantMotion: 'full', restTimer: {remaining: 90, end: 0, finished: false}, workoutTimer: null});
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validId = value => typeof value === 'string' && value.length > 0 && value.length <= 300 && !['__proto__', 'constructor', 'prototype'].includes(value);
const validText = (value, max = 4400) => typeof value === 'string' && value.length <= max;
const validColor = value => typeof value === 'string' && /^#[a-f0-9]{6}$/i.test(value);
const validMonth = value => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= '1900-01' && value <= '2100-12';
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '1900-01-01' && value <= '2100-12-31' && !Number.isNaN(Date.parse(value + 'T12:00:00Z')) && new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value;

export function validateCalendar(input) {
  const data = structuredClone(input);
  if (!object(data) || data.version !== 2 || !Array.isArray(data.notes) || data.notes.length > 20000 || !object(data.lists) || !object(data.yearNotes ?? {}) || !Array.isArray(data.monthBands ?? []) || (data.monthBands ?? []).length > 5000) throw Error('Calendário inválido.');
  const ids = new Set();
  const notes = data.notes.map(note => {
    if (!object(note) || !validId(note.id) || ids.has(note.id) || !validDate(note.start) || !validDate(note.end) || note.start > note.end || !validText(note.text) || !validColor(note.color)) throw Error('Anotação do calendário inválida.');
    ids.add(note.id); return {id: note.id, start: note.start, end: note.end, text: note.text, color: note.color};
  });
  const lists = {};
  for (const [month, items] of Object.entries(data.lists)) {
    if (!validMonth(month) || !Array.isArray(items) || items.length > 5000) throw Error('Lista do calendário inválida.');
    const seen = new Set();
    lists[month] = items.map(item => {
      if (!object(item) || !validId(item.id) || seen.has(item.id) || !validText(item.text) || typeof item.done !== 'boolean') throw Error('Item do calendário inválido.');
      seen.add(item.id); return {id: item.id, text: item.text, done: item.done};
    });
  }
  const yearNotes = {};
  for (const [year, note] of Object.entries(data.yearNotes ?? {})) {
    if (!/^\d{4}$/.test(year) || +year < 1900 || +year > 2100 || !validText(note, 4000)) throw Error('Observação do ano inválida.');
    yearNotes[year] = note;
  }
  const seen = new Set(), counts = new Map();
  const monthBands = (data.monthBands ?? []).map(band => {
    if (!object(band) || !validId(band.id) || seen.has(band.id) || !validMonth(band.startMonth) || !validMonth(band.endMonth) || band.startMonth > band.endMonth || !validText(band.text, 4000) || !validColor(band.color)) throw Error('Contorno inválido.');
    seen.add(band.id);
    let [year, month] = band.startMonth.split('-').map(Number);
    while (`${year}-${String(month).padStart(2, '0')}` <= band.endMonth) {
      const key = `${year}-${month}`, count = (counts.get(key) ?? 0) + 1;
      if (count > 3) throw Error('Um mês não pode ter mais de três contornos.');
      counts.set(key, count); if (++month === 13) { month = 1; year++; }
    }
    return {id: band.id, startMonth: band.startMonth, endMonth: band.endMonth, text: band.text, color: band.color};
  });
  return {version: 2, notes, lists, yearNotes, monthBands, sound: data.sound !== false, hideDays: !!data.hideDays};
}

export function validatePreferences(input = {}) {
  if (!object(input)) throw Error('Preferências inválidas.');
  const preferences = {...defaultPreferences(), ...input};
  if (!['system', 'light', 'dark'].includes(preferences.theme) || !['full', 'paused'].includes(preferences.assistantMotion) || !Array.isArray(preferences.moduleOrder) || preferences.moduleOrder.length > 30 || preferences.moduleOrder.some(key => typeof key !== 'string' || !/^[a-z-]{1,40}$/.test(key))) throw Error('Preferências inválidas.');
  if(!['soft','noir','majestic','studio'].includes(preferences.aesthetic)||typeof preferences.sidebarCollapsed!=='boolean')throw Error('Tema visual inválido.');
  const timer = preferences.restTimer;
  if (!object(timer) || !Number.isInteger(timer.remaining) || timer.remaining < 0 || timer.remaining > 86400 || !Number.isSafeInteger(timer.end) || timer.end < 0 || typeof timer.finished !== 'boolean') throw Error('Temporizador inválido.');
  const workout = preferences.workoutTimer;
  if (workout !== null && (!object(workout) || !Number.isSafeInteger(workout.started) || workout.started < 0 || !validId(workout.planId) || !validText(workout.name, 20000))) throw Error('Cronômetro de treino inválido.');
  const pageCovers=preferences.pageCovers||{};if(typeof pageCovers!=='object'||Array.isArray(pageCovers)||Object.entries(pageCovers).some(([k,v])=>!/^[-a-z]{1,40}$/.test(k)||!validCover(v)))throw Error('Capas inválidas.');
  const matrixColors=preferences.matrixColors||{};if(!object(matrixColors)||Object.entries(matrixColors).some(([k,v])=>! /^(low|high)-(low|high)$/.test(k)||!object(v)||Object.entries(v).some(([field,color])=>!['bg','line'].includes(field)||typeof color!=='string'||!/^#[a-f0-9]{6}$/i.test(color))))throw Error('Cores da matriz inválidas.');
  return {matrixColors:structuredClone(matrixColors), pageCovers:{...pageCovers}, ocidianGraph: validateGraphPreferences(preferences.ocidianGraph), aesthetic: preferences.aesthetic, sidebarCollapsed: preferences.sidebarCollapsed, theme: preferences.theme, moduleOrder: [...new Set(preferences.moduleOrder)], assistantMotion: preferences.assistantMotion, restTimer: {remaining: timer.remaining, end: timer.end, finished: timer.finished}, workoutTimer: workout && {started: workout.started, planId: workout.planId, name: workout.name}};
}

export function parseImport(payload) {
  if (payload?.format === PORTABLE_FORMAT) {
    if (payload.version !== 1 || typeof payload.exportedAt !== 'string' || Number.isNaN(Date.parse(payload.exportedAt))) throw Error('Versão de arquivo completo incompatível.');
    return {kind: 'complete', life: validateState(structuredClone(payload.vida)), calendar: validateCalendar(payload.calendar), preferences: validatePreferences(payload.preferences)};
  }
  if (payload?.schema === 1) return {kind: 'life', life: validateState(structuredClone(payload))};
  if (payload?.version === 2) return {kind: 'calendar', calendar: validateCalendar(payload)};
  throw Error('Arquivo incompatível. Escolha um JSON do Vida Local ou do calendário.');
}

// This object is the sole record store used by the UI. It never accesses disk,
// localStorage, sessionStorage, IndexedDB or any network service.
export class ManualSession {
  constructor() {
    this.life = validateState(blankState()); this.calendar = emptyCalendar(); this.preferences = defaultPreferences();
    this.calendarRevision = 0; this.generation = 0; this.changes = 0; this.exportedChanges = 0;
    this.filename = ''; this.lastExport = ''; this.imported = false;
  }
  read() { return structuredClone(this.life); }
  readCalendar() { return structuredClone(this.calendar); }
  get dirty() { return this.changes !== this.exportedChanges; }
  saveLife(input) {
    const next = validateState(structuredClone(input));
    if (next.revision !== this.life.revision) throw Error('A sessão mudou. Reabra o registro antes de salvar.');
    next.revision++; this.life = next; this.changes++; return next.revision;
  }
  saveCalendar(input, expected, generation) {
    if (generation !== this.generation || expected !== this.calendarRevision) throw Error('O calendário mudou. Reabra a anotação antes de continuar.');
    const next = validateCalendar(input);
    this.calendar = next; this.calendarRevision++; this.changes++;
    return this.calendarRevision;
  }
  savePreferences(input) {
    const next = validatePreferences(input);
    if (JSON.stringify(next) !== JSON.stringify(this.preferences)) { this.preferences = next; this.changes++; }
  }
  restore(parsed, filename = '') {
    // Validate every part before replacing any part of the current session.
    const life = parsed.life ? validateState(structuredClone(parsed.life)) : this.read();
    const calendar = parsed.calendar ? validateCalendar(parsed.calendar) : this.readCalendar();
    const preferences = parsed.preferences ? validatePreferences(parsed.preferences) : validatePreferences(this.preferences);
    life.revision = this.life.revision + 1;
    this.life = life; this.calendar = calendar; this.preferences = preferences;
    this.calendarRevision++; this.generation++; this.changes++; this.filename = filename; this.imported = true;
    if (parsed.kind === 'complete') this.exportedChanges = this.changes;
  }
  snapshot(now = new Date()) {
    const payload = {format: PORTABLE_FORMAT, version: 1, exportedAt: now.toISOString(), vida: this.read(), calendar: this.readCalendar(), preferences: structuredClone(this.preferences)};
    return {payload, changes: this.changes};
  }
  markExported(changes, filename, at = new Date().toISOString()) {
    if (!Number.isSafeInteger(changes) || changes < 0 || changes > this.changes) throw Error('Versão de exportação inválida.');
    this.exportedChanges = changes; this.filename = filename; this.lastExport = at;
  }
  status() { return {dirty: this.dirty, filename: this.filename, lastExport: this.lastExport, imported: this.imported, changes: this.changes}; }
}
