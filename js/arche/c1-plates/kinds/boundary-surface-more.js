/**
 * More models of the plate kind "boundary-surface" (cmrb lessons u5, u6, u7; stations c05, c06, c07), merged into its MODELS by
 * boundary-surface.js. Each is computed by js/core/cmrb (c05-surface, c06-surface, c07-boundary, boundary) with the films' own
 * toy parameters; this file only reads those computations and never changes one.
 *
 * model "ehrenstein": { counts: [lines drawn, ascending] }   the Ehrenstein figure on our grid (c05-surface.ehrenstein): step 0
 *   the light inside and outside the ring (the full figure); 1 the largest angular gap between line ends for each count (the
 *   ring boundary forms only when no gap exceeds 60°); 2 the filled-in level inside minus outside for each count.
 *   asks (value): { what: 'first' } the fewest listed lines that close the ring · { what: 'contrast', i }
 * model "kanizsa": { variants: ['plain'|'reverse'|'lines'|'crossing', ...] }   Kanizsa squares on our grid (c05-surface.kanizsa):
 *   step 0 the light inside and outside each square; 1 the filled-in level inside and outside.
 *   asks (value): { what: 'contrast', i }   (pick) { what: 'amodal' }: the variant (its name) completed with no brightness
 *   difference of its own (|inside − outside| < 1e-6)
 * model "neon": { J, k, blacks: [black contrasts], hue?: 'blue'|'red' }   neon spreading on our grid (c05-surface.neon, its
 *   Type 2 end gap boundary.typeTwoGap): step 0 the colour's and each black's contrast; 1 the coloured boundary near the
 *   junctions w = max(0, J − k J_black) for each case; 2 the colour filled into the illusory circle for each case.
 *   asks (value): { what: 'wall', i } · { what: 'threshold' } (J/k) · { what: 'circle', i }   (pick) { what: 'spreads' }: the
 *   case (from 1) whose colour pours into the circle
 * model "webs": { scales, theta, m }   depth from multiple-scale boundary webs over a shaded disk (c05-surface.depthWebs):
 *   step 0 the gray √(1 − r²) at five radii; 1 how many of the m radii each depth tray captures; 2 the what-if with only the
 *   outer rim: one compartment filled flat.   asks (value): { what: 'flat' } · { what: 'count', k }   (pick) { what: 'rim' }:
 *   the tray (from 1) that captures the gray at the rim
 * model "closure": { n, m, D }   filling-in on a ring of cells (c07-boundary.closure): step 0 the two sides of the wall when
 *   the region is closed; 1 the same with its far wall gone (open); 2 difference over sum, what surface contours read there.
 *   asks (value): { what: 'contrast', closed: true|false }   (pick) { what: 'confirmed' }: 'closed' | 'open', the case whose
 *   surface contour is strong (contrast above 0.5)
 * model "yarbus": { red, black, white, D, reach }   Yarbus's stabilized display on a line (c06-surface.yarbus): step 0 the
 *   luminance of each region; 1 the filled-in level of each region; 2 after the rectangles' edges are stabilized.
 *   asks (value): { what: 'before'|'after', region }   (pick) { what: 'lighter' }: 'diskBlack' | 'diskWhite', the disk that
 *   fills higher after stabilization
 * i counts from 1.
 */
import * as C5 from '../../../core/cmrb/c05-surface.js';
import { closure } from '../../../core/cmrb/c07-boundary.js';
import { yarbus } from '../../../core/cmrb/c06-surface.js';
import { num, isNum, isNums, pos } from './cmrb-view.js';

const L = (en, ru = en) => ({ en, ru });
const tone = (v) => (v < 0 ? 'ice' : 'gold');
const bar = (id, label, value, t = tone(value), extra = {}) => ({ id, label, value, shown: num(value), tone: t, ...extra });
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const ours = { en: 'Our model: our toy grid; every level computed.', ru: 'Наша модель: наша сетка; каждый уровень посчитан.' };

// --- ehrenstein -----------------------------------------------------------------------------------------------------------
const ehr = (c) => C5.ehrenstein({ count: c });
const linesName = (c) => L(`${c} lines`, `${c} лин.`);
const firstOf = (p) => p.counts.find((c) => ehr(c).complete) ?? null;

// --- kanizsa --------------------------------------------------------------------------------------------------------------
const KAN = { plain: L('plain', 'простой'), reverse: L('reversed', 'обратный'), lines: L('lines', 'с линиями'), crossing: L('crossed', 'перечёркнут') };
const kan = (v) => C5.kanizsa({ variant: v });

