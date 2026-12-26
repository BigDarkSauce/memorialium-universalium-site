/**
 * Plate kind "boundary-surface" (cmrb lessons u5, u6; stations c05 and c06): boundaries and the surfaces they contain, computed
 * by js/core/cmrb/c05-surface.js, filling.js and c06-surface.js. Drawn on the stage by the shared cmrb set (lesson3/kinds).
 *
 * model "polarity": { arcs, magnitude }   the signed contrast round a gray disk on a checkerboard (arcs alternate in sign).
 *   step 0 s per arc; 1 the light-to-dark cells s⁺ = max(s, 0); 2 the dark-to-light cells s⁻; 3 the pooling cells b = |s|;
 *   steps 1-3 also count the separate pieces of that boundary round the rim (1 = one closed boundary).
 *   asks (value): { what: 'pieces', of: 'plus'|'minus'|'pooled' }   (pick) { what: 'closed' }: the cells (plus, minus, pooled)
 *   whose boundary closes round the disk
 * model "rope": { cases: [{ name, left, right, tiltL?, tiltR? }] }   completion as the bipole AND rule on polarity-blind poles
 *   tuned to ±40°: step 0 the inducers' signed contrasts; 1 the poles |c| × tuning; 2 min(L, 1) + min(R, 1) against 1.5.
 *   asks (value): { what: 'pole', i, side: 'L'|'R' } · { what: 'sum', i }   (pick) { what: 'holds' }: the case (from 1) that holds
 * model "line": { kinds: ['walled', 'open', 'leaky'] }   the 20-cell worked line of filling-in (filling.js line20); step k shows
 *   the mean level inside and outside the compartment for the first k + 1 kinds.   asks (value): { what: 'mean', kind, side: 'in'|'out' }
 * model "coce": { f, a, D, joinedWidth }   step 0 the feature contours +f and −f; 1 the two framed compartments ±f/(D a);
 *   2 the frame's middle wall removed: one region, (f − f)/(D W).   asks (value): { what: 'raised' } · { what: 'dipped' }
 * model "ratio": { A, B, I, eps }   light across a border under a sloping light (filling.borderRatio): step 0 the light each side
 *   reflects; 1 their ratio and its limit A/B; 2 difference over sum across the border and within one patch (eps/I).
 *   asks (value): { what: 'ratio' } · { what: 'exact' } · { what: 'within' }
 * model "mill": { lights: [{ whole, disk? }] }   a disk in an annulus through the four-stage mill (c06-surface.diskAnnulus):
 *   step 0 the disk's luminance under each light; 1 its filled-in level.   asks (value): { what: 'level', i }
 *   (pick) { what: 'change', i }: 'same' | 'up' | 'down', the level under light i against light 1 (within 1 % is the same)
 * model "rings": { n, ring, left, right, D, delta }   the Koffka-Benussi ring (filling.koffkaBenussi): step 0 the feature contour
 *   of each half; 1 the whole ring's halves; 2 split by a line.   asks (value): { what: 'split', side: 'left'|'right' } ·
 *   { what: 'whole', side }   (pick) { what: 'lighter' }: the half ('left' | 'right') that fills higher once split
 * model "thread": { ends: [0/1 per row], range }   (u1, c01:illusion) the offset grating's line ends threaded by bipole cells
 *   (c01-overture.beadThread, the AND rule): step 0 a line end in each row; 1 each cell's flanks L + R (a cell sits between two
 *   rows, its flanks reach `range` rows each side); 2 which cells fire (both flanks) and how many.
 *   asks (value): { what: 'fires' } (the count) · { what: 'flanks', k } (cell k from 1)
 * model "surveyors": { s: [signed contrasts], Gamma }   (u1, c01:surveyors) one edge read by two surveyors (c01-overture
 *   edgeReadings, recoverEdge): step 0 each edge's contrast s; 1 the boundary b = [s − Γ]⁺ + [−s − Γ]⁺ (polarity pooled);
 *   2 the surface: which side is lighter, sign(s); 3 the edge rebuilt from both, sign × (b + Γ).
 *   asks (value): { what: 'boundary', i } · { what: 'lighter', i } · { what: 'recover', i }   (pick) { what: 'tells' }: the
 *   surveyor ('boundary' | 'surface') whose readings tell the edges apart
 */
