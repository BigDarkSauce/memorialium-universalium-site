/**
 * Film rf14 (book cmrbf): its last seven scenes as sets for the shared dive kit (sums, binomial, bell, pegboard, build, fog,
 * coda), and the hold "Build the bell". Every beam tilts by its computed torque; every heap of salt holds the share its bin is
 * due (prob.binomial), every grain falls along its own seeded walk; the chalk outline is the Gaussian of the same mean and
 * variance; the hold's bins are the dialled rows and bias, computed when the dial first stops there.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, plotBoard, bars, curve, baseLine, PB, bP, beamBalance, BM, pegboard, salt, heaps, QB, hash } from './rf14-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf14-play.js';
import { above, beatOf, clampT, go } from './rf14-sets.js';
import * as V from './rf14-values.js';

const F = V.fmt;
const HI = { y: TOP + 3.35, x: -5.0 }; // words above the pegboard
const binX = (m) => QB.cx + (m - 5) * QB.dx;
const peak = Math.max(...V.BIN.shares);
/** The heaps of the ten-row board at a fraction u (0..1) of their full height. */
const tenHeaps = (id, u = 1) => heaps(id, V.BIN.shares.map((s) => (0.92 * s * u) / peak));
/** The chalk Gaussian outline over the bins (same mean and variance as rows of nails with bias p). */
const outlineOver = (id, o = {}) => ({ id, float: 'a chalk line drawn on the glass in front of the bins', kind: 'tubes', material: 'chalk', channel: 1, paths: [range(101).map((i) => { const k = i / 10; return [binX(k), QB.shelf + 0.01 + (0.92 * V.outline(10, 0.5, k) / peak) * (QB.slat - 0.05), QB.z + 0.16]; })], thick: 0.009, g: 70, ...o });

