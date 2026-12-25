/**
 * Checks a mu-fig/1 description before anything draws it (plan 3.7: "The model specifies a figure with a
 * small typed description, never code").
 *
 *   validateFig(fig, { inks, maxMarks = 400 }) -> [{ path, message }]     empty when it is sound
 *
 * `inks` is the list of token names a mark may be painted with; the caller owns it (js/figure/_core/inks.js).
 */
import { VERBS, RATES } from './verbs.js';
import { DERIVE_NAMES, VALUE_OPS, DECIMAL_MARKS } from './derive.js';
import { parsePath } from './path.js';
import { TEXT_ROLES } from './roles.js';

export const KINDS = Object.freeze(['path', 'dot', 'line', 'text', 'group', 'term']);
export const MAX_MARKS = 400;
const NEEDS = Object.freeze({ path: ['d'], term: ['d'], dot: ['x', 'y', 'r'], line: ['x', 'y', 'x2', 'y2'], text: ['x', 'y', 'text'], group: [] });
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
/** Properties that are numbers wherever they are given: on an object, or as what it becomes. */
const NUMERIC = Object.freeze(['x', 'y', 'x2', 'y2', 'r', 'scale', 'size', 'width', 'opacity']);
export const MAX_CURVE_STEPS = 400;
export const MAX_DIGITS = 20;
const BELL_VALUES = Object.freeze(['mean', 'sd', 'lo', 'hi', 'x0', 'x1', 'base', 'gain']);

function findCode(value, path, errors, depth = 0) {
  if (typeof value === 'function') { errors.push({ path, message: 'a description never carries code: this is a function' }); return; }
  if (value === null || typeof value !== 'object' || depth > 12) return;
  for (const [k, v] of Object.entries(value)) findCode(v, Array.isArray(value) ? `${path}[${k}]` : `${path}.${k}`, errors, depth + 1);
}

function checkValue(spec, path, ctx, errors) {
  if (isNum(spec)) return;
  if (spec && typeof spec.tracker === 'string') { if (!Object.hasOwn(ctx.trackers, spec.tracker)) errors.push({ path, message: `unknown tracker "${spec.tracker}"` }); return; }
  if (spec && typeof spec.table === 'string') {
    if (!Object.hasOwn(ctx.tables, spec.table)) errors.push({ path, message: `unknown table "${spec.table}"` });
    checkValue(spec.by, `${path}.by`, ctx, errors); return;
  }
  if (spec && typeof spec.op === 'string' && Array.isArray(spec.args)) {
    if (!VALUE_OPS.includes(spec.op)) errors.push({ path, message: `unknown operation "${spec.op}"` });
    spec.args.forEach((a, i) => checkValue(a, `${path}.args[${i}]`, ctx, errors)); return;
  }
  errors.push({ path, message: 'a value is a number, a tracker, a table row or an operation' });
}

/** Every value inside a derive's inputs: anything shaped like a value, at any depth. */
function checkInputs(inputs, path, ctx, errors) {
  if (inputs === null || typeof inputs !== 'object') return;
  for (const [k, v] of Object.entries(inputs)) {
    const p = `${path}.${k}`;
    if (v && typeof v === 'object' && (typeof v.tracker === 'string' || typeof v.table === 'string' || typeof v.op === 'string')) checkValue(v, p, ctx, errors);
    else if (v && typeof v === 'object') checkInputs(v, p, ctx, errors);
  }
}

