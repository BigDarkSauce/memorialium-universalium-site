/**
 * Episode 11 of the GEB cinema, "BlooP and FlooP": the screenplay (ep11-play.js) and its formations (ep11-forms.js) made
 * into a pure function of time by js/cinema/film.js. Labels read js/core/geb/loops.js and bloop-cinema.js; bodies: the
 * hourglass (glass bulbs 3, brass frame 2), the candles (wax 2) burning down as a function of time, the stone stairs (2),
 * the whirlpool (water 1), the loom's rows (thread 2) and its diagonal (brass 3).
 *
 *   makeEpisode({ n? }) -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { search, ackermann, digits } from '../../core/geb/loops.js';
import { rung, LADDER, isPrime, boundedSquare } from '../../core/geb/bloop-cinema.js';
import { drift } from '../camera.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, TIMING } from './ep11-play.js';
import {
  createForms, BULB, FRAME_BARS, LUMPS, MUL, CANDLE_X, CANDLE_BASE, CANDLE_R, CANDLE_STEPS, LADDER_IN, candleNow, candleHeight,
  STAIRS, STAIR_VALUES, SHELF_AT, EVENS, GOLD, GOLD_N, RATCHET, WONDER, WONDER_N, FALLS, fallAt, FREE_TABLE, FREE_K, SNOWBALLS, POOL, LOOM_K, CELL, cellAt, TABLE, DIAG_PLUS,
} from './ep11-forms.js';
import { post, posts } from './ep11-stand.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NAMES = Object.freeze(['n + 1', 'm + n', 'm × n', 'mⁿ']);
/** The row a deep dive supposes the new row to be (ep11-d2.js). */
export const SELF_K = 3;
/** The snowballs' values: [m, n, appears, fades] (the last, A(4, 2), stays). */
const SNOW_TEXT = Object.freeze([[1, 1, 0.8, 5.0], [2, 2, 5.8, 8.0], [3, 3, 8.2, 10.6], [4, 2, 11.8, 0]]);
/** Short names of the free-loop rows (FREE_ROWS in js/core/geb/bloop-cinema.js says them in full). */
const FREE_NAMES = Object.freeze(['m² ≥ n', '2m odd', 'n → 1', 'prime > n']);
/** The hourglass frame as bodies: the two uprights stop at the faces of the top and bottom bars they join (one object, hourglass). */
const frameBodies = (s) => FRAME_BARS.map(([a, b], q) => ({ id: `hourglass-frame${q}`, kind: 'bar', material: 'brass', channel: 2, solid: s,
  a: q < 2 ? a : [a[0], a[1] - 0.065, a[2]], b: q < 2 ? b : [b[0], b[1] + 0.065, b[2]], thick: q < 2 ? 0.07 : 0.05 }));
/** The loom's two uprights, the threads strung between them (x of the rows' ends), down past the new row to the floor. */
const LOOM_POSTS = Object.freeze([CELL.x0 - 0.6, CELL.x0 + (LOOM_K - 1) * CELL.dx + 0.6]);
export const SQUARE = search('square', 50); export const NEVER = search('odd-double', 0, { limit: 40 });

/** Steps fallen or burnt by local time, continuous, landing on k exactly when shot k has settled. */
export const progress = ({ at, every }, local, dur, max) => clamp((local - (at - every) - dur) / every, 0, max);

