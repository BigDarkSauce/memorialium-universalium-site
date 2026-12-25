// Figure 1: the sampling distribution of the mean, in 12 beats. Every number shown is computed here
// from seeded data; nothing is typed in.
import { P, mulberry32, lerp } from './engine.js';

const N = 60, M = 120, N0 = 5, N1 = 20, R = 6, BIN = 12, RM = 4, BINM = 8;
const X0 = 470, UNIT = 74, POP_Y = 270, TRAY_Y = 392, MEAN_Y = 640;
const sx = (v) => X0 + v * UNIT;
const rnd = mulberry32(20261115);

const pop = Array.from({ length: N }, () => Math.min(9.7, Math.max(0.2, 0.9 + (-Math.log(1 - rnd()) - Math.log(1 - rnd())) * 1.45)));
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
const MU = mean(pop), SIGMA = sd(pop);

// Each sample is N1 independent draws; the sample of size n is its first n draws.
const samples = Array.from({ length: M }, () => Array.from({ length: N1 }, () => Math.floor(rnd() * N)));
const meansAt = (n) => samples.map((s) => mean(s.slice(0, n).map((i) => pop[i])));
const sdMeans = (n) => sd(meansAt(n));

function stack(values, base, r = R, bin = BIN) {
  const count = new Map();
  return values.map((v) => { const b = Math.round((sx(v) - X0) / bin); const level = count.get(b) || 0; count.set(b, level + 1); return { x: X0 + b * bin, y: base - r - level * bin }; });
}
const popPos = stack(pop, POP_Y);
const S0 = stack(meansAt(N0), MEAN_Y, RM, BINM), S1 = stack(meansAt(N1), MEAN_Y, RM, BINM);