// ================================================ sums: two dice on one beam =================================================
const sumsSet = set('su', (l) => {
  const b = beatOf(l, T5);
  let vals = V.BEAM.sums; let ps = V.BEAM.tent; let say = 'X + Y for two independent dice'; let tie = null;
  if (b === 3 && l < 12.3) { vals = V.BEAM.faces.map((v) => 2 * v); ps = V.BEAM.sixth; say = 'the same die counted twice: 2X'; }
  else if (b === 3) { vals = [7]; ps = [1]; say = 'opposite faces: X + (7 − X) = 7'; }
  if (b === 4) tie = [3, 7];
  const bal = beamBalance('su-bal', vals, ps, 7, 0.26, { tie });
  const vs = [V.BEAM.twoV.variance, V.BEAM.sameV.variance, 0];
  return [
    floor('su-floor'), ...bal.pieces,
    ...plotBoard('su'), baseLine('su-base'),
    ...(b >= 1 ? [bars('su-var', vs.map((v, i) => 0.14 * v * (b === 1 && i > 0 ? 0 : 1) + 0.004), { thick: 0.16 })] : []),
    above('su-r0', say, 0, { x: -5.2 }),
    above('su-r1', b === 3 && l >= 12.3 ? `variance ${V.BEAM.oppVar}` : b === 3 ? `variance ${V.BEAM.sameVar}` : `balances at ${V.BEAM.twoMean}, variance ${V.BEAM.twoVar}`, 1, { x: -5.2 }),
    ...slate('su-pf', l, T5, [[0, 'E[X + Y] = Σω (X(ω) + Y(ω)) P(ω)'], [0, '         = E[X] + E[Y]'], [1, `3.5 + 3.5 = ${V.BEAM.twoMean}`], [2, 'X′ = X − μ,  Y′ = Y − ν'], [2, 'E[(X′ + Y′)²] = E[X′²] + E[Y′²]'], [2, '              + 2E[X′Y′]'],
      [3, `Y = X:  4 Var X = ${V.BEAM.sameVar}`], [3, `Y = 7 − X:  ${V.BEAM.oppVar}`], [4, `independent:  2 × ${V.BEAM.var} = ${V.BEAM.twoVar}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('vars', 'variances: independent, same die, opposite', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 6.8, 7.1) }),
  lab('tie', 'a thread ties two weights: dependence', [BM.x, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ binomial: ten tosses, and the Cauchy beam ==========================================
const CV = range(21).map((i) => i - 10); const CP = (() => { const w = CV.map((v) => 1 / (Math.PI * (1 + v * v))); const t = w.reduce((a, b) => a + b, 0); return w.map((x) => x / t); })();
const binomialSet = set('bi', (l) => {
  const b = beatOf(l, T6); const K = range(11);
  if (b >= 5) {
    const k = clampT(Math.floor((l - 17.6) * 70), 0, V.BIN.run.length - 1); const f = clampT(V.BIN.run[k], -9.5, 9.5);
    const bal = beamBalance('bi-bal', CV, CP, f, 0.14);
    const run = V.BIN.run.slice(0, k + 1); const pts = run.map((m, i) => [i / 400, 0.9 + 0.12 * clampT(m, -7, 7)]);
    return [
      floor('bi-floor'), ...bal.pieces, ...plotBoard('bi'), baseLine('bi-base', { base: PB.base + 0.9 }),
      curve('bi-run', pts.length > 1 ? pts : [[0, 0.9], [0.002, 0.9]], { material: 'brass', thick: 0.01 }),
      above('bi-r0', `Cauchy: mean of ${k + 1} draws`, 0, { x: -5.2 }),
      above('bi-r1', `fulcrum chases it: ${F(V.BIN.run[k], 2)}`, 1, { x: -5.2 }),
      ...binSlate(l),
    ];
  }
  const bal = beamBalance('bi-bal', K, V.BIN.shares, 5, 0.28);
  return [
    floor('bi-floor'), ...bal.pieces, ...plotBoard('bi'), baseLine('bi-base'),
    bars('bi-sh', V.BIN.shares.map((s) => 6.5 * s), { thick: 0.08 }),
    ...(b === 3 ? [bars('bi-ge8', V.BIN.shares.map((s, i) => (i >= 8 ? 6.5 * s + 0.004 : 0.004)), { material: 'thread', tint: '#e0b04a', thick: 0.1, g: 60 })] : []),
    above('bi-r0', 'ten fair tosses: K heads', 0, { x: -5.2 }),
    above('bi-r1', b >= 4 ? `balances at ${V.BIN.mean}, variance ${V.BIN.var}` : b >= 2 ? `P(5) = ${V.BIN.s5}` : 'weights: P(K = k), k = 0 … 10', 1, { x: -5.2 }),
    ...binSlate(l),
  ];
}, (l) => [
  lab('ge8', 'gold: 8, 9 and 10 heads', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
  lab('run', 'the running mean jumps whenever a giant draw arrives', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 18.4, 19.0, 20.6, 20.9) }),
]);
const binSlate = (l) => slate('bi-pf', l, T6, [[0, 'K = X₁ + … + Xₙ,  Xᵢ ∈ {0, 1}'], [1, 'one path: pᵏ(1 − p)ⁿ⁻ᵏ'], [1, 'P(K = k) = C(n, k) pᵏ(1 − p)ⁿ⁻ᵏ'], [2, `C(10, 5) = 252:  ${V.BIN.s5}`], [3, `(45 + 10 + 1)/1024 = ${V.BIN.ge8}`],
  [4, 'E[Xᵢ] = p,  Var Xᵢ = p − p²'], [4, `np = ${V.BIN.mean},  np(1 − p) = ${V.BIN.var}`], [5, `Cauchy: P(|X| > 10) = ${V.BIN.cauchy}`]], { h: 0.14 });

// ================================================ bell: the Gaussian ==========================================================
const SX = 3.6; // the board's x runs over −SX … SX
const bx = (x) => (x + SX) / (2 * SX); const SY = 4.2; // world units per unit density
const phiPts = range(81).map((i) => { const x = -SX + (2 * SX * i) / 80; return [bx(x), SY * V.pdfNormal(x)]; });
const bellSet = set('be', (l) => {
  const b = beatOf(l, T5);
  const kk = b === 2 ? 1 + Math.min(2, Math.floor((l - 7.4) / 1.1)) : 0;
  const band = kk ? range(61).map((i) => { const x = -SX + (2 * SX * (i + 0.5)) / 61; return Math.abs(x) <= kk ? SY * V.pdfNormal(x) : 0.004; }) : null;
  const half = SY * V.pdfNormal(0) / 2; const hx = Math.sqrt(2 * Math.log(2));
  const PhiPts = range(81).map((i) => { const x = -SX + (2 * SX * i) / 80; return [bx(x), 1.8 * V.cdfNormal(x)]; });
  return [
    floor('be-floor'), ...pegboard('be-pb'), tenHeaps('be-heap'), outlineOver('be-out'),
    ...plotBoard('be'), baseLine('be-base'), curve('be-phi', phiPts, { material: 'brass', thick: 0.012 }),
    ...(band ? [bars('be-band', band, { material: 'thread', tint: '#e0b04a', thick: 0.02, g: 180, channel: 1 })] : []),
    ...(b === 3 ? [curve('be-fwhm', [[bx(-hx), half], [bx(hx), half]], { straight: true, thick: 0.012, material: 'thread', tint: '#e0b04a' })] : []),
    ...(b >= 4 ? [curve('be-cdf', PhiPts, { thick: 0.01 })] : []),
    above('be-r0', b === 2 ? `within ${kk} σ: ${V.BELL.w[kk - 1]}` : b === 3 ? `full width ${V.BELL.fwhm}σ` : b >= 4 ? `Φ(1) = ${V.BELL.phi1}` : `peak ${V.BELL.peak}`, 0, HI),
    above('be-r1', 'chalk on the bins: the same bell', 1, HI),
    ...slate('be-pf', l, T5, [[0, 'φ(x) = exp(−x²/2) / √(2π)'], [1, 'I² = ∫∫ exp(−(x² + y²)/2) dx dy'], [1, '   = ∫dθ ∫ exp(−r²/2) r dr = 2π'], [1, `I = √(2π) = ${V.BELL.root}`], [2, `±1, 2, 3σ:  ${V.BELL.w.join(', ')}`], [2, `beyond 3σ:  ${V.BELL.tail3}`],
      [3, 'exp(−x²/2σ²) = ½  ⇒  x = ±σ√(2 ln 2)'], [4, 'Φ(z) = ∫ φ(t) dt  from −∞ to z']], { h: 0.14 }),
  ];
}, (l) => [
  lab('band', 'gold: the share within the band', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
  lab('cdf', 'chalk S: Φ, the area so far', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ pegboard: the central limit theorem =================================================
const b100 = V.binomial(100, 0.5); const W100 = range(31).map((i) => i + 35);
const unifPts = (n, s = 0.9) => range(61).map((i) => { const x = (n * i) / 60; return [x / 3, s * V.F.uniformSumDensity(n, x)]; });
const flung = { id: 'pg-flung', float: 'salt grains flung onto the floor', kind: 'cloud', material: 'salt', body: false, g: 60, k: 0.9, points: (j) => [QB.cx + (hash(j, 3) < 0.5 ? -1 : 1) * (1.45 + 0.5 * hash(j, 5)), TOP + 0.01, QB.z + 0.3 * hash(j, 7)] };
const pegSet = set('pg', (l) => {
  const b = beatOf(l, T6);
  return [
    floor('pg-floor'), ...pegboard('pg-pb'), salt('pg-salt', V.PEG.walks, l, { go: 0.8, gap: 0.028, per: 0.1 }),
    ...(b >= 3 ? [outlineOver('pg-out', { alpha: go(l, 11.0) })] : []),
    ...(b >= 5 ? [flung, { id: 'pg-trap', kind: 'slab', material: 'iron', channel: 1, pos: [QB.cx - 0.95, QB.row0 - 5 * QB.dy, QB.z - 0.005], size: [0.36, 0.08, 0.02], g: 20, float: 'an iron flap screwed to the board' }] : []),
    ...plotBoard('pg'), baseLine('pg-base'),
    ...(b === 1 || b === 3 ? [bars('pg-ex', V.BIN.shares.map((s) => 6.5 * s), { thick: 0.08 }), bars('pg-ct', V.PEG.counts.map((c) => (6.5 * c) / 240 + 0.004), { material: 'thread', tint: '#e0b04a', thick: 0.025, g: 60 })] : []),
    ...(b === 3 ? [curve('pg-g', range(41).map((i) => [(i / 40), 6.5 * V.outline(10, 0.5, (i / 40) * 11 - 0.5)]), { thick: 0.01 })] : []),
    ...(b === 2 ? [curve('pg-u1', unifPts(1)), curve('pg-u2', unifPts(2), { material: 'thread', tint: '#e0b04a', thick: 0.01 }), curve('pg-u3', unifPts(3), { material: 'brass', thick: 0.012 })] : []),
    ...(b === 4 ? [bars('pg-100', W100.map((k) => (k <= 55 ? 22 * b100[k] : 0.004)), { thick: 0.04 }), bars('pg-100b', W100.map((k) => (k > 55 ? 22 * b100[k] : 0.004)), { material: 'thread', tint: '#9a9080', thick: 0.04, g: 80 })] : []),
    above('pg-r0', b === 2 ? 'sums of 1, 2, 3 uniforms' : b === 4 ? '100 tosses: at most 55 heads' : b >= 3 ? `largest gap ${V.PEG.gap10}` : 'ten rows of nails', 0, HI),
    above('pg-r1', b === 2 ? `peak ${V.PEG.ih3}; bell ${V.PEG.g3}` : b === 4 ? `exact ${V.PEG.exact}` : `${V.PEG.walks.length} grains, seeded walks`, 1, HI),
    ...slate('pg-pf', l, T6, [[0, 'K = X₁ + … + X₁₀,  right: Xᵢ = 1'], [1, `${V.BIN.row.slice(0, 3).join(' ')} … ${V.BIN.row[5]}`], [2, '(Sₙ − nμ)/(σ√n) → N(0, 1)'], [2, 'needs independence, σ² finite'], [3, `max gap: ${V.PEG.gap10} (10), ${V.PEG.gap20} (20)`],
      [4, `exact ${V.PEG.exact};  Φ(1.1) = ${V.PEG.corr}`], [4, `without the half: Φ(1) = ${V.PEG.raw}`], [5, 'σ² infinite: no bell']], { h: 0.14 }),
  ];
}, (l) => [
  lab('bars', 'brass: exact shares;  gold: our 240 grains', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 4.2, 4.8, 6.6, 6.9) }),
  lab('unif', 'flat, tent, three parabolas: a bell by three', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 7.6, 8.2, 10.0, 10.3) }),
  lab('trap', 'a trapdoor row flings grains far: a heavy tail', [QB.cx, TOP + 0.05, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.4, 20.7) }),
]);

// ================================================ build: the hold =================================================================
export const START = Object.freeze({ rows: 4, p: 0.5 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'rows', label: 'rows of nails', min: 1, max: 200, step: 1 }),
  Object.freeze({ id: 'p', label: 'each nail\'s bias to the right', min: 0.5, max: 0.95, step: 0.05 }),
]);
const readS = (s) => ({ rows: Math.min(200, Math.max(1, Math.round(s.rows ?? START.rows))), p: Math.min(0.95, Math.max(0.5, Math.round((s.p ?? START.p) * 20) / 20)) });
export const readings = (state) => { const r = readS(state); return V.holdAt(r.rows, r.p); };
export const GOAL = 0.005;
/** What the viewer has done so far (pure: the next record from the last and the new state). */
export function advance(seen, state) {
  const m = readings(state); const s = { fair: false, biased: false, ...seen };
  if (m.p === 0.5 && m.gap < GOAL) s.fair = true;
  if (s.fair && Math.abs(m.p - 0.9) < 1e-9 && m.gap < GOAL) s.biased = true;
  return s;
}
/** The goal: a gap below 0.005 with fair nails, then with nails biased 0.9. */
export function judge(state, seen = {}) {
  const m = readings(state); const s = advance(seen, state); const g = F(m.gap, 4);
  if (!s.fair) return { won: false, say: `${m.rows} row${m.rows > 1 ? 's' : ''}, bias ${F(m.p, 2)}: gap ${g}. Fair nails first: bring the gap below 0.005.` };
  if (!s.biased) return { won: false, say: `${m.rows} rows, bias ${F(m.p, 2)}: gap ${g}. Now set the bias to 0.90 and match again.` };
  return { won: true, say: `Done: fair nails, then bias 0.90 at ${m.rows} rows (gap ${g}).` };
}
export const readout = (state) => { const m = readings(state); return `${m.rows} row${m.rows > 1 ? 's' : ''}, bias ${F(m.p, 2)}: largest gap ${F(m.gap, 4)}.`; };
/** The dial panel; it carries what the viewer has done. */
export function createHold(host, opts) {
  let seen = {};
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { seen = advance(seen, s); return judge(s, seen); }, readout } });
  const open = panel.open; return { ...panel, open() { seen = {}; open(); } };
}
const WIN = 41;
/** The bins shown on the board: all of them when few, else the 41 round the mean. */
const window = (m) => { const n = m.rows + 1; if (n <= WIN) return range(n); const c = Math.round(m.mean); const lo = clampT(c - 20, 0, n - WIN); return range(WIN).map((i) => lo + i); };
/** The parts the dials move: the heaps (shares gathered into eleven bins), the board's bars and the chalk bell. */
export function holdLayout(state, prev, mix = 1, time = 0) {
  const m = readings(state); const pm = prev ? readings(prev) : m; const u = clamp01(mix);
  const hp = m.heaps.map((h, i) => pm.heaps[i] + (h - pm.heaps[i]) * u); const top = Math.max(...hp, 1e-9);
  const ks = window(m); const mx = Math.max(...ks.map((k) => m.shares[k]), V.pdfNormal(0, 0, Math.max(1e-6, m.sd)), 1e-9); const sc = 1.8 / mx;
  const xs = (k) => (k - ks[0] + 0.5) / ks.length;
  return [
    floor('bb-floor'), ...pegboard('bb-pb'), heaps('bb-heap', hp.map((h) => (0.92 * h) / top)),
    ...plotBoard('bb'), baseLine('bb-base'),
    bars('bb-sh', ks.map((k) => sc * m.shares[k] + 0.004), { thick: Math.min(0.08, 1.2 / ks.length), g: 160 }),
    curve('bb-g', range(81).map((i) => { const k = ks[0] - 0.5 + (ks.length * i) / 80; return [xs(k), sc * V.pdfNormal(k, m.mean, Math.max(1e-6, m.sd))]; }), { thick: 0.01 }),
    above('bb-t0', `${m.rows} row${m.rows > 1 ? 's' : ''}, bias ${F(m.p, 2)}`, 0, { ...HI, y: TOP + 3.2 }),
    above('bb-t1', `largest gap ${F(m.gap, 4)}`, 1, { ...HI, y: TOP + 3.2 }),
  ];
}
const buildSet = set('bb', (l) => holdLayout(START, null, 1, l), (l) => [
  lab('heaps', 'heaps: the shares gathered into eleven bins', [QB.cx, TOP + 0.05, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

// ================================================ fog: the bridge ==============================================================
const fogCloud = (id, d) => ({ id, kind: 'cloud', material: 'smoke', body: false, g: 700, k: 0.5 + 0.3 * d, points: (j) => [QB.cx - 1.6 + 3.2 * hash(j, 41), TOP + 0.05 + 2.9 * hash(j, 43), QB.z + 0.45 + 0.5 * hash(j, 45) * d] });
const fogSet = set('fg', (l) => {
  const b = beatOf(l, T5); const k = b === 1 ? clampT(Math.floor((l - 3.8) / 0.85), 0, 3) : 3;
  return [
    floor('fg-floor'), ...pegboard('fg-pb'), tenHeaps('fg-heap'), fogCloud('fg-fog', 1),
    above('fg-r0', b === 0 ? 'one look through fog' : b === 1 ? `${V.NS[k]} looks: noise ${V.AVG.sd[k]}` : b === 2 ? `p = 1/8: ${V.INFO.s8} bits` : b === 3 ? `p = 1/2: ${V.INFO.s2} bit` : `a fair die: ${V.INFO.die} bits`, 0, HI),
    above('fg-r1', b <= 1 ? 'σ = 1, independent looks' : b === 4 ? 'average doors over all outcomes' : 'surprise = −log₂ p', 1, HI),
  ];
});

// ================================================ coda ==========================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor'), ...pegboard('cd-pb'), tenHeaps('cd-heap'), outlineOver('cd-out'),
  above('cd-r0', 'a share of a tray; a bell of pushes', 0, HI),
]);
void T4; void bP; void txt;

export const SETS2 = { sums: sumsSet, binomial: binomialSet, bell: bellSet, pegboard: pegSet, build: buildSet, fog: fogSet, coda: codaSet };