/** What the registry's functions read as plain numbers: a description cannot make a frame slow or throw with them. */
function checkDerive(d, path, ctx, errors) {
  const inputs = d?.inputs;
  if (inputs === null || typeof inputs !== 'object') return;
  if (d.fn === 'normalCurve') {
    for (const key of BELL_VALUES) if (inputs[key] === null || typeof inputs[key] !== 'object') checkValue(inputs[key], `${path}.${key}`, ctx, errors);
    const { steps } = inputs;
    if (steps !== undefined && !(Number.isInteger(steps) && steps >= 2 && steps <= MAX_CURVE_STEPS)) errors.push({ path: `${path}.steps`, message: `the steps of a bell are a whole number from 2 to ${MAX_CURVE_STEPS}` });
  }
  if (d.fn === 'say' && inputs.mark !== undefined && !DECIMAL_MARKS.includes(inputs.mark)) errors.push({ path: `${path}.mark`, message: 'a decimal mark is a point or a comma' });
  if (d.fn === 'say' && inputs.values && typeof inputs.values === 'object') {
    for (const [name, v] of Object.entries(inputs.values)) {
      if (v === null || typeof v?.value !== 'object') checkValue(v?.value, `${path}.values.${name}.value`, ctx, errors);
      if (v?.digits !== undefined && !(Number.isInteger(v.digits) && v.digits >= 0 && v.digits <= MAX_DIGITS)) errors.push({ path: `${path}.values.${name}.digits`, message: `digits are a whole number from 0 to ${MAX_DIGITS}` });
    }
  }
}

function checkAnim(a, path, ctx, errors) {
  if (!a || typeof a !== 'object') { errors.push({ path, message: 'an animation is an object with a verb' }); return; }
  if (!VERBS.includes(a.verb)) { errors.push({ path, message: `unknown verb "${a.verb}"` }); return; }
  if (a.at !== undefined && !(isNum(a.at) && a.at >= 0)) errors.push({ path: `${path}.at`, message: 'at is seconds, zero or more' });
  if (a.verb === 'lag' || a.verb === 'seq') {
    if (a.verb === 'lag' && !(isNum(a.ratio) && a.ratio >= 0 && a.ratio <= 1)) errors.push({ path: `${path}.ratio`, message: 'a lag ratio is between 0 and 1' });
    if (!Array.isArray(a.anims) || a.anims.length === 0) errors.push({ path: `${path}.anims`, message: 'a group of animations is not empty' });
    else a.anims.forEach((c, i) => checkAnim(c, `${path}.anims[${i}]`, ctx, errors));
    return;
  }
  if (a.dur !== undefined && !(isNum(a.dur) && a.dur > 0)) errors.push({ path: `${path}.dur`, message: 'dur is seconds above zero' });
  if (a.rate !== undefined && !Object.hasOwn(RATES, a.rate)) errors.push({ path: `${path}.rate`, message: `unknown rate "${a.rate}"` });
  const need = (key) => {
    const id = a[key]; const at = key === 'id' ? path : `${path}.${key}`;
    if (!ctx.ids.has(id)) { errors.push({ path: at, message: `unknown id "${id}"` }); return; }
    const group = ctx.memberOf.get(id);
    if (group) errors.push({ path: at, message: `"${id}" is a member of the group "${group}": animate the group` });
  };
  if (a.verb === 'set') {
    if (!Object.hasOwn(ctx.trackers, a.tracker)) errors.push({ path: `${path}.tracker`, message: `unknown tracker "${a.tracker}"` });
    if (!isNum(a.value)) errors.push({ path: `${path}.value`, message: 'a tracker is set to a number' });
  } else if (a.verb === 'frame') {
    if (a.ids) a.ids.forEach((id, i) => { if (!ctx.ids.has(id)) errors.push({ path: `${path}.ids[${i}]`, message: `unknown id "${id}"` }); });
    else if (!(a.view && ['x', 'y', 'w', 'h'].every((k) => isNum(a.view[k])))) errors.push({ path, message: 'frame names ids or a view { x, y, w, h }' });
  } else if (a.verb === 'replace' || a.verb === 'fromCopy' || a.verb === 'match') { need('from'); need('to'); }
  else {
    need('id');
    if (a.verb === 'move' && !a.to && !a.by) errors.push({ path, message: 'move needs to { x, y } or by { dx, dy }' });
    if (a.verb === 'move' && a.to && !(isNum(a.to.x) && isNum(a.to.y))) errors.push({ path: `${path}.to`, message: 'move to { x, y }: two numbers' });
    if (a.verb === 'move' && a.by && !(isNum(a.by.dx) && isNum(a.by.dy))) errors.push({ path: `${path}.by`, message: 'move by { dx, dy }: two numbers' });
    if (a.verb === 'fade') for (const key of ['to', 'dx', 'dy']) if (a[key] !== undefined && !isNum(a[key])) errors.push({ path: `${path}.${key}`, message: `the ${key} of a fade is a number` });
    if (a.verb === 'become') for (const key of NUMERIC) if (a.props?.[key] !== undefined && !isNum(a.props[key])) errors.push({ path: `${path}.props.${key}`, message: `${key} becomes a number` });
    if (a.verb === 'become' && typeof a.props?.d === 'string') { try { parsePath(a.props.d); } catch (e) { errors.push({ path: `${path}.props.d`, message: e.message }); } }
    if (a.verb === 'become' && a.props?.ink !== undefined && !ctx.inks.includes(a.props.ink)) errors.push({ path: `${path}.props.ink`, message: `"${a.props.ink}" is not a token name` });
  }
}

