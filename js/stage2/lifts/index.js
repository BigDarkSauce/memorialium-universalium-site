/**
 * Lift registry (plan 3.5). A lift is a named, reversible transition between views of the one drawn state.
 * Each is a pure function of (drawn state, declaration, u) and returns only camera, clip, line, offsets and
 * morph weights: it cannot add a body. A spec declares the lifts it allows:
 *
 *   spec.lifts = [{ id?, kind: 'close', strip: 'membrane' }, { id?, kind: 'slice', body: 'cytb6f', normal: [0, 0, -1] }]
 *
 * `id` defaults to the kind; two lifts of one kind need ids.
 */
import { closeAt } from './close.js';
import { sliceAt, checkSlice } from './slice.js';

export const LIFTS = Object.freeze({ close: closeAt, slice: sliceAt });

const isId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]+$/.test(id);

/** Validate a spec's lift declarations against its body ids. Returns them keyed by id. */
export function declaredLifts(decls = [], bodyIds = []) {
  if (!Array.isArray(decls)) throw new TypeError('spec.lifts must be a list');
  const known = new Set(bodyIds);
  const out = new Map();
  for (const decl of decls) {
    if (typeof decl?.kind !== 'string' || !Object.hasOwn(LIFTS, decl.kind)) throw new RangeError(`unknown lift kind "${decl?.kind}"; known: ${Object.keys(LIFTS).join(', ')}`);
    const id = decl.id ?? decl.kind;
    if (!isId(id)) throw new TypeError(`bad lift id ${JSON.stringify(id)}`);
    if (out.has(id)) throw new Error(`duplicate lift id "${id}"`);
    const target = decl.kind === 'close' ? decl.strip : decl.body;
    if (!known.has(target)) throw new Error(`lift "${id}" names unknown body "${target}"`);
    if (decl.kind === 'slice') checkSlice(decl);
    out.set(id, Object.freeze({ ...decl, id }));
  }
  return out;
}

/** Evaluate one lift. `decl` is a declaration resolved by the stage (a close lift's strip is { id, x0, x1, y0 }). */
export function liftAt(decl, state, u) {
  if (!Object.hasOwn(LIFTS, decl.kind)) throw new RangeError(`unknown lift kind "${decl.kind}"`);
  return LIFTS[decl.kind](state, decl, u);
}