import * as C5 from '../../../core/cmrb/c05-surface.js';
import { beadThread, edgeReadings, recoverEdge } from '../../../core/cmrb/c01-overture.js';
import * as F from '../../../core/cmrb/filling.js';
import { diskAnnulus } from '../../../core/cmrb/c06-surface.js';
import { makeKind, num, isNum, pos } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const ours = { en: 'Our model: our toy numbers; every level computed.', ru: 'Наша модель: числа наши; каждый уровень посчитан.' };
const tone = (v) => (v < 0 ? 'ice' : 'gold');
const bar = (id, label, value, t = tone(value), extra = {}) => ({ id, label, value, shown: num(value), tone: t, ...extra });
const L = (en, ru = en) => ({ en, ru });
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);

// --- polarity ------------------------------------------------------------------------------------------------------------
const rimOf = (p) => C5.rimContrast({ arcs: p.arcs, magnitude: p.magnitude, samples: p.arcs });
const polOf = (p) => { const s = rimOf(p); const c = C5.polarity(s); const runs = (xs) => C5.runsOnRing(xs.map((v) => v > 0)); return { s, ...c, runs: { plus: runs(c.plus), minus: runs(c.minus), pooled: runs(c.pooled) } }; };
const CELLS = { plus: L('light-to-dark', 'светлое к тёмному'), minus: L('dark-to-light', 'тёмное к светлому'), pooled: L('pooled', 'сумма') };

// --- rope ----------------------------------------------------------------------------------------------------------------
const ropeOf = (c) => C5.rope({ left: c.left, right: c.right, tiltL: c.tiltL ?? 0, tiltR: c.tiltR ?? 0 });
const nameOf = (c, k) => c.name ?? L(`case ${k + 1}`, `случай ${k + 1}`);
const side = (c, k, s) => ({ en: `${nameOf(c, k).en} ${s}`, ru: `${nameOf(c, k).ru} ${s === 'L' ? 'Л' : 'П'}` });

// --- line ----------------------------------------------------------------------------------------------------------------
const KINDS20 = { walled: L('walled', 'стена'), open: L('open', 'открыто'), leaky: L('leaky', 'щель') };

// --- mill ----------------------------------------------------------------------------------------------------------------
const lightName = (l) => L(l.disk ? `light ${l.whole}, disk +${l.disk}` : `light ${l.whole}`, l.disk ? `свет ${l.whole}, диск +${l.disk}` : `свет ${l.whole}`);
const changeOf = (p, i) => { const a = diskAnnulus(p.lights[0]).level; const b = diskAnnulus(p.lights[i]).level; return Math.abs(b - a) / a < 0.01 ? 'same' : b > a ? 'up' : 'down'; };