function checkObject(o, path, ctx, errors) {
  if (!KINDS.includes(o.kind)) { errors.push({ path: `${path}.kind`, message: `unknown kind "${o.kind}"` }); return; }
  for (const key of NEEDS[o.kind]) {
    const v = o[key];
    if (typeof v === 'function') continue;   // reported once, as code
    const ok = key === 'd' || key === 'text' ? typeof v === 'string' : isNum(v);
    if (!ok) errors.push({ path: `${path}.${key}`, message: `a ${o.kind} needs ${key}` });
  }
  for (const key of NUMERIC) if (!NEEDS[o.kind].includes(key) && o[key] !== undefined && !isNum(o[key])) errors.push({ path: `${path}.${key}`, message: `${key} is a number` });
  if (typeof o.d === 'string') { try { parsePath(o.d); } catch (e) { errors.push({ path: `${path}.d`, message: e.message }); } }
  if (o.lang !== undefined && !(o.kind === 'text' && typeof o.lang === 'string' && /^[a-z]{2,3}$/.test(o.lang))) errors.push({ path: `${path}.lang`, message: 'a text\'s lang is a two- or three-letter language code' });
  if (o.kind !== 'group') {
    for (const key of ['ink', 'fill']) if ((key === 'ink' || o[key] !== undefined) && !ctx.inks.includes(o[key])) errors.push({ path: `${path}.${key}`, message: `"${o[key]}" is not a token name` });
  }
  if (o.role !== undefined && !(o.kind === 'text' && Object.hasOwn(TEXT_ROLES, o.role))) errors.push({ path: `${path}.role`, message: `a text's role is one of ${Object.keys(TEXT_ROLES).join(', ')}` });
  if (o.placeholder !== undefined && typeof o.placeholder !== 'boolean') errors.push({ path: `${path}.placeholder`, message: 'placeholder is true or false' });
  if (o.in !== undefined && ctx.kinds.get(o.in) !== 'group')errors.push({ path: `${path}.in`, message: `"${o.in}" is not a group` });
  if (o.in !== undefined && o.kind === 'group') errors.push({ path: `${path}.in`, message: 'a group does not sit in a group' });
  if (o.stands !== undefined && !(Array.isArray(o.stands) && o.stands.every((s) => typeof s === 'string'))) errors.push({ path: `${path}.stands`, message: 'stands is a list of ids' });
  if (o.free !== undefined) {
    const f = o.free;
    const ok = f && Object.hasOwn(ctx.trackers, f.tracker) && ['x', 'y'].includes(f.axis) && isNum(f.min) && isNum(f.max) && f.min < f.max && isNum(f.step) && f.step > 0 && isNum(f.from) && isNum(f.to) && f.from !== f.to;
    if (!ok) errors.push({ path: `${path}.free`, message: 'a free input names a tracker, an axis x or y, min below max, a step, and the positions from and to of min and max' });
  }
}