// --- neon -----------------------------------------------------------------------------------------------------------------
const HUE = { blue: L('blue', 'синий'), red: L('red', 'красный') };
const neonOf = (p, b) => C5.neon({ black: b, blue: p.J, k: p.k });
const wallOf = (p, b) => Math.max(0, p.J - p.k * b);

// --- webs -----------------------------------------------------------------------------------------------------------------
const websOf = (p) => C5.depthWebs({ scales: p.scales, theta: p.theta, m: p.m });
const RADII = [0.1, 0.3, 0.5, 0.7, 0.9];

// --- yarbus ---------------------------------------------------------------------------------------------------------------
const REG = { bg: L('ground', 'фон'), rectBlack: L('black', 'чёрная'), diskBlack: L('in black', 'в чёрной'), rectWhite: L('white', 'белая'), diskWhite: L('in white', 'в белой') };
const yOf = (p) => yarbus({ red: p.red, black: p.black, white: p.white, D: p.D, reach: p.reach });
const yLum = (p, r) => ({ bg: p.red, diskBlack: p.red, diskWhite: p.red, rectBlack: p.black, rectWhite: p.white }[r]);

export const MORE = {
  ehrenstein: {
    check: (p) => (isNums(p.counts, 2, 12, 2, 6) && p.counts.every(Number.isInteger) && p.counts.every((c, i) => i === 0 || c > p.counts[i - 1]) ? [] : ['an ehrenstein plate lists 2 to 6 ascending counts of lines (2 to 12)']),
    steps: () => 2,
    view(p, step) {
      const full = ehr(12);
      const lines = ['inner line ends lie on a circle; nothing is drawn inside', ...(step >= 1 ? ['a ring boundary forms iff no gap between line ends exceeds 60°'] : []), ...(step >= 2 ? ['seen = filled-in level inside − outside'] : [])];
      let bars;
      if (step === 0) bars = [bar('lin', L('light in', 'свет внутри'), full.lumInside, 'sand'), bar('lout', L('light out', 'свет снаружи'), full.lumOutside, 'sand')];
      else if (step === 1) bars = p.counts.map((c, k) => ({ ...bar(`g${k}`, linesName(c), C5.largestGap(ehr(c).angles), 'sand'), shown: num(C5.largestGap(ehr(c).angles), 0) }));
      else bars = p.counts.map((c, k) => bar(`e${k}`, linesName(c), ehr(c).contrast, 'gold'));
      return { lines, bars, max: Math.max(1, ...bars.map((b) => b.value)), ceiling: step === 1 ? { value: 60, label: L('reach 60°', 'охват 60°') } : undefined, caption: ours, cue: ['the same light in and out', 'the widest gap between ends', 'a disk brighter than the paper'][step] };
    },
    answer(p, a) { if (a?.what === 'first') return firstOf(p); const i = at(p.counts, a?.i); return a?.what === 'contrast' && i !== null ? ehr(p.counts[i]).contrast : null; },
    bar: (p, a) => (a?.what === 'contrast' ? `e${a.i - 1}` : null),
  },
  kanizsa: {
    check: (p) => (Array.isArray(p.variants) && p.variants.length >= 2 && p.variants.length <= 3 && p.variants.every((v) => Object.hasOwn(KAN, v)) && new Set(p.variants).size === p.variants.length ? [] : ['a kanizsa plate lists 2 or 3 of plain, reverse, lines, crossing']),
    steps: () => 1,
    view(p, step) {
      const rs = p.variants.map(kan);
      const bars = p.variants.map((v, k) => bar(`${step ? 's' : 'l'}${k}`, KAN[v], step ? rs[k].contrast : rs[k].lumInside - rs[k].lumOutside, step ? 'gold' : 'sand'));
      const lines = ['pac-men at the corners; the square itself is not drawn', step ? 'seen = filled-in level inside − outside the square' : 'light inside − outside the square'];
      return { lines, bars, min: Math.min(0, ...bars.map((b) => b.value)), max: Math.max(1, ...bars.map((b) => b.value)), caption: ours, cue: step ? 'what fills each square' : 'the same light in and out' };
    },
    answer(p, a) { const i = at(p.variants, a?.i); return a?.what === 'contrast' && i !== null ? kan(p.variants[i]).contrast : null; },
    test: (p, a, v) => a?.what === 'amodal' && p.variants.includes(v) && Math.abs(kan(v).contrast) < 1e-6 && p.variants.filter((x) => Math.abs(kan(x).contrast) < 1e-6).length === 1,
    bar: () => null,
  },
  neon: {
    check: (p) => (isNum(p.J, 0.01, 1) && isNum(p.k, 0.1, 1) && isNums(p.blacks, 0.05, 2, 2, 3) && (p.hue === undefined || Object.hasOwn(HUE, p.hue)) ? [] : ['a neon plate has a colour contrast J, k and 2 or 3 black contrasts']),
    steps: () => 2,
    view(p, step) {
      const hue = HUE[p.hue ?? 'blue'];
      const name = (k) => L(`case ${k + 1}`, `случай ${k + 1}`);
      const lines = [`black and ${hue.en} lines meet; k = ${p.k}`, ...(step >= 1 ? ['w = max(0, J − k J_black): the coloured boundary at a junction'] : []), ...(step >= 2 ? ['an end gap (w = 0) lets colour into the illusory circle'] : [])];
      let bars;
      if (step === 0) bars = [bar('j', L(hue.en, hue.ru), p.J, 'ember'), ...p.blacks.map((b, k) => bar(`b${k}`, L(`black ${k + 1}`, `чёрный ${k + 1}`), b, 'iron'))];
      else if (step === 1) bars = p.blacks.map((b, k) => bar(`w${k}`, name(k), wallOf(p, b), 'ember'));
      else bars = p.blacks.map((b, k) => bar(`f${k}`, name(k), neonOf(p, b).circleMean, 'water'));
      return { lines, bars, max: Math.max(p.J, ...bars.map((b) => b.value)), caption: ours, cue: ['two contrasts at each junction', 'what is left of the coloured boundary', 'colour in the circle'][step] };
    },
    answer(p, a) {
      if (a?.what === 'threshold') return p.J / p.k;
      const i = at(p.blacks, a?.i); if (i === null) return null;
      return a.what === 'wall' ? wallOf(p, p.blacks[i]) : a.what === 'circle' ? neonOf(p, p.blacks[i]).circleMean : null;
    },
    test: (p, a, v) => a?.what === 'spreads' && at(p.blacks, v) !== null && wallOf(p, p.blacks[v - 1]) === 0 && p.blacks.filter((b) => wallOf(p, b) === 0).length === 1,
    bar: (p, a) => (a?.what === 'wall' ? `w${a.i - 1}` : a?.what === 'circle' ? `f${a.i - 1}` : null),
  },
  webs: {
    check: (p) => (isNums(p.scales, 0.001, 1, 2, 6) && isNum(p.theta, 0.001, 1) && Number.isInteger(p.m) && p.m >= 10 && p.m <= 100 ? [] : ['a webs plate has 2 to 6 scales, a threshold theta and m radii']),
    steps: () => 2,
    view(p, step) {
      const w = websOf(p); const n = p.scales.length;
      const lines = ['gray L(r) = √(1 − r²): a sphere lit from the eye', ...(step >= 1 ? [`a web of scale σ forms at r iff |L(r) − L(r + σ)| ≥ θ, θ = ${p.theta}`, 'the finest web there captures the gray in its own depth tray'] : []), ...(step >= 2 ? ['only the rim: one compartment, filled flat'] : [])];
      let bars;
      if (step === 0) bars = RADII.map((r, k) => bar(`r${k}`, L(`r ${r}`), Math.sqrt(1 - r * r), 'sand'));
      else if (step === 1) bars = p.scales.map((s, k) => ({ ...bar(`t${k}`, L(`tray ${k + 1}`, `лоток ${k + 1}`), w.tray.filter((t) => t === k).length, 'glass'), shown: String(w.tray.filter((t) => t === k).length) }));
      else bars = [bar('flat', L('one flat tray', 'один плоский'), w.flat, 'glass')];
      return { lines, bars, max: step === 1 ? Math.max(...bars.map((b) => b.value)) : 1, caption: step === 1 ? { en: `Our ${p.m} radii; tray 1 is the coarsest web (nearest), tray ${n} the finest.`, ru: `Наши ${p.m} радиусов; лоток 1 — самая грубая сеть (ближе всех), лоток ${n} — самая тонкая.` } : ours, cue: ['a shaded disk', 'webs at many scales', 'what one rim alone gives'][step] };
    },
    answer(p, a) { const w = websOf(p); if (a?.what === 'flat') return w.flat; const k = at(p.scales, a?.k); return a?.what === 'count' && k !== null ? w.tray.filter((t) => t === k).length : null; },
    test: (p, a, v) => a?.what === 'rim' && at(p.scales, v) !== null && websOf(p).tray[p.m - 1] === v - 1,
    bar: (p, a) => (a?.what === 'flat' ? 'flat' : a?.what === 'count' ? `t${a.k - 1}` : null),
  },
  closure: {
    check: (p) => (Number.isInteger(p.n) && Number.isInteger(p.m) && p.n >= 8 && p.n <= 60 && p.m >= 2 && p.m < p.n - 2 && pos(p.D) ? [] : ['a closure plate has a ring of n cells, a region of m < n − 2 cells and D > 0']),
    steps: () => 2,
    view(p, step) {
      const c = closure({ closed: true, n: p.n, m: p.m, D: p.D }); const o = closure({ closed: false, n: p.n, m: p.m, D: p.D });
      const lines = [`a ring of ${p.n} cells; ${p.m} of them hold a source 1`, ...(step >= 2 ? ['surface contour = (in − out)/(in + out) at the wall'] : [])];
      const IN = L('in', 'внутри'); const OUT = L('out', 'снаружи');
      let bars;
      if (step === 0) bars = [bar('ci', IN, c.inside, 'water'), bar('co', OUT, c.outside, 'water')];
      else if (step === 1) bars = [bar('oi', IN, o.inside, 'water'), bar('oo', OUT, o.outside, 'water')];
      else bars = [bar('cc', L('closed', 'замкнутая'), c.contrast, 'gold'), bar('oc', L('open', 'открытая'), o.contrast, 'gold')];
      if (step < 2) lines.push(step ? 'open: the far wall is gone' : 'closed: walled on both sides');
      return { lines, bars, max: Math.max(1, ...bars.map((b) => b.value)), caption: ours, cue: ['a region walled on both sides', 'one wall gone', 'what feeds back to the boundary'][step] };
    },
    answer: (p, a) => (a?.what === 'contrast' && typeof a.closed === 'boolean' ? closure({ closed: a.closed, n: p.n, m: p.m, D: p.D }).contrast : null),
    test: (p, a, v) => a?.what === 'confirmed' && (v === 'closed' || v === 'open') && closure({ closed: v === 'closed', n: p.n, m: p.m, D: p.D }).contrast > 0.5 && closure({ closed: v !== 'closed', n: p.n, m: p.m, D: p.D }).contrast <= 0.5,
    bar: (p, a) => (a?.what === 'contrast' ? (a.closed ? 'cc' : 'oc') : null),
  },
  yarbus: {
    check: (p) => (isNum(p.red, 0.01, 1) && isNum(p.black, 0.01, 1) && isNum(p.white, 0.01, 1) && p.black < p.red && p.red < p.white && pos(p.D) && Number.isInteger(p.reach) && p.reach >= 1 && p.reach <= 8 ? [] : ['a yarbus plate has luminances black < red < white, D > 0 and a reach of 1 to 8 cells']),
    steps: () => 2,
    view(p, step) {
      const y = yOf(p);
      const lines = ['two red disks, one in a black and one in a white rectangle, on red', ...(step >= 1 ? ['each region fills to ΣX/(D N) between its boundaries'] : []), ...(step >= 2 ? ['stabilized: the rectangles\u2019 edges fade; the disks\u2019 edges stay'] : [])];
      let bars;
      if (step === 0) bars = Object.keys(REG).map((r) => bar(`l${r}`, REG[r], yLum(p, r), 'sand'));
      else if (step === 1) bars = Object.keys(REG).map((r) => bar(`b${r}`, REG[r], y.before[r]));
      else bars = ['bg', 'diskBlack', 'diskWhite'].map((r) => bar(`a${r}`, REG[r], y.after[r]));
      const vals = bars.map((b) => b.value);
      return { lines, bars, min: Math.min(0, ...vals), max: Math.max(1, ...vals), caption: { en: 'Our 96-cell line; black, white: the frames; in black, in white: their disks.', ru: 'Наша линия из 96 клеток; чёрная, белая — рамки; в чёрной, в белой — их диски.' }, cue: ['luminance of each region', 'each region fills', 'the rectangles fade'][step] };
    },
    answer(p, a) {
      const y = yOf(p);
      if (a?.what === 'before' && Object.hasOwn(y.before, a.region)) return y.before[a.region];
      if (a?.what === 'after' && Object.hasOwn(y.after, a.region)) return y.after[a.region];
      return null;
    },
    test: (p, a, v) => { if (a?.what !== 'lighter' || (v !== 'diskBlack' && v !== 'diskWhite')) return false; const y = yOf(p).after; return v === (y.diskBlack > y.diskWhite ? 'diskBlack' : 'diskWhite'); },
    bar: (p, a) => (a?.what === 'before' ? `b${a.region}` : a?.what === 'after' ? `a${a.region}` : null),
  },
};