export function makeEpisode({ n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ n });

  function labelsAt(scene, local) {
    const sid = scene.as ?? scene.id; // a deep dive's scene may borrow an episode scene's set (scene.as)
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    if (sid === 'mul') {
      const k = Math.floor(progress(TIMING.fall, local, 0.6, LUMPS) + 1e-9);
      L('steps', `step ${k} of ${LUMPS}`, [2.4, 0.9, 0], { tone: 'gold', lang: 'zxx', alpha: end(3.2, 4.0) });
      const r = rung('mul', ...MUL);
      L('out', `out = ${r.out}`, [2.4, -0.9, 0], { tone: 'light', lang: 'zxx', alpha: end(15.8, 16.6) });
    }
    if (sid === 'ladder') {
      LADDER.forEach((name, k) => {
        const r = rung(name, ...LADDER_IN);
        L(`c${k}`, `${NAMES[k]} = ${r.out}`, [CANDLE_X[k], CANDLE_BASE - 0.35, 0.3], { tone: 'light', lang: 'zxx', alpha: end(1.2 + k * 0.3, 2.0 + k * 0.3) });
        L(`s${k}`, `${CANDLE_STEPS[k]} steps`, [CANDLE_X[k], CANDLE_BASE - 0.72, 0.3], { tone: 'gold', size: 'xs', alpha: end(10.8, 11.6) });
      });
      L('in', `m = ${LADDER_IN[0]}, n = ${LADDER_IN[1]}`, [-0.2, 0.7, 0], { tone: 'light', lang: 'zxx', alpha: end(1.0, 1.8) });
    }
    if (sid === 'stairs') STAIRS.forEach((st, k) => L(`st${k}`, NAMES[k], [st.x, st.base + st.h + 0.35, 0.7], { tone: 'light', size: 'md', lang: 'zxx', alpha: end(1.2 + k * 0.5, 2.0 + k * 0.5) }));
    if (sid === 'avalanche') {
      const show = [[1, 1, 0.8, 5.0], [2, 2, 5.8, 8.0], [3, 3, 8.2, 10.6]];
      void show;
    }
    if (sid === 'free' && scene.variant === 'goldbach') {
      // the same free loop, hunting an even number that is no sum of two primes: each try is an even number, and it is a sum
      const k = Math.floor(progress(TIMING.tries, local, 0.9, 30) + 1e-9) - 1;
      if (k >= 0) { const e = EVENS[Math.min(k, EVENS.length - 1)]; L('try', `try ${e.n} = ${e.p} + ${e.q}: no counterexample`, [POOL[0], POOL[1] + 2.4, POOL[2] - 1.0], { tone: 'light', size: 'lg', lang: 'zxx', alpha: end(6.0, 6.4) }); }
    } else if (sid === 'free') {
      const k = Math.floor(progress(TIMING.tries, local, 0.9, SQUARE.trace.length) + 1e-9) - 1;
      const t = SQUARE.trace[clamp(k, 0, SQUARE.trace.length - 1)];
      if (k >= 0) L('try', t.ok ? `try ${t.n}: ${t.shown} ≥ 50, found` : `try ${t.n}: ${t.shown} < 50`, [POOL[0], POOL[1] + 2.4, POOL[2] - 1.0], { tone: t.ok ? 'gold' : 'light', size: 'lg', lang: 'zxx', alpha: end(6.0, 6.4) });
    }
    if (sid === 'never') {
      const k = Math.floor(progress(TIMING.never, local, 0.8, 17) + 1e-9);
      const t = NEVER.trace[k];
      L('try', `try ${t.n}: double ${t.shown}, even`, [POOL[0], POOL[1] + 2.4, POOL[2] - 1.0], { tone: 'ember', size: 'lg', lang: 'zxx', alpha: end(0.6, 1.2) });
    }
    if (sid === 'tests') {
      const turned = Math.floor(progress({ at: 6.4, every: 1.0 }, local, 0.0, GOLD.turns) + 1e-9);
      for (let p = 1; p <= turned; p += 1) {
        const ok = isPrime(p) && isPrime(GOLD_N - p);
        L(`g${p}`, `${p} + ${GOLD_N - p}: ${ok ? 'both prime, yes' : 'no'}`, [2.3, 2.2 - (p - 1) * 0.5, 0], { tone: ok ? 'gold' : 'light', size: 'md', lang: 'zxx', alpha: end(0, 0.01) });
      }
      L('bound', `bound: ${GOLD.bound} turns`, [RATCHET.c[0], RATCHET.c[1] + RATCHET.r + 0.55, 0], { tone: 'light', size: 'md', alpha: end(6.0, 6.8) });
    }
    if (sid === 'wondrous') {
      const peak = WONDER.indexOf(Math.max(...WONDER));
      L('w0', String(WONDER_N), [fallAt(0)[0], fallAt(0)[1] + 0.4, 0], { tone: 'light', size: 'md', lang: 'zxx', alpha: end(1.2, 2.0) });
      L('wp', `${Math.max(...WONDER).toLocaleString('en')} at step ${peak}`, [fallAt(peak)[0], fallAt(peak)[1] + 0.4, 0], { tone: 'gold', size: 'md', lang: 'zxx', alpha: end(5.6, 6.4) });
      L('w1', `1, after ${WONDER.length - 1} steps`, [fallAt(WONDER.length - 1)[0] - 0.6, fallAt(WONDER.length - 1)[1] + 0.45, 0], { tone: 'light', size: 'md', alpha: end(7.4, 8.2) });
    }
    if (sid === 'holes') {
      const a = end(4.0, 5.0);
      for (let i = 0; i < FREE_K; i += 1) {
        L(`fr${i}`, FREE_NAMES[i], [CELL.x0 - 0.95, cellAt(i, 0)[1], 0], { tone: 'thread', size: 'md', lang: 'zxx', alpha: a });
        for (let c = 0; c < LOOM_K; c += 1) if (FREE_TABLE[i][c] !== null) L(`fv${i}-${c}`, String(FREE_TABLE[i][c]), cellAt(i, c), { size: 'md', lang: 'zxx', alpha: a });
      }
      L('never', 'runs for ever: no value', [cellAt(1, 2)[0] + 0.5, cellAt(1, 0)[1], 0], { tone: 'ember', size: 'md', alpha: end(5.8, 6.6) });
    }
    if (sid === 'loom' && scene.variant === 'self') {
      const k = SELF_K; const c = cellAt(k, k);
      L('self', `as row ${k}, at n = ${k}: ${TABLE[k][k]} and ${DIAG_PLUS[k]} at once`, [0, CELL.y0 + 1.1, 0], { tone: 'ember', size: 'md', lang: 'zxx', alpha: end(13.4, 14.2) });
      L('selfmark', '◆', [c[0] + 0.45, c[1], 0.1], // beside the value it marks, clear of the rows above and below on a phone
         { tone: 'ember', size: 'md', alpha: end(13.4, 14.2) });
    }
    if (sid === 'loom') {
      const a = end(4.0, 5.0);
      for (let i = 0; i < LOOM_K; i += 1) {
        L(`row${i}`, `${['n + 1', 'n + n', 'n × n', '2ⁿ', 'n + 3', '3 × n'][i]}`, [CELL.x0 - 1.25, cellAt(i, 0)[1], 0], { tone: 'thread', size: 'md', lang: 'zxx', alpha: a });
        for (let c = 0; c < LOOM_K; c += 1) L(`v${i}-${c}`, String(TABLE[i][c]), cellAt(i, c), { tone: i === c && local > 6.6 ? 'gold' : 'sand', size: 'md', lang: 'zxx', alpha: a });
      }
      for (let c = 0; c < LOOM_K; c += 1) L(`n${c}`, `n = ${c}`, [cellAt(0, c)[0], CELL.y0 + 0.55, 0], { tone: 'dim', size: 'xs', alpha: a });
      for (let c = 0; c < LOOM_K; c += 1) L(`d${c}`, String(DIAG_PLUS[c]), [cellAt(LOOM_K, c)[0], cellAt(LOOM_K, c)[1] - 0.25, 0], { tone: 'gold', size: 'md', lang: 'zxx', alpha: end(13.2 + c * 0.25, 13.8 + c * 0.25) });
      L('dname', 'new', [CELL.x0 - 1.25, cellAt(LOOM_K, 0)[1] - 0.25, 0], { tone: 'gold', alpha: end(13.2, 14.0) });
    }
    return out;
  }

  // ---- bodies --------------------------------------------------------------------------------------------------------
  const ROW_PATHS = Object.freeze(Array.from({ length: LOOM_K }, (_, i) => Object.freeze(Array.from({ length: 2 * LOOM_K + 3 }, (_, j) => {
    const x = CELL.x0 - 0.6 + (j / (2 * LOOM_K + 2)) * ((LOOM_K - 1) * CELL.dx + 1.2); return [x, cellAt(i, 0)[1] - 0.2, (j + i) % 2 ? 0.035 : -0.035];
  }))));
  const HOLE_PATHS = Object.freeze(Array.from({ length: FREE_K }, (_, i) => Array.from({ length: LOOM_K }, (_, c) => c)).flatMap((cols, i) => cols.filter((c) => FREE_TABLE[i][c] !== null).map((c) => { const a = cellAt(i, c); return [[a[0] - CELL.dx / 2, a[1] - 0.2, 0], [a[0] + CELL.dx / 2, a[1] - 0.2, 0]]; })));
  const NEW_PATH = Object.freeze(ROW_PATHS[0].map((p) => [p[0], cellAt(LOOM_K, 0)[1] - 0.45, p[2]]));
  const DIAG_PATH = Object.freeze(Array.from({ length: LOOM_K }, (_, i) => { const c = cellAt(i, i); return [c[0], c[1] - 0.2, 0.07]; })); // laid on the rows

  function bodiesAt(scene, local, t) {
    const sid = scene.as ?? scene.id;
    const out = [];
    if (sid === 'door' || sid === 'mul' || sid === 'bound') {
      const s = sid === 'door' ? solidity(local, 4.6) : sid === 'bound' ? solidity(local, 2.7, scene.dur + 0.05) : solidity(local, -2, scene.dur + 0.05);
      out.push({ id: 'bulbs', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: BULB.r, points: [BULB.top, BULB.bottom] });
      out.push(...frameBodies(s));
    }
    if (sid === 'ladder') {
      const s = solidity(local, 4.2, scene.dur + 0.05); const burnt = progress(TIMING.burn, local, 0.45, 21);
      out.push({ id: 'shelf', kind: 'bar', material: 'brass', channel: 3, solid: s, a: SHELF_AT.a, b: SHELF_AT.b, thick: 0.07 });
      CANDLE_X.forEach((x, k) => out.push({ id: `candle${k}`, kind: 'bar', material: 'wax', channel: 2, solid: s, a: [x, CANDLE_BASE, 0], b: [x, CANDLE_BASE + candleNow(k, burnt), 0], thick: CANDLE_R }));
    }
    if (sid === 'stairs' || sid === 'avalanche') {
      const s = sid === 'stairs' ? solidity(local, 4.4) : solidity(local, -2, scene.dur + 0.05);
      STAIRS.forEach((st, k) => out.push({ id: `stair${k}`, kind: 'slab', material: 'stone', channel: 2, solid: s, pos: [st.x, st.base + st.h / 2, 0], size: [st.w, st.h, st.d] }));
      // each rung's value, inlaid in gold on the face of its stair
      STAIRS.forEach((st, k) => out.push({ id: `stair-v${k}`, kind: 'text', material: 'gold', channel: 2, solid: s, text: String(STAIR_VALUES[k]), font: 'mono', pos: [st.x, st.base + st.h * 0.5, st.d / 2 + 0.14], height: Math.min(0.62, st.h * 0.5) }));
    }
    if (sid === 'avalanche') {
      // Ackermann's values cut in ice beside the snowballs they name; the last one stays
      SNOW_TEXT.forEach(([m, k, a, b], i) => out.push({ id: `snow-v${i}`, kind: 'text', material: 'ice', channel: 2, solid: solidity(local, a, i === 3 ? scene.dur + 0.05 : b + 2.4), font: 'mono', height: i === 3 ? 0.46 : 0.36,
        text: i === 3 ? `A(4, 2): ${digits(4, 2).toLocaleString('en')} digits` : `A(${m}, ${k}) = ${ackermann(m, k)}`, pos: [SNOWBALLS[i].c[0], SNOWBALLS[i].c[1] + SNOWBALLS[i].r + 0.45, 1.0] }));
    }
    if (sid === 'free' || sid === 'never') {
      const s = sid === 'free' ? solidity(local, 3.6) : solidity(local, -2, scene.dur + 0.05);
      const timing = sid === 'free' ? TIMING.tries : TIMING.never;
      const k = Math.floor(progress(timing, local, 0.8, 30)); const t0 = t - local + timing.at + (k - 1) * timing.every;
      out.push({ id: 'whirl', kind: 'water', material: 'water', channel: 1, solid: s, pos: [POOL[0], POOL[1] - 0.05, POOL[2]], radius: 4.6, ...(k >= 1 ? { ripple: [POOL[0], POOL[2], t0, 0.8] } : {}) });
    }
    if (sid === 'evens') EVENS.forEach((e, k) => out.push({ id: `even${k}`, kind: 'text', material: 'brass', channel: 2, solid: solidity(local, 3.6 + 0.12 * k, scene.dur + 0.05), text: `${e.n} = ${e.p} + ${e.q}`, font: 'mono', pos: [e.at[0], e.at[1], 0.02], height: 0.34 }));
    if (sid === 'tests') {
      const turns = progress({ at: 6.4, every: 1.0 }, local, 0.0, GOLD.turns);
      const s = solidity(local, 4.2, scene.dur + 0.05);
      out.push({ id: 'ratchet', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: RATCHET.c, radius: RATCHET.r, teeth: RATCHET.teeth, thick: 0.3, angle: -turns * (2 * Math.PI / RATCHET.teeth) });
      out.push(post('ratchet-axle', [RATCHET.c[0], RATCHET.c[1], RATCHET.c[2] - 0.15 - 0.026], s, { thick: 0.03 })); // the gear turns on a thin post behind it
    }
    if (sid === 'wondrous') out.push({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: solidity(local, 1.0, scene.dur + 0.05), pos: [0, FALLS.y0 - 0.2, -4], radius: 9, ripple: [FALLS.x1, -0.3, t - local + 7.6, 0.8] });
    if (sid === 'holes') { const s = solidity(local, 4.2, scene.dur + 0.05);
      out.push({ id: 'free-rows', kind: 'tubes', material: 'thread', channel: 2, solid: s, paths: HOLE_PATHS, thick: 0.03, straight: true }, ...posts('free-post', LOOM_POSTS, cellAt(0, 0)[1] - 0.12, s)); }
    if (sid === 'loom') {
      const s = solidity(local, 4.6, scene.dur + 0.05);
      out.push({ id: 'rows', kind: 'tubes', material: 'thread', channel: 2, solid: s, paths: ROW_PATHS, thick: 0.03 }, ...posts('loom-post', LOOM_POSTS, cellAt(0, 0)[1] - 0.12, s, { floorY: NEW_PATH[0][1] - 0.05 }));
      out.push({ id: 'diag', kind: 'tubes', material: 'brass', channel: 3, solid: solidity(local, 8.0, scene.dur + 0.05), paths: [DIAG_PATH], thick: 0.04 });
      out.push({ id: 'newrow', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, 13.6, scene.dur + 0.05), paths: [NEW_PATH], thick: 0.034 });
    }
    return out;
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
  if (play !== PLAY) return film;
  const boundScene = film.ep.scenes.find((x) => x.id === 'bound');
  const glassBodies = () => [{ id: 'bulbs', kind: 'spheres', material: 'glass', channel: 3, solid: 1, radius: BULB.r, points: [BULB.top, BULB.bottom] },
    ...frameBodies(1)];
  const HOLD_CAMERA = Object.freeze({ pos: [0, 0.4, 10], look: [0.6, -0.6, 0], fov: 42, span: 8.5, phone: Object.freeze({ look: [0, 0.4, 0], span: 4.6 }) });
  const keyOf = (b) => (b ? `bound:${b}` : 'glass:0');
  /** The hold: the learner sets the bound b; the hourglass holds b lumps, all of them spent on tries; the answer is computed. */
  function holdFrame(b, prev, mix, time) {
    const r = boundedSquare(50, b); const labels = [];
    if (b) labels.push({ id: 'bound-out', text: r.found ? `bound ${b}: found ${r.value}, since ${r.value}² = ${r.value * r.value} ≥ 50` : `bound ${b}: spent, no answer`, at: [0, 2.75, 0], tone: r.found ? 'gold' : 'ember', size: 'md', lang: 'zxx', alpha: Math.min(1, mix * 2) });
    return {
      from: F.get(keyOf(prev)), to: F.get(keyOf(b)), fromKey: keyOf(prev), toKey: keyOf(b), mix, lift: 0.4, stagger: 0.2, jitter: 1, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.6), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } }, labels, bodies: glassBodies(),
    };
  }
  return { ...film, holdFrame, hold: Object.freeze({ id: 'bound', start: 0, t: boundScene.start + 1.0, target: 50, bounds: Object.freeze([3, 5, 7, 9, 11, 13]) }) };
}

export { candleHeight };
