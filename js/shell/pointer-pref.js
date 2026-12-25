// What a graph node does under the pointer, as the learner chose: it lifts a little to catch the eye ("lift",
// the default), or it stays still and is only selected ("still"). Neither draws an outline box round the node.
// The choice lives in the shell's store and is set on <html data-pointer>, which css/room.css reads.
import { createStore } from './persist.js';

export const POINTER_PREFS = Object.freeze(['lift', 'still']);
const KEY = 'pointer';
const valid = (v) => (POINTER_PREFS.includes(v) ? v : POINTER_PREFS[0]);

/** @param {Storage|null|undefined} storage @returns {'lift'|'still'} */
export function readPointerPref(storage) {
  return valid(createStore(storage).load(KEY));
}

/** @param {{ documentElement: { dataset: Record<string, string> } }} doc @param {string} pref */
export function applyPointerPref(doc, pref) {
  doc.documentElement.dataset.pointer = valid(pref);
}

/** Keep a choice and apply it at once. @returns {'lift'|'still'} the choice applied */
export function setPointerPref(storage, doc, pref) {
  const v = valid(pref);
  createStore(storage).save(KEY, v);
  applyPointerPref(doc, v);
  return v;
}