const bracket = (a, b, y) => `M${a.toFixed(1)} ${y - 6} V${y + 6} M${a.toFixed(1)} ${y} H${b.toFixed(1)} M${b.toFixed(1)} ${y - 6} V${y + 6}`;
function curveD(n) {
  const s = SIGMA / Math.sqrt(n); let d = '';
  for (let i = 0; i <= 100; i++) {
    const v = i / 10; const dens = Math.exp(-0.5 * ((v - MU) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
    d += `${i ? 'L' : 'M'}${sx(v).toFixed(1)} ${(MEAN_Y - dens * M * (BINM / UNIT) * BINM).toFixed(1)}`;
  }
  return d;
}

function axis(id, y, label) {
  const ticks = [];
  for (let v = 0; v <= 10; v++) {
    ticks.push({ kind: 'path', d: `M${sx(v)} ${y} v6`, stroke: P.ink3, sw: 1.2 });
    if (v % 2 === 0) ticks.push({ kind: 'text', x: sx(v), y: y + 20, text: String(v), anchor: 'middle', size: 12, fill: P.ink3 });
  }
  return [
    { op: 'create', id, kind: 'line', props: { x: sx(0) - 10, y, x2: sx(10) + 10, y2: y, stroke: P.ink, sw: 1.6 }, dur: 0.3 },
    { op: 'create', id: `${id}.t`, kind: 'g', props: { x: 0, y: 0, children: ticks }, dur: 0.3 },
    { op: 'create', id: `${id}.lab`, kind: 'text', props: { x: sx(10) + 10, y: y + 38, text: label, anchor: 'end', size: 12, fill: P.ink3, track: 0.8 }, dur: 0.3 },
  ];
}

function drawSample(tag, j, at, dur) {
  const idx = samples[j].slice(0, N0);
  const tray = stack(idx.map((i) => pop[i]), TRAY_Y);
  return {
    idx,
    mean: mean(idx.map((i) => pop[i])),
    ops: idx.map((i, k) => ({ op: 'create', id: `${tag}.${k}`, kind: 'circle', from: `pop.${i}`, at, dur, props: { x: tray[k].x, y: tray[k].y, r: R, fill: P.madder, z: 3 } })),
  };
}
const tick = (id, m, extra = {}) => ({ op: 'create', id, kind: 'line', props: { x: sx(m), y: TRAY_Y - 30, x2: sx(m), y2: TRAY_Y + 8, stroke: P.madder, sw: 3.2, cap: 'round', z: 4 }, ...extra });
const meanDot = (j, extra) => ({ op: 'create', id: `mean.${j}`, kind: 'circle', props: { x: S0[j].x, y: S0[j].y, r: RM, fill: P.verdigris, z: 3 }, ...extra });
const tint = (idx, fill, extra = {}) => idx.map((i) => ({ op: 'move', id: `pop.${i}`, to: { fill }, ...extra }));

const s1 = drawSample('s1', 0, 0.1, 0.9);
const s2 = drawSample('s2', 1, 0, 0.35);
const SLX = 960, SLW = 240, SLY = 176;

export const scene = {
  name: 'Sampling distribution of the mean',
  view: '250 96 1000 625',
  trackers: { n: N0 },
  facts: { MU, SIGMA, sd5: sdMeans(N0), sd20: sdMeans(N1) },
  beats: [
    { title: 'A population', body: 'Sixty measured values. Most are small and a few are large, so the pile leans.',
      ops: [...axis('ax.pop', POP_Y, 'POPULATION'), ...pop.map((v, i) => ({ op: 'create', id: `pop.${i}`, kind: 'circle', at: 0.25 + (i / N) * 0.55, dur: 0.2, fromPos: { x: popPos[i].x, y: popPos[i].y - 40 }, props: { x: popPos[i].x, y: popPos[i].y, r: R, fill: P.indigo, z: 2 } }))] },
    { title: 'Its centre and spread', body: 'The mean μ marks the centre. The standard deviation σ measures how far values sit from it.',
      ops: [
        { op: 'create', id: 'mu', kind: 'line', props: { x: sx(MU), y: 150, x2: sx(MU), y2: POP_Y, stroke: P.indigo, sw: 2, dash: '6 5', z: 5 }, dur: 0.5 },
        { op: 'create', id: 'mu.lab', kind: 'text', props: { x: sx(MU) + 9, y: 160, text: `mean μ = ${MU.toFixed(2)}`, size: 15, fill: P.indigo, weight: 600 }, at: 0.3, dur: 0.3 },
        { op: 'create', id: 'sig', kind: 'path', write: true, props: { d: bracket(sx(MU - SIGMA), sx(MU + SIGMA), POP_Y + 36), stroke: P.indigo, sw: 2.2, cap: 'round' }, at: 0.5, dur: 0.5 },
        { op: 'create', id: 'sig.lab', kind: 'text', props: { x: sx(MU), y: POP_Y + 56, text: `spread σ = ${SIGMA.toFixed(2)}`, anchor: 'middle', size: 15, fill: P.indigo, weight: 600 }, at: 0.7, dur: 0.3 },
      ] },
    { title: 'Draw a sample', body: 'Five values picked at random. Each one drops straight down, keeping its place on the axis.',
      ops: [
        { op: 'create', id: 'tray', kind: 'line', props: { x: sx(0) - 10, y: TRAY_Y, x2: sx(10) + 10, y2: TRAY_Y, stroke: P.pencil, sw: 1.2 }, dur: 0.2 },
        { op: 'create', id: 'tray.lab', kind: 'text', props: { x: sx(10) + 10, y: TRAY_Y + 20, text: 'ONE SAMPLE', anchor: 'end', size: 12, fill: P.ink3, track: 0.8 }, dur: 0.2 },
        ...tint(s1.idx, P.madder, { dur: 0.15 }), ...s1.ops,
      ] },
    { title: 'Its mean', body: 'One number stands for the whole sample.',
      ops: [tick('m1', s1.mean, { dur: 0.5 }),
        { op: 'create', id: 'm1.lab', kind: 'text', props: { x: sx(s1.mean) + 9, y: TRAY_Y - 34, text: `sample mean ${s1.mean.toFixed(2)}`, size: 15, fill: P.madder, weight: 600 }, at: 0.3, dur: 0.4 }] },
    { title: 'Keep only the mean', body: 'The mean drops to a new axis as one dot. The five values go back.',
      ops: [...axis('ax.mean', MEAN_Y, 'SAMPLE MEANS'), meanDot(0, { from: 'm1', at: 0.2, dur: 0.6 }),
        ...s1.idx.map((_, k) => ({ op: 'remove', id: `s1.${k}`, at: 0.5, dur: 0.4 })), { op: 'remove', id: 'm1', at: 0.6, dur: 0.4 }, { op: 'remove', id: 'm1.lab', at: 0.5, dur: 0.4 },
        ...tint(s1.idx, P.indigo, { at: 0.5, dur: 0.3 })] },
    { title: 'Again', body: 'A new sample of five gives a new mean.',
      ops: [...tint(s2.idx, P.madder, { dur: 0.1 }), ...s2.ops, tick('m2', s2.mean, { at: 0.35, dur: 0.15 }), meanDot(1, { from: 'm2', at: 0.5, dur: 0.3 }),
        ...s2.idx.map((_, k) => ({ op: 'remove', id: `s2.${k}`, at: 0.6, dur: 0.25 })), { op: 'remove', id: 'm2', at: 0.8, dur: 0.2 }, ...tint(s2.idx, P.indigo, { at: 0.8, dur: 0.2 })] },
    { title: 'Then 118 more', body: 'Each new dot is the mean of five values. They pile up.',
      ops: meansAt(N0).slice(2).map((m, k) => meanDot(k + 2, { fromPos: { x: sx(m), y: TRAY_Y - 6 }, at: (k / (M - 2)) * 0.8, dur: 0.2 })) },
    { title: 'Means crowd together', body: 'The means spread far less than the values they came from.',
      ops: [
        { op: 'create', id: 'sdm', kind: 'path', write: true, props: { d: bracket(sx(MU - 1), sx(MU + 1), MEAN_Y + 38), stroke: P.verdigris, sw: 2.2, cap: 'round' }, dur: 0.6 },
        { op: 'create', id: 'sdm.lab', kind: 'text', props: { x: sx(MU), y: MEAN_Y + 58, text: '', anchor: 'middle', size: 15, fill: P.verdigris, weight: 600 }, at: 0.4, dur: 0.4 },
        { op: 'move', id: 'sig', to: { sw: 3.4 }, dur: 0.5 },
      ] },
    { title: 'A bell appears', body: 'The pile of means follows a normal curve centred on μ, though the population leans.',
      ops: [
        { op: 'create', id: 'mu2', kind: 'line', props: { x: sx(MU), y: POP_Y + 66, x2: sx(MU), y2: MEAN_Y, stroke: P.indigo, sw: 1.4, dash: '3 6', z: 1 }, dur: 0.4 },
        { op: 'create', id: 'curve', kind: 'path', write: true, props: { d: curveD(N0), stroke: P.verdigris, sw: 2.6, cap: 'round', join: 'round', z: 6 }, at: 0.2, dur: 0.8 },
        { op: 'move', id: 'sig', to: { sw: 2.2 }, dur: 0.3 },
      ] },
    { title: 'Bigger samples', body: 'Raise n from 5 to 20. Every mean moves toward μ and the bell narrows.',
      ops: [
        { op: 'create', id: 'sl.track', kind: 'line', props: { x: SLX, y: SLY, x2: SLX + SLW, y2: SLY, stroke: P.ink3, sw: 4, cap: 'round' }, dur: 0.2 },
        { op: 'create', id: 'sl.ends', kind: 'g', props: { x: 0, y: 0, children: [{ kind: 'text', x: SLX, y: SLY + 22, text: '5', anchor: 'middle', size: 12, fill: P.ink3 }, { kind: 'text', x: SLX + SLW, y: SLY + 22, text: '20', anchor: 'middle', size: 12, fill: P.ink3 }] }, dur: 0.2 },
        { op: 'create', id: 'sl.knob', kind: 'circle', props: { x: SLX, y: SLY, r: 11, fill: P.madder, stroke: P.lit, sw: 3, z: 7 }, dur: 0.2 },
        { op: 'create', id: 'sl.lab', kind: 'text', props: { x: SLX, y: SLY - 20, text: '', anchor: 'middle', size: 16, fill: P.madder, weight: 700 }, dur: 0.2 },
        { op: 'set', tracker: 'n', to: N1, at: 0.25, dur: 0.75 },
      ] },
    { title: 'The rule', body: 'The spread of the means equals σ divided by the square root of n.',
      ops: [
        { op: 'create', id: 'f.sd', kind: 'text', from: 'sdm.lab', props: { x: 636, y: 468, text: 'spread of means', anchor: 'end', size: 22, fill: P.verdigris, weight: 600 }, dur: 0.6 },
        { op: 'create', id: 'f.eq', kind: 'text', props: { x: 656, y: 468, text: '=', anchor: 'middle', size: 22, fill: P.ink }, at: 0.3, dur: 0.3 },
        { op: 'create', id: 'f.sig', kind: 'text', from: 'sig.lab', props: { x: 706, y: 452, text: 'σ', anchor: 'middle', size: 28, fill: P.indigo, weight: 600, italic: true }, dur: 0.6 },
        { op: 'create', id: 'f.bar', kind: 'line', props: { x: 678, y: 461, x2: 736, y2: 461, stroke: P.ink, sw: 2 }, at: 0.3, dur: 0.3 },
        { op: 'create', id: 'f.rad', kind: 'path', write: true, props: { d: 'M682 480 l5 -3 l6 15 l9 -26 h30', stroke: P.ink, sw: 2, join: 'round', cap: 'round' }, at: 0.3, dur: 0.4 },
        { op: 'create', id: 'f.n', kind: 'text', from: 'sl.lab', props: { x: 716, y: 492, text: 'n', anchor: 'middle', size: 26, fill: P.madder, weight: 600, italic: true }, dur: 0.6 },
        { op: 'create', id: 'f.num', kind: 'text', props: { x: 480, y: 528, text: '', size: 18, fill: P.ink2 }, at: 0.6, dur: 0.4 },
        { op: 'create', id: 'f.meas', kind: 'text', props: { x: 480, y: 550, text: '', size: 14, fill: P.ink3 }, at: 0.7, dur: 0.3 },
      ] },
    { title: 'Quadruple n, halve the spread', body: `At n = 5 the rule gives ${(SIGMA / Math.sqrt(N0)).toFixed(2)}; at n = 20 it gives ${(SIGMA / Math.sqrt(N1)).toFixed(2)}.`,
      ops: [
        { op: 'create', id: 'ghost', kind: 'path', write: true, props: { d: curveD(N0), stroke: P.pencil, sw: 2, dash: '6 5', z: 5 }, dur: 0.7 },
        { op: 'create', id: 'ghost.lab', kind: 'text', props: { x: sx(MU + 1.5), y: MEAN_Y - 30, text: 'n = 5', size: 14, fill: P.ink3, weight: 600 }, at: 0.5, dur: 0.3 },
        { op: 'create', id: 'curve.lab', kind: 'text', props: { x: sx(MU) + 50, y: MEAN_Y - 84, text: 'n = 20', size: 14, fill: P.verdigris, weight: 600 }, at: 0.5, dur: 0.3 },
      ] },
  ],
  derive(state) {
    const { objs, trackers } = state; const n = trackers.n; const u = (n - N0) / (N1 - N0); const nR = Math.round(n);
    const up = (id, patch) => { const o = objs.get(id); if (o) objs.set(id, { ...o, ...patch(o) }); };
    if (u !== 0) for (let j = 0; j < M; j++) up(`mean.${j}`, (o) => ({ x: o.x + (S1[j].x - S0[j].x) * u, y: o.y + (S1[j].y - S0[j].y) * u }));
    const centre = lerp(mean(meansAt(N0)), mean(meansAt(N1)), u), half = lerp(sdMeans(N0), sdMeans(N1), u);
    up('sdm', () => ({ d: bracket(sx(centre - half), sx(centre + half), MEAN_Y + 38) }));
    up('sdm.lab', () => ({ x: sx(centre), text: `spread of means = ${sdMeans(nR).toFixed(2)}` }));
    up('curve', () => ({ d: curveD(n) }));
    up('sl.knob', () => ({ x: SLX + u * SLW }));
    up('sl.lab', () => ({ x: SLX + u * SLW, text: `n = ${nR}` }));
    up('f.num', () => ({ text: `= ${SIGMA.toFixed(2)} / √${nR} = ${(SIGMA / Math.sqrt(nR)).toFixed(2)}` }));
    up('f.meas', () => ({ text: `measured from the 120 dots: ${sdMeans(nR).toFixed(2)}` }));
  },
};
