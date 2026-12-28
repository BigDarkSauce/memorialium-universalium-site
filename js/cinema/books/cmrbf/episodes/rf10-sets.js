/**
 * Film rf10 (book cmrbf): its first six scenes as sets for the shared dive kit (trough, stability, diagram, dunes, cross, fork).
 * The sand in the trough is heaped to the computed potential V of the flow at the dial's present value (it re-forms between
 * beats, as wind would reshape it); the marble stands at a computed rest point or on a computed RK4 run; the phase line's
 * chevrons follow f's sign and its beads the computed rest points; the board's branches are traced by solving f(x; r) = 0 for r.
 */
import { set, lab, win, floor, txt, TOP, trough, troughMarble, profile, phaseLine, diagram, onTrough, TR, DG, PHASE_Z } from './rf10-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import * as V from './rf10-values.js';

const F = V.fmt;
export const clampT = (x, a, b) => Math.min(b, Math.max(a, x));
/** Which beat a moment falls in (times of the beats). */
export const beatOf = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), 0);
/** A row of words above the trough. */
export const above = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -5.0, (o.y ?? TOP + 1.35) - 0.26 * k, o.z ?? 0.35], { h: o.h ?? 0.16, ink: k ? 'chalk' : 'gold', align: 'left' });

const PROF = new Map();
/** The trough's shape for a family at r (cached: the sand's grains read it per grain). */
export const profOf = (kind, r) => { const key = `${kind}|${r}`; if (!PROF.has(key)) { const Fm = V.FAMILIES[kind]; PROF.set(key, profile((x) => Fm.V(x, r))); } return PROF.get(key); };
const RESTS = new Map();
export const restsAt = (kind, r) => { const key = `${kind}|${r}`; if (!RESTS.has(key)) RESTS.set(key, V.restsOf(kind, r)); return RESTS.get(key); };
/** The trough, its phase line and the marble at x, for a family at r. */
export function troughAt(id, kind, r, x, o = {}) {
  const pr = profOf(kind, r); const Fm = V.FAMILIES[kind];
  return [...trough(`${id}-tr`, pr, o), ...phaseLine(`${id}-ph`, (y) => Fm.f(y, r), restsAt(kind, r)), troughMarble(`${id}-marble`, pr, clampT(x, -TR.half + 0.08, TR.half - 0.08))];
}
const stableRest = (kind, r, pick = 0) => { const s = restsAt(kind, r).filter((p) => p.slope < -1e-6); return s.length ? s[Math.min(pick, s.length - 1)].x : restsAt(kind, r)[0]?.x ?? 0; };