const MODELS = {
  polarity: {
    check: (p) => (Number.isInteger(p.arcs) && p.arcs >= 4 && p.arcs <= 10 && p.arcs % 2 === 0 && isNum(p.magnitude, 0.01, 10) ? [] : ['a polarity plate has an even number of arcs (4 to 10) and a magnitude']),
    steps: () => 3,
    view(p, step) {
      const r = polOf(p); const key = ['s', 'plus', 'minus', 'pooled'][step];
      const lines = ['s = signed contrast of each arc of the rim', ...(step >= 1 ? ['s⁺ = max(s, 0),  s⁻ = max(−s, 0)'] : []), ...(step >= 3 ? ['b = s⁺ + s⁻ = |s|'] : [])];
      const bars = r[key].map((v, k) => bar(`a${k}`, L(`${k + 1}`), v, step === 0 ? tone(v) : 'gold'));
      if (step) bars.push({ id: `pc-${key}`, label: L('pieces', 'частей'), value: r.runs[key], shown: String(r.runs[key]), tone: 'sand', sep: true });
      return { lines, bars, min: step === 0 ? -p.magnitude : 0, max: Math.max(p.magnitude, step ? r.runs[key] * p.magnitude / 2 : 0), caption: step ? { en: `${CELLS[key].en} cells on arcs 1 to ${p.arcs} of our rim.`, ru: `клетки: ${CELLS[key].ru}, дуги 1–${p.arcs} нашего обода.` } : { en: `Arcs 1 to ${p.arcs} of our rim: + light to dark, − dark to light.`, ru: `Дуги 1–${p.arcs} нашего обода: + от светлого к тёмному, − наоборот.` }, cue: ['signed contrast', 'light-to-dark cells', 'dark-to-light cells', 'pooled cells'][step] };
    },
    answer: (p, a) => (a?.what === 'pieces' && Object.hasOwn(CELLS, a.of) ? polOf(p).runs[a.of] : null),
    test: (p, a, v) => a?.what === 'closed' && Object.hasOwn(CELLS, v) && polOf(p).runs[v] === 1 && Object.keys(CELLS).filter((k) => polOf(p).runs[k] === 1).length === 1,
    bar: (p, a) => (a?.what === 'pieces' ? `pc-${a.of}` : null),
  },
  rope: {
    check: (p) => (Array.isArray(p.cases) && p.cases.length >= 2 && p.cases.length <= 4 && p.cases.every((c) => isNum(c.left, -5, 5) && isNum(c.right, -5, 5) && isNum(c.tiltL ?? 0, -90, 90) && isNum(c.tiltR ?? 0, -90, 90)) ? [] : ['a rope plate has 2 to 4 cases of two inducers (contrast, tilt)']),
    steps: () => 2,
    view(p, step) {
      const rs = p.cases.map(ropeOf); let bars; const lines = ['pole = |contrast| × max(0, 1 − |tilt|/40°)'];
      if (step === 0) bars = p.cases.flatMap((c, k) => [bar(`c${k}L`, side(c, k, 'L'), c.left), bar(`c${k}R`, side(c, k, 'R'), c.right)]);
      else if (step === 1) bars = p.cases.flatMap((c, k) => [bar(`p${k}L`, side(c, k, 'L'), rs[k].poles[0], 'gold'), bar(`p${k}R`, side(c, k, 'R'), rs[k].poles[1], 'gold')]);
      else { lines.push('holds iff min(L, 1) + min(R, 1) > 1.5'); bars = p.cases.map((c, k) => bar(`s${k}`, nameOf(c, k), rs[k].sum, 'gold')); }
      lines.unshift(`tilts (left/right): ${p.cases.map((c, k) => `${k + 1}: ${c.tiltL ?? 0}°/${c.tiltR ?? 0}°`).join(',  ')}`);
      return { lines, bars, min: step === 0 ? Math.min(0, ...p.cases.flatMap((c) => [c.left, c.right])) : 0, max: step === 2 ? 2 : 1, ceiling: step === 2 ? { value: 1.5, label: L('holds above', 'держит выше') } : undefined, caption: { en: 'Our model: poles tuned to ±40°, the sign of contrast pooled away.', ru: 'Наша модель: полюса настроены на ±40°, знак контраста отброшен.' }, cue: ['two inducers each', 'tuned, sign pooled away', 'both poles fed?'][step] };
    },
    answer(p, a) {
      const i = at(p.cases, a?.i); if (i === null) return null; const r = ropeOf(p.cases[i]);
      if (a.what === 'pole' && (a.side === 'L' || a.side === 'R')) return r.poles[a.side === 'L' ? 0 : 1];
      return a.what === 'sum' ? r.sum : null;
    },
    test: (p, a, v) => a?.what === 'holds' && at(p.cases, v) !== null && ropeOf(p.cases[v - 1]).holds && p.cases.filter((c) => ropeOf(c).holds).length === 1,
    bar: (p, a) => (a?.what === 'pole' ? `p${a.i - 1}${a.side}` : a?.what === 'sum' ? `s${a.i - 1}` : null),
  },
  line: {
    check: (p) => (Array.isArray(p.kinds) && p.kinds.length >= 1 && p.kinds.length <= 3 && p.kinds.every((k) => Object.hasOwn(KINDS20, k)) && new Set(p.kinds).size === p.kinds.length ? [] : ['a line plate lists 1 to 3 of walled, open, leaky']),
    steps: (p) => p.kinds.length - 1,
    view(p, step) {
      const bars = p.kinds.slice(0, step + 1).flatMap((k, j) => { const r = F.line20(k); return [bar(`${k}in`, L(`${KINDS20[k].en} in`, `${KINDS20[k].ru}, внутри`), r.inside.mean, tone(r.inside.mean), { sep: j > 0 }), bar(`${k}out`, L(`${KINDS20[k].en} out`, `${KINDS20[k].ru}, снаружи`), r.outside.mean)]; });
      return { lines: ['dS_i/dt = −D S_i + Σ_j P_ij (S_j − S_i) + X_i', 'walled: P = 0 across the border, mean = ΣX/(D N)'], bars, min: -5, max: 21, caption: { en: 'The worked line: bright sources inside, a dark one just outside; D = 0.01.', ru: 'Рабочая линия: светлые источники внутри, тёмный снаружи; D = 0.01.' }, cue: `${p.kinds[step]} border` };
    },
    answer(p, a) { if (a?.what !== 'mean' || !p.kinds.includes(a.kind)) return null; const r = F.line20(a.kind); return a.side === 'in' ? r.inside.mean : a.side === 'out' ? r.outside.mean : null; },
    bar: (p, a) => (a?.what === 'mean' ? `${a.kind}${a.side}` : null),
  },
  coce: {
    check: (p) => (pos(p.f) && pos(p.a) && pos(p.D) && pos(p.joinedWidth) ? [] : ['a coce plate has f, a, D and joinedWidth > 0']),
    steps: () => 2,
    view(p, step) {
      const r = F.coceToy(p); const lines = [`f = ${p.f}, a = ${p.a}, D = ${p.D}, W = ${p.joinedWidth}`, 'feature contours: +f left of the edge, −f right of it'];
      let bars;
      if (step === 0) bars = [bar('fl', L('left spring', 'левый родник'), p.f), bar('fr', L('right spring', 'правый родник'), -p.f)];
      else if (step === 1) { lines.push('framed: each side fills to ±f/(D a)'); bars = [bar('raised', L('left tank', 'левый бак'), r.closed.raised, 'water'), bar('dipped', L('right tank', 'правый бак'), r.closed.dipped, 'ice')]; }
      else { lines.push('joined: (f − f)/(D W) = 0'); bars = [bar('joined', L('one region', 'одна область'), r.joined, 'water')]; }
      const m = step === 0 ? p.f : Math.max(Math.abs(r.closed.raised), 1e-9);
      return { lines, bars, min: -m, max: m, caption: { en: `Our toy: f = ${p.f}, a = ${p.a}, D = ${p.D}; the same luminance outside the cusp.`, ru: `Наша игрушка: f = ${p.f}, a = ${p.a}, D = ${p.D}; вне выступа яркость одна.` }, cue: ['two springs at the edge', 'two sealed tanks', 'the wall removed'][step] };
    },
    answer: (p, a) => (a?.what === 'raised' ? F.coceToy(p).closed.raised : a?.what === 'dipped' ? F.coceToy(p).closed.dipped : null),
    bar: (p, a) => ({ raised: 'raised', dipped: 'dipped' }[a?.what] ?? null),
  },
  ratio: {
    check: (p) => (pos(p.A) && pos(p.B) && pos(p.I) && isNum(p.eps, 0, p.I * 0.5) ? [] : ['a ratio plate has A, B, I > 0 and 0 ≤ eps ≤ I/2']),
    steps: () => 2,
    view(p, step) {
      const r = F.borderRatio(p); const lines = [`reflectances A = ${p.A}, B = ${p.B}; light I ± ε, I = ${p.I}, ε = ${p.eps}`];
      let bars;
      if (step === 0) bars = [bar('lt', L('left: A(I + ε)', 'слева: A(I + ε)'), p.A * (p.I + p.eps), 'sand'), bar('rt', L('right: B(I − ε)', 'справа: B(I − ε)'), p.B * (p.I - p.eps), 'sand')];
      else if (step === 1) { lines.push('ratio A(I + ε)/(B(I − ε)) → A/B'); bars = [bar('ratio', L('ratio', 'отношение'), r.ratio), bar('rlim', L('A/B', 'A/B'), r.ratioLimit)]; }
      else { lines.push('across: (L − R)/(L + R) → (A − B)/(A + B);  within one patch: ε/I'); bars = [bar('exact', L('across', 'через границу'), r.exact), bar('limit', L('limit', 'предел'), r.limit), bar('within', L('within', 'внутри'), r.within, 'gold', { sep: true })]; }
      return { lines, bars, max: step === 0 ? p.A * (p.I + p.eps) : step === 1 ? r.ratio : 1, caption: ours, cue: ['light reflected each side', 'the ratio across', 'difference over sum'][step] };
    },
    answer: (p, a) => { const r = F.borderRatio(p); return { ratio: r.ratio, exact: r.exact, within: r.within }[a?.what] ?? null; },
    bar: (p, a) => ({ ratio: 'ratio', exact: 'exact', within: 'within' }[a?.what] ?? null),
  },
  mill: {
    check: (p) => (Array.isArray(p.lights) && p.lights.length >= 2 && p.lights.length <= 4 && p.lights.every((l) => isNum(l.whole, 0.01, 1000) && isNum(l.disk ?? 0, 0, 1000)) ? [] : ['a mill plate has 2 to 4 lights { whole, disk }']),
    steps: () => 1,
    view(p, step) {
      const rs = p.lights.map((l) => diskAnnulus(l));
      const bars = p.lights.map((l, k) => bar(`${step ? 'm' : 'st'}${k}`, lightName(l), step ? rs[k].level : rs[k].stimulus[60], step ? 'gold' : 'sand'));
      return { lines: ['disk 0.6, annulus 0.3, surround 0.1 (reflectances)', `lights: ${p.lights.map((l) => (l.disk ? `${l.whole} + ${l.disk} on the disk` : `${l.whole}`)).join(',  ')}`, ...(step ? ['Stimulus → Feature → Boundary → Output (filled-in mean)'] : [])], bars, max: Math.max(...bars.map((b) => b.value)), caption: ours, cue: step ? 'the disk as it is seen' : 'the light the disk sends' };
    },
    answer: (p, a) => { const i = at(p.lights, a?.i); return a?.what === 'level' && i !== null ? diskAnnulus(p.lights[i]).level : null; },
    test: (p, a, v) => a?.what === 'change' && at(p.lights, a.i) !== null && a.i > 1 && changeOf(p, a.i - 1) === v,
    bar: (p, a) => (a?.what === 'level' ? `m${a.i - 1}` : null),
  },
  rings: {
    check: (p) => (Number.isInteger(p.n) && p.n >= 8 && p.n <= 200 && p.n % 2 === 0 && pos(p.ring) && pos(p.left) && pos(p.right) && pos(p.D) && pos(p.delta ?? 1) ? [] : ['a rings plate has an even n, ring, left, right, D > 0']),
    steps: () => 2,
    view(p, step) {
      const xl = (p.ring - p.left) / (p.ring + p.left); const xr = (p.ring - p.right) / (p.ring + p.right);
      const lines = [`ring ${p.ring} on grounds ${p.left} (left) and ${p.right} (right)`, 'X = (ring − ground)/(ring + ground) at every cell of a half'];
      let bars;
      if (step === 0) bars = [bar('xl', L('left half', 'левая половина'), xl), bar('xr', L('right half', 'правая половина'), xr)];
      else { const r = F.koffkaBenussi({ ...p, split: step === 2 }); const k = step === 2 ? 'split' : 'whole'; lines.push(step === 2 ? 'a line walls the halves: each fills alone' : 'no line: the whole ring fills as one'); bars = [bar(`${k}L`, L('left half', 'левая половина'), r.leftMean, 'water'), bar(`${k}R`, L('right half', 'правая половина'), r.rightMean, 'water')]; }
      return { lines, bars, min: Math.min(0, ...bars.map((b) => b.value)), max: Math.max(...bars.map((b) => b.value), 0.1), caption: { en: `Our ring: ${p.n} cells, ring ${p.ring} on grounds ${p.left} and ${p.right}.`, ru: `Наше кольцо: ${p.n} клеток, кольцо ${p.ring} на фонах ${p.left} и ${p.right}.` }, cue: ['contour of each half', 'one ring', 'split by a line'][step] };
    },
    answer(p, a) {
      if ((a?.what !== 'split' && a?.what !== 'whole') || (a.side !== 'left' && a.side !== 'right')) return null;
      const r = F.koffkaBenussi({ ...p, split: a.what === 'split' }); return a.side === 'left' ? r.leftMean : r.rightMean;
    },
    test: (p, a, v) => { if (a?.what !== 'lighter') return false; const r = F.koffkaBenussi({ ...p, split: true }); return v === (r.leftMean > r.rightMean ? 'left' : 'right'); },
    bar: (p, a) => (a?.what === 'split' || a?.what === 'whole' ? `${a.what}${a.side === 'left' ? 'L' : 'R'}` : null),
  },
  thread: {
    check: (p) => (Array.isArray(p.ends) && p.ends.length >= 3 && p.ends.length <= 10 && p.ends.every((e) => e === 0 || e === 1) && Number.isInteger(p.range) && p.range >= 1 && p.range <= 3 ? [] : ['a thread plate has 3 to 10 rows of line ends (0 or 1) and a flank range of 1 to 3 rows']),
    steps: () => 2,
    view(p, step) {
      const n = p.ends.length; const t = beadThread(p.ends, p.range);
      const cellName = (k) => L(`${k < 0 ? '–' : k + 1}|${k + 1 >= n ? '–' : k + 2}`);
      const lines = ['line end in each row: 1, else 0', ...(step >= 1 ? [`a bipole cell sits between two rows; each flank reaches ${p.range} row${p.range > 1 ? 's' : ''}`] : []), ...(step >= 2 ? ['AND rule: it fires only when both flanks see an end'] : [])];
      let bars;
      const whole = (id, label, v, t) => ({ id, label, value: v, shown: String(v), tone: t });
      if (step === 0) bars = p.ends.map((e, r) => whole(`r${r}`, L(`row ${r + 1}`, `ряд ${r + 1}`), e, 'sand'));
      else if (step === 1) bars = t.cells.map((c, j) => whole(`f${j}`, cellName(c.k), c.L + c.R, 'gold'));
      else {
        bars = t.cells.map((c, j) => whole(`c${j}`, cellName(c.k), c.fires ? 1 : 0, 'gold'));
        const count = t.cells.filter((c) => c.fires).length;
        bars.push({ id: 'count', label: L('firing', 'горят'), value: count, shown: String(count), tone: 'sand', sep: true });
      }
      return { lines, bars, max: step === 2 ? Math.max(2, t.cells.filter((c) => c.fires).length / 3) : 2, caption: { en: `Our grating: ${n} rows of line ends; a|b names the cell between rows a and b.`, ru: `Наша решётка: ${n} рядов концов линий; a|b — клетка между рядами a и b.` }, cue: ['line ends', 'two flanks each', 'the AND rule threads them'][step] };
    },
    answer(p, a) {
      const t = beadThread(p.ends, p.range);
      if (a?.what === 'fires') return t.cells.filter((c) => c.fires).length;
      if (a?.what === 'flanks') { const k = at(t.cells, a.k); return k === null ? null : t.cells[k].L + t.cells[k].R; }
      return null;
    },
    bar: (p, a) => (a?.what === 'fires' ? 'count' : a?.what === 'flanks' ? `f${a.k - 1}` : null),
  },
  surveyors: {
    check: (p) => (Array.isArray(p.s) && p.s.length >= 2 && p.s.length <= 4 && p.s.every((v) => isNum(v, -5, 5) && v !== 0) && isNum(p.Gamma, 0, 1) && p.s.every((v) => Math.abs(v) > p.Gamma) ? [] : ['a surveyors plate has 2 to 4 nonzero edge contrasts s, each beyond its threshold Γ in [0, 1]']),
    steps: () => 3,
    view(p, step) {
      const r = p.s.map((v) => edgeReadings(v, p.Gamma));
      const name = (i) => L(`edge ${i + 1}`, `край ${i + 1}`);
      const lines = [`edges s = ${p.s.map((v) => num(v, 2)).join(', ')} (s > 0: left side lighter),  Γ = ${p.Gamma}`,
        ...(step >= 1 ? ['boundary: b = [s − Γ]⁺ + [−s − Γ]⁺, both polarities pooled'] : []),
        ...(step >= 2 ? ['surface: which side is lighter, sign(s), filled in: no position'] : []),
        ...(step >= 3 ? ['together: s = sign(s) × (b + Γ)'] : [])];
      const key = ['e', 'b', 'l', 'r'][step];
      const val = (i) => [p.s[i], r[i].boundary, r[i].lighter, recoverEdge(r[i].boundary, r[i].lighter, p.Gamma)][step];
      const bars = p.s.map((_, i) => (step === 2 ? { ...bar(`${key}${i}`, name(i), val(i)), shown: num(val(i), 0) } : bar(`${key}${i}`, name(i), val(i))));
      const lo = Math.min(0, ...bars.map((b) => b.value)); const hi = Math.max(0.1, ...bars.map((b) => b.value));
      return { lines, bars, min: lo, max: hi, caption: [{ en: 'Our edges: the same contrast, opposite polarity.', ru: 'Наши края: тот же контраст, противоположный знак.' }, { en: 'The boundary surveyor knows how strong, not which side.', ru: 'Землемер границ знает силу, но не сторону.' }, { en: 'The surface surveyor knows which side, not where or how strong.', ru: 'Землемер поверхностей знает сторону, но не место и не силу.' }, { en: 'Together the two readings give the whole edge back.', ru: 'Вместе два отсчёта возвращают весь край.' }][step], cue: ['two edges', 'the boundary surveyor', 'the surface surveyor', 'both together'][step] };
    },
    answer(p, a) {
      const i = at(p.s, a?.i); if (i === null) return null;
      const r = edgeReadings(p.s[i], p.Gamma);
      if (a.what === 'boundary') return r.boundary;
      if (a.what === 'lighter') return r.lighter;
      if (a.what === 'recover') return recoverEdge(r.boundary, r.lighter, p.Gamma);
      return null;
    },
    test(p, a, v) {
      if (a?.what !== 'tells' || (v !== 'boundary' && v !== 'surface')) return false;
      const r = p.s.map((x) => edgeReadings(x, p.Gamma));
      const differs = { boundary: new Set(r.map((x) => x.boundary)).size > 1, surface: new Set(r.map((x) => x.lighter)).size > 1 };
      return differs[v] && !differs[v === 'boundary' ? 'surface' : 'boundary'];
    },
    bar: (p, a) => ({ boundary: 'b', lighter: 'l', recover: 'r' }[a?.what] ? `${{ boundary: 'b', lighter: 'l', recover: 'r' }[a.what]}${a.i - 1}` : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const answerOf = (p, a) => { try { return model(p).answer(p, a); } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'boundary-surface',
  check: (p) => (model(p) ? model(p).check(p) : [`a boundary-surface plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step); return hide ? { ...v, bars: masked(v.bars, answerOf(p, hide)) } : v; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
});
