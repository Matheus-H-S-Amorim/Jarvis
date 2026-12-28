import {defaultPreferences, validatePreferences} from './portable-data.js?v=3.3.1';
let preferences = defaultPreferences();
export const readPreferences = () => structuredClone(preferences);
export function replacePreferences(value) {
  preferences = validatePreferences(value);
  document.dispatchEvent(new CustomEvent('vida:preferences-restored', {detail: readPreferences()}));
}
export function setPreference(key, value) {
  preferences = validatePreferences({...preferences, [key]: value});
  document.dispatchEvent(new CustomEvent('vida:preferences-changed', {detail: readPreferences()}));
}
