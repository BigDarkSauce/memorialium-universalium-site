// What it asks: name the pins on a figure or an object. Facet: recall. A spatial item type.
// spec:   { target, facet?, pins: [{ id, name }] }  `name` is the id of the part the pin points at.
// item:   { ..., pins: [id], names: [id], key: { pinId: name } }
// answer: { pinId: name }.  score: right when every pin is named, partial from half.
// Seed:   the order of the pins and, separately, of the names in the tray.

import { ItemError, head, distinctIds, rng, shuffled, byShare } from './_base.js';

function make(spec, seed) {
  const base = head('label', spec, seed, 'recall');
  if (!Array.isArray(spec.pins) || spec.pins.length < 2) throw new ItemError('spec.pins must hold at least two pins');
  const pins = distinctIds(spec.pins.map((p) => p.id), 'spec.pins');
  const names = distinctIds(spec.pins.map((p) => p.name), 'the names of spec.pins');
  const next = rng(seed);
  const key = Object.fromEntries(spec.pins.map((p) => [p.id, p.name]));
  return { ...base, pins: shuffled(pins, next), names: shuffled(names, next), key };
}

function score(item, answer) {
  const given = answer ?? {};
  for (const name of Object.values(given)) {
    if (!item.names.includes(name)) throw new ItemError('the answer uses a name that is not in the tray');
  }
  const right = item.pins.filter((id) => Object.hasOwn(given, id) && given[id] === item.key[id]).length;
  return byShare(item, right, item.pins.length);
}

export default Object.freeze({ type: 'label', make, score });
