/**
 * Pattern C1: the model mu-plate/1, a lesson's plates. Pure.
 *   { format: 'mu-plate/1', plates: [{ id, kind, label: { en, ru }, ...what the kind reads }] }
 * Every plate is checked by its kind (kinds/*.js); every number a plate shows is computed there.
 *
 *   checkPlates(model) -> faults        plateOf(model, id) -> plate | undefined        kindOf(plate) -> kind module
 */
import { KINDS } from './kinds/index.js';

export const FORMAT = 'mu-plate/1';
const ID = /^[a-z][a-z0-9-]{0,30}$/;
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

export const plateOf = (model, id) => list(model?.plates).find((p) => p.id === id);
export const kindOf = (plate) => (plate && Object.hasOwn(KINDS, plate.kind) ? KINDS[plate.kind] : null);

export function checkPlates(model) {
  if (model?.format !== FORMAT || !Array.isArray(model.plates) || model.plates.length === 0) return [fault('c1-model', '', `the model is ${FORMAT} with at least one plate`)];
  const out = []; const seen = new Set();
  for (const p of model.plates) {
    if (!ID.test(String(p?.id)) || seen.has(p.id)) { out.push(fault('c1-plate', String(p?.id), 'a plate has a plain id of its own (lower case, digits, hyphens)')); continue; }
    seen.add(p.id);
    const kind = kindOf(p);
    if (!kind) { out.push(fault('c1-plate', p.id, `plate "${p.id}" has an unknown kind "${String(p.kind)}"`)); continue; }
    for (const lang of ['en', 'ru']) if (typeof p.label?.[lang] !== 'string' || !p.label[lang].trim()) out.push(fault('c1-plate', p.id, `plate "${p.id}" has no ${lang} label`));
    for (const m of kind.check(p)) out.push(fault('c1-plate', p.id, `plate "${p.id}": ${m}`));
  }
  return out;
}
