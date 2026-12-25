/**
 * Pattern A7, drawing, part 3: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig).
 * Pure. This is the contract the room drives a figure pattern by:
 *
 *   figureKey(state, { compact })              -> string. Two states with one key differ only in tracker values.
 *   pictureOf(state, { compact, lang })        -> { fig, trackers, formulas }   the settled picture, one beat, no motion
 *   transition(prev | null, state, { compact, lang }) -> { fig, trackers, formulas }
 *       one beat: at t = 0 the settled picture of `prev` (an empty sheet for null), at its end that of `state`
 *   trackersOf(state)                          -> what to hand `show(0, end, trackers)` while the key is unchanged
 *   freeOf(state)                              -> { markId, param, min, max, step } | null   the mark the learner drags
 *   marksOf(state, key)                        -> string[]   the marks that stand for a readout or a named number
 *   pictureOf(state, { thumb: true })          -> the node's plot alone, wordless, for a thumbnail (figure-thumb.js)
 *
 * `state` is state.js stateOf (frame(...).figure). Its words are already in one language, so `lang` is not read.
 * Ids are the same in every picture: a population member, `sample.<j>` for a mean, `lane.<j>.<k>` for the
 * k-th member of sample j on its way, `se-rule.<term>` for a term of the rule.
 */
import { frameAt, fade, draw, become, fromCopy, set, lag } from '../../core/fig/index.js';
import { sceneOf, laneShown, isFree } from './figure-scene.js';
import { thumbOf } from './figure-thumb.js';

const FORMAT = 'mu-fig/1';
const STATIC = new Set(['id', 'kind', 'in', 'stands', 'free', 'shown']);
const DEFAULTS = Object.freeze({ opacity: 1 });
const T = Object.freeze({ out: 0.35, move: 0.7, in: 0.4, draw: 0.6, fall: 0.7, gather: 0.45, lagTotal: 1.2, late: 1.5 });

export const trackersOf = (state) => ({ n: state.n, count: state.count, seM: state.stats.seMeasured, cM: state.stats.meanOfMeans });

export function freeOf(state) {
  if (!(isFree(state) && state.shows.slider)) return null;
  const f = state.free.n;
  return { markId: 'n.marker', param: 'n', min: f.min, max: f.max, step: f.step };
}

export function figureKey(state, { compact = false } = {}) {
  const lane = laneShown(state);
  return JSON.stringify([
    compact, state.axis.label, [...state.layers].sort(), state.readouts.some((r) => r.id === 'sigma'), state.biased, state.target,
    isFree(state) ? 'free' : state.n,
    lane ? [state.sample.id, state.means.some((m) => m.id === state.sample.id), Boolean(state.interval)] : null,
    state.shows.pile ? null : state.count, state.count >= 2, Boolean(state.bias),
    // On the compact sheet the rule's label carries the band's words only at the node that looks at the band.
    compact && state.shows.band && state.focus.includes('band'),
    // The step that says a pick is put back draws it going back (figure-scene.js `putBack`).
    lane && state.nodeType === 'assumption' && state.means.length === 0,
  ]);
}

const figId = (compact) => (compact ? 'a7-sampling-compact' : 'a7-sampling');
const formulasOf = (objects) => [...new Set(objects.filter((o) => o.kind === 'term').map((o) => o.id.slice(0, o.id.indexOf('.'))))];
const figOf = (scene, compact, objects, anims) => ({
  format: FORMAT, id: figId(compact), size: scene.size, trackers: { ...scene.trackers }, data: { tables: scene.tables }, objects, derives: scene.derives,
  beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  if (thumb) {
    const small = thumbOf(state);
    const fig = { format: FORMAT, id: 'a7-sampling-thumb', size: small.size, trackers: {}, data: { tables: {} }, objects: small.objects.map((o) => ({ ...o, shown: true })), derives: [], beats: [{ id: 'move', anims: [], hold: 0 }] };
    return { fig, trackers: {}, formulas: [] };
  }
  const scene = sceneOf(state, { compact });
  const objects = scene.objects.map((o) => ({ ...o, shown: true }));
  return { fig: figOf(scene, compact, objects, []), trackers: trackersOf(state), formulas: formulasOf(objects) };
}

/** What `b` has that differs from `a`, as the properties `a` must take to become `b`. */
function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (STATIC.has(k) || a[k] === b[k]) continue;
    props[k] = b[k] ?? DEFAULTS[k];
  }
  return props;
}