/**
 * @param {object} fig
 * @param {{ inks: string[], maxMarks?: number }} opts
 * @returns {Array<{ path: string, message: string }>}
 */
export function validateFig(fig, { inks = [], maxMarks = MAX_MARKS } = {}) {
  const errors = [];
  if (fig?.format !== 'mu-fig/1') return [{ path: 'format', message: 'the format is "mu-fig/1"' }];
  findCode(fig, '', errors);
  for (const e of errors) e.path = e.path.replace(/^\./, '');
  if (typeof fig.id !== 'string' || fig.id === '') errors.push({ path: 'id', message: 'a figure has an id' });
  if (!(isNum(fig.size?.w) && isNum(fig.size?.h) && fig.size.w > 0 && fig.size.h > 0)) errors.push({ path: 'size', message: 'size is { w, h } above zero' });
  const trackers = fig.trackers ?? {};
  for (const [name, v] of Object.entries(trackers)) if (!isNum(v)) errors.push({ path: `trackers.${name}`, message: 'a tracker starts at a number' });
  if (fig.placeholders !== undefined && !['keep', 'omit'].includes(fig.placeholders)) errors.push({ path: 'placeholders', message: 'placeholders is "keep" or "omit"' });
  const objects = Array.isArray(fig.objects) ? fig.objects : [];
  if (!Array.isArray(fig.objects)) errors.push({ path: 'objects', message: 'objects is a list' });
  const ids = new Set(); const kinds = new Map(); const memberOf = new Map();
  objects.forEach((o, i) => {
    if (typeof o?.id !== 'string' || o.id === '') errors.push({ path: `objects[${i}].id`, message: 'an object has an id' });
    else if (ids.has(o.id)) errors.push({ path: `objects[${i}].id`, message: `duplicate id "${o.id}"` });
    else { ids.add(o.id); kinds.set(o.id, o.kind); if (o.in !== undefined) memberOf.set(o.id, o.in); }
  });
  const ctx = { ids, kinds, memberOf, trackers, tables: fig.data?.tables ?? {}, inks };
  objects.forEach((o, i) => { if (o && typeof o === 'object') checkObject(o, `objects[${i}]`, ctx, errors); });
  const marks = objects.filter((o) => o?.kind !== 'group').length;
  if (marks > maxMarks) errors.push({ path: 'objects', message: `a figure has at most ${maxMarks} marks; this one has ${marks}` });
  const beatIds = new Set();
  (Array.isArray(fig.beats) ? fig.beats : []).forEach((b, i) => {
    if (typeof b?.id !== 'string' || beatIds.has(b.id)) errors.push({ path: `beats[${i}].id`, message: 'a beat has an id of its own' });
    beatIds.add(b?.id);
    if (b?.hold !== undefined && !(isNum(b.hold) && b.hold >= 0)) errors.push({ path: `beats[${i}].hold`, message: 'hold is seconds, zero or more' });
    (Array.isArray(b?.anims) ? b.anims : []).forEach((a, j) => checkAnim(a, `beats[${i}].anims[${j}]`, ctx, errors));
  });
  if (!Array.isArray(fig.beats)) errors.push({ path: 'beats', message: 'beats is a list' });
  (fig.derives ?? []).forEach((d, i) => {
    if (!ids.has(d?.id)) errors.push({ path: `derives[${i}].id`, message: `unknown id "${d?.id}"` });
    if (!DERIVE_NAMES.includes(d?.fn)) errors.push({ path: `derives[${i}].fn`, message: `unknown derive "${d?.fn}"; there are: ${DERIVE_NAMES.join(', ')}` });
    checkInputs(d?.inputs, `derives[${i}].inputs`, ctx, errors);
    checkDerive(d, `derives[${i}].inputs`, ctx, errors);
  });
  return errors;
}
