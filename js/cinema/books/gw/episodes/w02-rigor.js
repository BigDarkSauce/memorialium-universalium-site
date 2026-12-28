/**
 * Film w02 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the laws of
 * js/core/gw; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w02.test.mjs).
 */
import * as L from '../../../../core/gw/laws.js';
import { sharesOf, star, ring } from '../../../../core/gw/shares.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { action, clapperAt, crankTurn, strip, sound, TW, STRIP, RING } from './w02-kit.js';
import { TILES, THETA, TAUGHT, U, waxAfter } from './w02-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, t) => Math.abs(a - b) <= t;
/** Pictures of four parts, spread by a fixed low-discrepancy walk. */
const PARTS = range(24).map((i) => sharesOf([0.618034, 0.754878, 0.569840, 0.819173].map((g) => 0.05 + (((i + 1) * g) % 1))));

/** At 24 strokes the crank moves the wire as far as each clapper moves, and only the full stroke brings the wax to the lip. */
export const leverCheck = (slack = 0) => run(range(24).flatMap((k) => { const p = k / 23; const way = TW.arm * Math.sin(crankTurn(p)) - slack * p;
  return TW.xs.map((x, i) => { const at = clapperAt(i, p); const moved = at.head[0] - clapperAt(i, 0).head[0]; const gap = x + at.lipIn - TW.wax - at.head[0];
    return [near(moved, way, 1e-9) && (p === 1 ? near(gap, 0, 1e-9) : gap > 1e-4), `stroke ${p}, bell ${i}: moved ${moved}, wire ${way}, gap ${gap}`]; }); }));

/** Under 24 lights, the light a star's receivers gather from the tiles has the parts of the tile counts. second: a lamp on the sky tiles only. */
export const mosaicCheck = (second = 0) => run(range(24).map((k) => { const I = 0.5 + 0.35 * k;
  const got = [0, 0, 0, 0]; TILES.flat().forEach((c) => { got[c] += I / 20 + (c === 1 ? second : 0); }); const { x } = star({ law: 'free', u: 0.05, v: 0, theta: got, light: (t) => 1 + 0.8 * Math.sin(3 * t + k), z0: [0, 0, 0, 0], T: 6 });
  const q = sharesOf(x); return [q.every((v, i) => near(v, THETA[i], 1e-9)), `light ${I}: ${q}`]; }));

const lengths = (z) => { const p = action('q', z, 0); return z.map((_, i) => { const w = p.find((s) => s.id === `q-wax${i}`); const top = clapperAt(i, 0).head; return w ? Math.hypot(...w.b.map((v, k) => v - top[k])) - TW.neck : 0; }); };
const widths = (z) => strip('q', sharesOf(z), STRIP.y).map((s) => s.outline[1][0] - s.outline[0][0] + 0.024);
/** Six silences under four laws of laws.js that fade by the clock: the sleeves drawn are what the law leaves, the strip drawn has not moved. */
export const waxCheck = (uneven = 0) => run(['64(1,1,1)', '67ratio', '68plain', '70free'].flatMap((id) => range(6).map((k) => {
  const t = 8 * (k + 1); const left = TAUGHT.map((z, i) => L.held(L.lawById(id), { ...L.BASE, u: U * (i === 1 ? 1 + uneven : 1) }, z, 0, 0, t)); const drawn = lengths(waxAfter(t)); const w = widths(left);
  return [drawn.every((v, i) => near(v, TW.long * left[i], 1e-5)) && w.every((v, i) => near(v, STRIP.w * sharesOf(TAUGHT)[i], 1e-6)), `${id}, ${t} units: sleeves ${drawn}, strip ${w}`];
})));

/** One pull on 24 chords, fresh and after 40 units: the rings drawn have the chord's parts, and all are smaller by one factor. */
export const bellCheck = (law = 'free') => run(PARTS.map((z, k) => { const t = 5 + 2 * k; const old = ring(z, { law }); const now = ring(z.map((v) => v * Math.exp(-U * t)), { law });
  const r = sound('q', now.map((v) => v / Math.max(...old)), 1, { one: true }).map((s) => s.radius); const s = sharesOf(r);
  return [s.every((v, i) => near(v, z[i], 1e-9)) && near(Math.max(...r), RING * Math.exp(-U * t), 1e-6), `chord ${k}: rings ${r}`]; }));

export const PROOFS = Object.freeze({
  'w02.lever': Pr('At 24 strokes of the lever the crank draws the wire as far as each of the four clappers moves, and only the full stroke touches all four bells.', () => leverCheck()),
  'w02.mosaic': Pr('Under 24 flickering lights the light gathered from the tiles keeps the parts of the tile counts.', () => mosaicCheck()),
  'w02.wax': Pr('After six silences under four laws the sleeves drawn are what the law leaves, and the strip of shares has not moved.', () => waxCheck()),
  'w02.bell': Pr('One pull on 24 faded chords draws rings in the chord\'s own parts, all smaller by the factor of the fading.', () => bellCheck()),
});