const entryOf = (o, timing) => (o.kind === 'path' || o.kind === 'line' ? draw(o.id, { dur: T.draw, ...timing }) : fade(o.id, { dur: T.in, ...timing }));
const lagged = (anims, dur) => (anims.length > 1 ? [lag(Math.min(0.5, T.lagTotal / (anims.length * dur)), ...anims)] : anims);

export function transition(prev, state, { compact = false } = {}) {
  const B = sceneOf(state, { compact });
  if (!prev) {
    const groups = B.objects.filter((o) => !o.in);
    const gated = new Set(B.derives.filter((d) => d.fn === 'showWhen').map((d) => d.id));
    const objects = B.objects.map((o) => (gated.has(o.id) ? { ...o, shown: true } : { ...o }));
    return { fig: figOf(B, compact, objects, groups.filter((o) => !gated.has(o.id)).map((o) => fade(o.id, { dur: T.in }))), trackers: trackersOf(state), formulas: formulasOf(objects) };
  }
  const A = sceneOf(prev, { compact });
  const before = pictureOf(prev, { compact });
  const seen = frameAt(before.fig, 0, 0).marks;               // what the learner was looking at: a mean still to come is not in it
  const groupsA = new Set(A.objects.filter((o) => o.kind === 'group').map((o) => o.id));
  const inA = (o) => (o.kind === 'group' ? groupsA.has(o.id) : o.in ? groupsA.has(o.in) : Object.hasOwn(seen, o.id));
  const a = new Map(A.objects.filter(inA).map((o) => [o.id, o]));
  const b = new Map(B.objects.map((o) => [o.id, o]));
  const gated = new Set(B.derives.filter((d) => d.fn === 'showWhen').map((d) => d.id));
  const objects = []; const anims = []; const arriving = []; const falling = []; const copies = []; const late = [];
  let gather = null;

  for (const o of B.objects) {
    const was = a.get(o.id);
    if (gated.has(o.id)) { objects.push({ ...o, shown: true }); continue; }
    if (was && o.in) { objects.push({ ...o, shown: true }); continue; }   // a member moves only with its group: it is the new picture's
    if (was) {
      const { stands: _s, free: _f, ...geometry } = was;      // what a mark stands for and whether it is free are the new picture's
      objects.push({ ...geometry, ...(o.stands ? { stands: o.stands } : {}), ...(o.free ? { free: o.free } : {}), shown: true });
      const props = changes(was, o);
      if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
      continue;
    }
    objects.push({ ...o });
    if (o.in) continue;
    const how = B.entries[o.id] ?? {};
    if (how.drop) gather = o;
    else if (how.from && (a.has(how.from) || b.has(how.from)) && !(b.get(how.from) ?? a.get(how.from)).in) (how.lag ? falling : copies).push(fromCopy(how.from, o.id, { dur: T.fall }));
    else if (how.late) late.push(o);
    else if (how.lag) arriving.push(fade(o.id, { dy: how.dy ?? 0, dur: 0.35 }));
    else anims.push(entryOf(o, { at: 0.15 }));
  }
  for (const o of A.objects) {
    if (b.has(o.id) || !inA(o)) continue;
    if (o.in && b.has(o.in)) continue;                        // a member its group has dropped cannot fade alone
    objects.push({ ...o, shown: true });
    if (!o.in) anims.push(fade(o.id, { to: 0, dur: T.out }));
  }
  anims.push(...lagged(falling, T.fall), ...lagged(arriving, 0.35));
  const afterFall = falling.length ? T.lagTotal + T.fall * 0.5 : 0.2;
  if (gather) {
    // The sample's own dots draw together on their mean, one dot leaves for the lower axis, and they go back, pale.
    const mine = B.objects.filter((o) => o.kind === 'dot' && o.id.startsWith(`lane.${gather.id.slice(gather.id.indexOf('.') + 1)}.`));
    const laneY = mine.length ? Math.max(...mine.map((o) => o.y)) : gather.y - 60;
    // A lane that stands elsewhere in the new picture is moved there first (its dots keep that part of their change).
    let moved = 0;
    const settle = new Map();
    for (const d of mine) {
      const i = anims.findIndex((x) => x.verb === 'become' && x.id === d.id);
      if (i < 0) continue;
      const { x: _x, opacity: _o, ...rest } = anims[i].props;
      anims.splice(i, 1);
      if (Object.keys(rest).length) { settle.set(d.id, rest); moved = T.move; }
    }
    for (const [id, rest] of settle) anims.push(become(id, rest, { dur: T.move }));
    const start = afterFall + moved;
    for (const d of mine) {
      anims.push(become(d.id, { x: gather.x }, { at: start, dur: T.gather }), become(d.id, { x: d.x, opacity: d.opacity ?? 1 }, { at: start + T.gather + T.fall * 0.6, dur: T.gather }));
    }
    anims.push(fade(gather.id, { dy: laneY - gather.y, at: start + T.gather, dur: T.fall }));
  }
  copies.forEach((c, i) => anims.push({ ...c, at: 0.6 + i * 0.3 }));
  const lateAt = copies.length ? 0.6 + copies.length * 0.3 + 0.3 : T.in;
  late.forEach((o, i) => anims.push(fade(o.id, { at: lateAt + i * 0.1, dur: T.in })));
  for (const [name, value] of Object.entries(B.trackers)) if (A.trackers[name] !== value) anims.push(set(name, value, { dur: T.move }));
  const fig = { ...figOf(B, compact, objects, anims), trackers: { ...A.trackers } };
  return { fig, trackers: trackersOf(state), formulas: formulasOf(objects) };
}