// ================================================ trough: a marble in a honey trough ========================================
const troughSet = set('tg', (l) => {
  const tm = clampT((l - 8.7) * 0.7, 0, 6); const x = l < 8.4 ? -1 : V.at1(V.CREEP, tm, V.CREEP_DT);
  return [
    floor('tg-floor'), ...troughAt('tg', 'saddle-node', -1, x),
    above('tg-r0', l < 4.4 ? 'chevrons: the way x moves' : l < 8.4 ? 'brass bead: rest; chalk ring: rest' : `x = ${F(x, 3)}`, 0),
    above('tg-r1', l < 8.4 ? 'f = x² − 1' : `t = ${F(tm, 1)}`, 1),
    ...slate('tg-pf', l, T5, [[0, 'x′ = f(x):  f > 0 → right, f < 0 → left'], [1, 'f(x*) = 0:  x² = 1,  x* = −1, +1'], [2, 'V = −∫ f dx = x − x³/3'], [2, 'dV/dt = V′ x′ = −f² ≤ 0'], [3, 'one solution through each point'], [3, 'so paths never meet or turn'], [4, 'x(t) monotonic: no oscillation']], { h: 0.15 }),
  ];
}, (l) => [
  lab('hollow', 'hollow: stable rest at −1', [onTrough(profOf('saddle-node', -1), -1)[0], TOP + 0.8, TR.z], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  lab('crest', 'crest: unstable rest at +1', [onTrough(profOf('saddle-node', -1), 1)[0], TOP + 1.65, TR.z], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  lab('honey', 'without honey a marble would overshoot and swing back', [TR.cx, TOP - 0.05, PHASE_Z + 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.2, 16.6) }),
]);

// ================================================ stability: a nudge in the hollow ==========================================
const stabilitySet = set('st', (l) => {
  const tm = clampT((l - 8.8) * 1.0, 0, 4); const x = l < 8.4 ? -1 : V.at1(V.NUDGE, tm, 0.01);
  return [
    floor('st-floor'), ...troughAt('st', 'saddle-node', -1, x),
    above('st-r0', l < 8.4 ? `slopes ${V.TROUGH.sLo} and +${V.TROUGH.sHi}` : `u = x + 1 = ${F(x + 1, 3)}`, 0),
    above('st-r1', l < 8.4 ? 'f′(x) = 2x' : `t = ${F(tm, 2)}`, 1),
    ...slate('st-pf', l, T5, [[0, '1: x = x* + u,  x′ = u′'], [0, '2: f(x* + u) = f(x*) + f′(x*)u + O(u²)'], [0, '3: f(x*) = 0  ⇒  u′ ≈ λu,  λ = f′(x*)'], [1, 'λ = 2x*:  −2 at −1,  +2 at +1'], [2, `u = u₀e⁻²ᵗ:  ln 2/2 = ${V.HALF}`], [2, `u₀ = 0.35 halves in ${V.NUDGE_HALF}: the u² term`], [3, 'plane: J, both eigenvalues Re < 0'], [4, '−x³: stable  x³: unstable  x²: half']], { h: 0.15 }),
  ];
}, (l) => [
  lab('lam', 'slope −2: pushed back', [onTrough(profOf('saddle-node', -1), -1)[0], TOP + 0.8, TR.z], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  lab('lam2', 'slope +2: pushed away', [onTrough(profOf('saddle-node', -1), 1)[0], TOP + 1.4, TR.z], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

// ================================================ diagram: turning the dial ==================================================
const DGT = [0, 4.4, 8.4, 12.6]; const DGR = [-1, -1, -0.25, 0.3];
const RUNAWAY = (() => { const out = []; let x = 0; for (let k = 0; k <= 400; k += 1) { out.push({ t: k * 0.01, x: [x] }); x = Math.min(3, x + 0.01 * (0.3 + x * x)); } return out; })();
const diagramSet = set('dg', (l) => {
  const k = beatOf(l, DGT); const r = DGR[k];
  const x = k < 3 ? stableRest('saddle-node', r) : V.at1(RUNAWAY, clampT((l - 13) * 0.9, 0, 4), 0.01);
  return [
    floor('dg-floor'), ...troughAt('dg', 'saddle-node', r, x),
    ...diagram('dg-d', 'saddle-node', l < 4.4 ? null : r, restsAt('saddle-node', r)),
    above('dg-r0', `r = ${F(r, 2)}`, 0),
    above('dg-r1', restsAt('saddle-node', r).length ? `rests ${restsAt('saddle-node', r).map((p) => F(p.x, 2)).join(', ')}` : 'no rest: it runs off', 1),
    ...slate('dg-pf', l, T4, [[0, 'f(x; r) = r + x²'], [1, 'plot x* against r'], [1, 'r = −x²: solve for r, not x'], [2, 'x* = ±√(−r)'], [2, 'r = −1: ±1,  r = −0.25: ±0.5'], [3, 'upright slice = phase line at r']], { h: 0.15 }),
  ];
}, (l) => [
  lab('slice', 'gold thread: the phase line at this r', [DG.ox + 0.4, TOP + 2.55, 0], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 15.4, 15.8) }),
]);

// ================================================ dunes: the saddle-node ======================================================
const DNT = [0, 4.4, 8.4, 12.6, 16.8]; const DNR = [-1, -0.25, 0, 0, 0.2];
const GHOST2 = (() => { const out = []; let x = -1.6; for (let k = 0; k <= 600; k += 1) { out.push({ t: k * 0.01, x: [x] }); x = Math.min(3, x + 0.01 * (0.2 + x * x)); } return out; })();
const dunesSet = set('dn', (l) => {
  const k = beatOf(l, DNT); const r = DNR[k];
  const x = k < 4 ? (restsAt('saddle-node', r)[0]?.x ?? 0) : V.at1(GHOST2, clampT((l - 17.2) * 2.2, 0, 6), 0.01);
  return [
    floor('dn-floor'), ...troughAt('dn', 'saddle-node', r, x),
    ...diagram('dn-d', 'saddle-node', r, restsAt('saddle-node', r)),
    above('dn-r0', `wind: r = ${F(r, 2)}`, 0),
    above('dn-r1', restsAt('saddle-node', r).length ? `rests ${restsAt('saddle-node', r).map((p) => F(p.x, 2)).join(', ')}` : 'no rest: a slow crawl near 0', 1),
    ...slate('dn-pf', l, T5, [[0, 'f = r + x²:  hollow and crest'], [1, `r = −0.25:  x* = ${V.SN[0].x}, ${V.SN[1].x}`], [1, `slopes 2x*:  ${V.SN[0].s},  +${V.SN[1].s}`], [2, 'r = 0:  x² ≥ 0, half-stable'], [3, 'f = 0,  fₓ = 0  (two equations)'], [3, 'fₓₓ ≠ 0,  fᵣ ≠ 0  (open)'], [4, 'a small change keeps a fold']], { h: 0.15 }),
  ];
}, (l) => [
  lab('wind', 'the wind is the dial r; the sand re-forms', [TR.cx, TOP + 1.05, TR.z], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
  lab('merge', 'hollow and crest meet and vanish', [TR.cx + 0.3, TOP + 0.95, TR.z], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.0, 12.4) }),
]);

// ================================================ cross: the transcritical ====================================================
const CRT = [0, 4.4, 8.4, 12.6]; const CRR = [-0.5, 0.5, 0, 0.5];
const crossSet = set('cr', (l) => {
  const k = beatOf(l, CRT); const r = CRR[k]; const x = r === 0 ? 0 : stableRest('transcritical', r);
  return [
    floor('cr-floor'), ...troughAt('cr', 'transcritical', r, x),
    ...diagram('cr-d', 'transcritical', r, restsAt('transcritical', r)),
    above('cr-r0', `r = ${F(r, 2)}`, 0),
    above('cr-r1', `rests ${restsAt('transcritical', r).map((p) => F(p.x, 2)).join(', ')}`, 1),
    ...slate('cr-pf', l, T4, [[0, 'f = rx − x² = x(r − x)'], [0, 'x* = 0  and  x* = r'], [1, 'f′ = r − 2x'], [1, `r = 0.5: f′(0) = ${V.TC[0].s}, f′(0.5) = ${V.TC[1].s}`], [2, 'r < 0: 0 stable;  r > 0: r stable'], [3, 'x = 0 for all r: a factor x']], { h: 0.15 }),
  ];
}, (l) => [
  lab('swap', 'the two rests cross and trade stability', [TR.cx, TOP + 0.05, TR.z + 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.0, 12.4) }),
]);

// ================================================ fork: the pitchfork =========================================================
const FKT = [0, 4.4, 8.4, 12.6, 16.8];
const FK = [['pitchfork', -0.5, 0], ['pitchfork', 1, 1], ['subcritical', -0.1, 1], ['subcritical', 0.05, 1], ['imperfect', 1, 1]];
const forkSet = set('fk', (l) => {
  const [kind, r, pick] = FK[beatOf(l, FKT)]; const x = stableRest(kind, r, pick);
  return [
    floor('fk-floor'), ...troughAt('fk', kind, r, x),
    ...diagram('fk-d', kind, r, restsAt(kind, r)),
    above('fk-r0', `r = ${F(r, 2)}`, 0),
    above('fk-r1', `rests ${restsAt(kind, r).map((p) => F(p.x, 2)).join(', ')}`, 1),
    ...slate('fk-pf', l, T5, [[0, 'f(−x) = −f(x):  0 always rests'], [1, 'f′ = r − 3x²:  f′(0) = r,  f′(±√r) = −2r'], [2, 'rx + x³ − x⁵:  x² = (1 ± √(1 + 4r))/2'], [3, 'up: jump at r = 0;  down: fall at −1/4'], [4, 'h + rx − x³,  h = 0.1'], [4, `a fold at r = 3(h/2)^⅔ = ${V.IMPV.rc}`.replace('^⅔', '²ᐟ³')]], { h: 0.15 }),
  ];
}, (l) => [
  lab('lop', 'one branch detaches: a lopsided fork', [DG.ox, TOP + 0.3, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 20.0, 20.4) }),
]);

export const SETS1 = { trough: troughSet, stability: stabilitySet, diagram: diagramSet, dunes: dunesSet, cross: crossSet, fork: forkSet };