/** The marks of a state's pictures (either sheet) that stand for each readout or named number of the kernel. */
const STANDS = Object.freeze({
  mu: ['mu', 'mu.low', 'mu.lab'], sigma: ['sig', 'sig.lab', 'se-rule.sigma'],
  se_measured: ['se', 'se.lab'], se_rule: ['rule', 'rule.lab', 'curve.curve', 'curve.lab', 'se-rule.se'],
  n: ['n.marker', 'n.label', 'size.lab', 'lane.lab', 'se-rule.n'], count: ['pile.cnt'],
  mean_of_means: ['bias.line', 'bias.lab'], centre_shift: ['bias.line', 'mu.low'],
  band_lo: ['band.lo', 'band.hi', 'band.lab'], band_hi: ['band.lo', 'band.hi', 'band.lab'],
  ci_lo: ['ci', 'ci.lab'], ci_hi: ['ci', 'ci.lab'],
  pop_lo: ['rng.pop', 'rng.pop.lab'], pop_hi: ['rng.pop', 'rng.pop.lab'], means_lo: ['rng.means', 'rng.means.lab'], means_hi: ['rng.means', 'rng.means.lab'],
});
const drawnIds = new WeakMap();

/**
 * The marks that stand for a readout, an observable or a named number, so a number on the card can light them.
 * @param {object} state state.js stateOf @param {string} key an observable id ("se_measured"), with or without "obs."
 * @returns {string[]} ids of marks on this state's pictures; empty when nothing on them stands for the key
 */
export function marksOf(state, key) {
  const name = String(key).replace(/^obs./, '');
  if (!drawnIds.has(state)) drawnIds.set(state, new Set([false, true].flatMap((compact) => sceneOf(state, { compact }).objects.map((o) => o.id))));
  const drawn = drawnIds.get(state);
  const own = name === 'sample_mean' && state.sample ? [state.sample.id, `mean.lab.${state.sample.id}`, ...state.sample.values.map((_, k) => `lane.${state.sample.id.slice(state.sample.id.indexOf('.') + 1)}.${k}`)]
    : name === 'pop_size' ? state.population.map((p) => p.id)
      : (name === 'covered' || name === 'missed') && state.coverage ? [name === 'covered' ? 'cov.held' : 'cov.missed', 'cov.lab']
      : Object.hasOwn(STANDS, name) ? STANDS[name] : [];
  return own.filter((id) => drawn.has(id));
}
