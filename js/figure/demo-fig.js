/**
 * The proof figure of slice S2: the sampling distribution of the mean, as one mu-fig/1 description.
 * Pure: `buildDemo(formulas, { compact })` returns the description and the words of its beats. Every number
 * on the sheet is computed here from seeded data; none is typed in. It is a proof of the engine, not a
 * lesson: its claims carry no source quotes.
 *
 * The population is 40 scores built to have mean 70 and standard deviation exactly 15; each of 120 samples
 * is 25 draws with replacement, and "the sample of size n" is its first n draws, so when n changes every
 * mean dot moves to where its own sample's mean now is.
 *
 * Two sheets, one figure: `wide` (1000 units across) for a desk, `compact` (420 across, wider bins) for a
 * phone, where a wide sheet scaled down cannot be read. Ids, beats and numbers are the same on both.
 */
import { draw, fade, fromCopy, set, indicate, lag, seq, derive, placeFormula } from '../core/fig/index.js';
import { objectsOf, placesOf, scaleOf } from './dot-plot/model.js';
import { mulberry32 } from '../core/util/rng.js';

const SEED = 20261115;
const POP_N = 40; const SAMPLES = 120; const N_MIN = 4; const N_MAX = 25;
const MU = 70; const SIGMA = 15;
const AXIS = { min: 20, max: 120, tick: 20 };
const INKS = { se: 'b', sigma: 'd', n: 'a' };
const LAYOUTS = Object.freeze({
  wide: { size: { w: 1000, h: 690 }, popBox: { x: 120, y: 70, w: 760, h: 140 }, trayBox: { x: 120, y: 270, w: 760, h: 60 }, meanBox: { x: 120, y: 420, w: 760, h: 190 },
    pop: { step: 2.5, r: 5 }, means: { step: 1, r: 3 }, slider: { from: 680, to: 880, y: 40 }, formula: { x: 130, y: 340, scale: 0.03 }, workedDx: 190 },
  compact: { size: { w: 420, h: 770 }, popBox: { x: 24, y: 90, w: 372, h: 130 }, trayBox: { x: 24, y: 300, w: 372, h: 60 }, meanBox: { x: 24, y: 500, w: 372, h: 190 },
    pop: { step: 5, r: 5 }, means: { step: 2, r: 2 }, slider: { from: 230, to: 384, y: 38 }, formula: { x: 30, y: 372, scale: 0.03 }, workedDx: 190 },
});

const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
const r2 = (n) => Math.round(n * 100) / 100;

function population() {
  const rnd = mulberry32(SEED);
  const raw = Array.from({ length: POP_N }, () => rnd() + rnd() + rnd() + rnd());   // a bell-ish pile
  const m = mean(raw); const s = sd(raw);
  const values = raw.map((v) => MU + ((v - m) / s) * SIGMA);                        // mean 70 and spread 15, exactly
  const draws = Array.from({ length: SAMPLES }, () => Array.from({ length: N_MAX }, () => Math.floor(rnd() * POP_N)));
  return { values, draws };
}

/**
 * @param {{ 'se-rule': object, 'se-worked': object }} formulas compiled by tools/formula.mjs
 * @param {{ compact?: boolean }} [opts]
 */
export function buildDemo(formulas, { compact = false } = {}) {
  const L = compact ? LAYOUTS.compact : LAYOUTS.wide;
  const POP = { ...AXIS, ...L.pop }; const MEANS = { ...AXIS, ...L.means };
  const { values, draws } = population();
  const sigma = sd(values); const mu = mean(values);
  const meansAt = (n) => draws.map((d) => mean(d.slice(0, n).map((i) => values[i])));
  const popData = { ...POP, values: values.map((value, i) => ({ id: `pop.${i}`, value, stands: [`member.${i}`] })) };
  const meanData = (n) => ({ ...MEANS, values: meansAt(n).map((value, j) => ({ id: `mean.${j}`, value, ink: 'b', stands: [`sample.${j}`] })) });
  const pop = objectsOf(popData, L.popBox, { id: 'pop', ink: 'd', label: `POPULATION: ${POP_N} SCORES` });
  const means = objectsOf(meanData(N_MIN), L.meanBox, { id: 'means', ink: 'b', label: `MEANS OF ${SAMPLES} SAMPLES` });
  const scale = scaleOf(MEANS, L.meanBox); const popScale = scaleOf(POP, L.popBox);

  // One row per sample size: where each mean dot rests, and how far the means spread.
  const tables = { mx: {}, my: {}, sdm: {}, lo: {}, hi: {} };
  for (let n = N_MIN; n <= N_MAX; n += 1) {
    const at = placesOf(meanData(n), L.meanBox); const spread = sd(meansAt(n)); const centre = mean(meansAt(n));
    tables.mx[n] = draws.map((_, j) => at[`mean.${j}`].x); tables.my[n] = draws.map((_, j) => at[`mean.${j}`].y);
    tables.sdm[n] = r2(spread); tables.lo[n] = r2(scale.toX(centre - spread)); tables.hi[n] = r2(scale.toX(centre + spread));
  }
  const byN = (table, extra = {}) => ({ table, by: { tracker: 'n' }, lerp: true, ...extra });

  const trayBase = L.trayBox.y + L.trayBox.h; const popBase = L.popBox.y + L.popBox.h; const meanBase = L.meanBox.y + L.meanBox.h;
  const right = (box) => box.x + box.w + 8;
  // Two samples are shown being drawn; the other means arrive already made.
  const trayOf = (j, tag) => {
    const idx = draws[j].slice(0, N_MIN);
    const data = { ...POP, values: idx.map((i, k) => ({ id: `${tag}.${k}`, value: values[i], ink: 'a', stands: [`member.${i}`] })) };
    const m = mean(idx.map((i) => values[i])); const x = r2(popScale.toX(m));
    return { idx, m, x, dots: objectsOf(data, L.trayBox, { id: `${tag}.axis` }).filter((o) => o.kind === 'dot'),
      tick: { id: `${tag}.mean`, kind: 'line', x, y: trayBase - 34, x2: x, y2: trayBase + 6, ink: 'a', width: 3.2 },
      label: { id: `${tag}.lab`, kind: 'text', x: x + 9, y: trayBase - 38, text: `sample mean ${m.toFixed(1)}`, size: 15, weight: 600, ink: 'a-ink' } };
  };
  const s1 = trayOf(0, 's1'); const s2 = trayOf(1, 's2');
  const muX = r2(popScale.toX(mu)); const S = L.slider; const F = L.formula;
  const knobX = { op: 'map', args: [{ tracker: 'n' }, N_MIN, N_MAX, S.from, S.to] };
  const rule = placeFormula(formulas['se-rule'], { ...F, inks: INKS });
  const worked = placeFormula(formulas['se-worked'], { ...F, x: F.x + L.workedDx, inks: INKS });
  const whole = { op: 'round', args: [{ tracker: 'n' }] };

  const objects = [
    ...pop,
    { id: 'mu', kind: 'line', x: muX, y: L.popBox.y - 24, x2: muX, y2: popBase, ink: 'd', width: 2, dash: '6 5' },
    { id: 'mu.lab', kind: 'text', x: muX + 9, y: L.popBox.y - 12, text: `mean μ = ${mu.toFixed(1)}`, size: 15, weight: 600, ink: 'd-ink' },
    { id: 'sig', kind: 'path', d: `M${r2(popScale.toX(mu - sigma))} ${popBase + 44}L${r2(popScale.toX(mu + sigma))} ${popBase + 44}`, ink: 'd', width: 2.2 },
    { id: 'sig.lab', kind: 'text', x: muX, y: popBase + 64, text: `spread σ = ${sigma.toFixed(1)}`, anchor: 'middle', size: 15, weight: 600, ink: 'd-ink' },
    { id: 'tray', kind: 'group', x: 0, y: 0 },
    { id: 'tray.line', kind: 'line', in: 'tray', x: L.trayBox.x - 8, y: trayBase, x2: right(L.trayBox), y2: trayBase, ink: 'ink-4', width: 1.2 },
    { id: 'tray.lab', kind: 'text', in: 'tray', x: right(L.trayBox), y: trayBase + 18, text: `ONE SAMPLE OF ${N_MIN}`, anchor: 'end', size: 12, weight: 600, ink: 'ink-3' },
    ...s1.dots, s1.tick, s1.label, ...s2.dots, s2.tick,
    ...means,
    { id: 'curve', kind: 'path', d: `M${L.meanBox.x} ${meanBase}L${L.meanBox.x + L.meanBox.w} ${meanBase}`, ink: 'b', width: 2.4 },
    { id: 'sdm', kind: 'path', d: `M${tables.lo[N_MIN]} ${meanBase + 44}L${tables.hi[N_MIN]} ${meanBase + 44}`, ink: 'b', width: 2.2 },
    { id: 'sdm.lab', kind: 'text', x: muX, y: meanBase + 64, text: '', anchor: 'middle', size: 15, weight: 600, ink: 'b-ink' },
    { id: 'n.track', kind: 'line', x: S.from, y: S.y, x2: S.to, y2: S.y, ink: 'ink-3', width: 4 },
    { id: 'n.ends', kind: 'text', x: S.from - 16, y: S.y + 5, text: String(N_MIN), anchor: 'end', size: 12, ink: 'ink-3' },
    { id: 'n.ends2', kind: 'text', x: S.to + 16, y: S.y + 5, text: String(N_MAX), size: 12, ink: 'ink-3' },
    { id: 'n.knob', kind: 'dot', x: S.from, y: S.y, r: 11, ink: 'a', free: { tracker: 'n', axis: 'x', min: N_MIN, max: N_MAX, step: 1, from: S.from, to: S.to, label: 'Sample size n' } },
    { id: 'n.lab', kind: 'text', x: S.from, y: S.y - 20, text: '', anchor: 'middle', size: 16, weight: 700, ink: 'a-ink' },
    ...rule, ...worked,
    { id: 'calc', kind: 'text', x: F.x, y: F.y + 98, text: '', size: 15, ink: 'ink-2' },
    { id: 'calc2', kind: 'text', x: F.x, y: F.y + 120, text: '', size: 15, ink: 'ink-2' },
  ];

  const derives = [
    ...draws.map((_, j) => derive(`mean.${j}`, 'put', { add: {
      x: { op: 'sub', args: [byN('mx', { index: j }), tables.mx[N_MIN][j]] }, y: { op: 'sub', args: [byN('my', { index: j }), tables.my[N_MIN][j]] } } })),
    derive('sdm', 'span', { from: byN('lo'), to: byN('hi'), y: meanBase + 44 }),
    derive('sdm.lab', 'say', { template: 'spread of the means = {v}', values: { v: { value: { table: 'sdm', by: { tracker: 'n' } }, digits: 1 } } }),
    // Expected dots per bin is density × samples × bin width; one dot is one pitch (2r + 1) high.
    derive('curve', 'normalCurve', { mean: mu, sd: { op: 'div', args: [sigma, { op: 'sqrt', args: [{ tracker: 'n' }] }] }, lo: AXIS.min, hi: AXIS.max, x0: L.meanBox.x, x1: L.meanBox.x + L.meanBox.w, base: meanBase - 1, gain: SAMPLES * MEANS.step * (2 * MEANS.r + 1), steps: 100 }),
    derive('n.knob', 'put', { props: { x: knobX } }),
    derive('n.lab', 'put', { props: { x: knobX } }),
    derive('n.lab', 'say', { template: 'n = {n}', values: { n: { value: { tracker: 'n' }, digits: 0 } } }),
    derive('calc', 'say', { template: 'σ ÷ √n = {s} ÷ √{n} = {r}', values: {
      s: { value: sigma, digits: 1 }, n: { value: whole, digits: 0 }, r: { value: { op: 'div', args: [sigma, { op: 'sqrt', args: [whole] }] }, digits: 1 } } }),
    derive('calc2', 'say', { template: `measured from the ${SAMPLES} dots: {m}`, values: { m: { value: { table: 'sdm', by: { tracker: 'n' } }, digits: 1 } } }),
    ...worked.map((o) => derive(o.id, 'showWhen', { value: { tracker: 'n' }, equals: N_MAX })),
  ];

  const sample = (s) => lag(0.35, ...s.idx.map((i, k) => fromCopy(`pop.${i}`, s.dots[k].id, { dur: 0.7 })));
  const clear = (s, at) => [...s.dots.map((d) => fade(d.id, { to: 0, at, dur: 0.4 })), fade(s.tick.id, { to: 0, at, dur: 0.4 })];
  const beats = [
    { id: 'population', title: 'A population', body: 'Forty scores. Each dot is one score, standing on its value.',
      anims: [seq(fade('pop', { dur: 0.4 }), lag(0.08, ...values.map((_, i) => fade(`pop.${i}`, { dy: -24, dur: 0.35 }))))], hold: 0.2 },
    { id: 'centre', title: 'Its centre and spread', body: 'The mean marks the centre. The standard deviation says how far a score usually sits from it.',
      anims: [draw('mu', { dur: 0.5 }), fade('mu.lab', { at: 0.3, dur: 0.4 }), draw('sig', { at: 0.5, dur: 0.6 }), fade('sig.lab', { at: 0.8, dur: 0.4 })], hold: 0.2 },
    { id: 'sample', title: 'Draw a sample', body: 'Four scores picked at random. Each drops straight down and keeps its place on the axis.',
      anims: [fade('tray', { dur: 0.3 }), sample(s1)], hold: 0.2 },
    { id: 'mean', title: 'Its mean', body: 'One number now stands for the whole sample.',
      anims: [draw(s1.tick.id, { dur: 0.5 }), fade(s1.label.id, { at: 0.3, dur: 0.4 })], hold: 0.2 },
    { id: 'keep', title: 'Keep only the mean', body: 'The mean drops to a new axis as one dot. The four scores go back.',
      anims: [fade('means', { dur: 0.4 }), fromCopy(s1.tick.id, 'mean.0', { at: 0.3, dur: 0.7 }), ...clear(s1, 0.8), fade(s1.label.id, { to: 0, at: 0.8, dur: 0.4 })], hold: 0.2 },
    { id: 'again', title: 'Again', body: 'A new sample of four gives a different mean.',
      anims: [seq(sample(s2), draw(s2.tick.id, { dur: 0.3 }), fromCopy(s2.tick.id, 'mean.1', { dur: 0.6 })), ...clear(s2, 2.6)], hold: 0.2 },
    { id: 'many', title: `Then ${SAMPLES - 2} more`, body: 'Each new dot is the mean of four scores. They pile up.',
      anims: [fade('tray', { to: 0, dur: 0.4 }), lag(0.08, ...draws.slice(2).map((_, k) => fade(`mean.${k + 2}`, { dy: -40, dur: 0.3 })))], hold: 0.2 },
    { id: 'spread', title: 'Means crowd together', body: 'The means spread less than the scores they came from.',
      anims: [draw('sdm', { dur: 0.6 }), fade('sdm.lab', { at: 0.4, dur: 0.4 }), indicate('sig', { at: 0.8, dur: 0.8 })], hold: 0.2 },
    { id: 'bell', title: 'A bell appears', body: 'The pile follows a normal curve centred on the population mean. With so few dots the pile is lumpy.',
      anims: [draw('curve', { dur: 1 })], hold: 0.2 },
    { id: 'size', title: 'Bigger samples', body: 'Drag n. Every dot moves to the mean of its own, larger sample.',
      anims: [fade('n.track', { dur: 0.3 }), fade('n.ends', { dur: 0.3 }), fade('n.ends2', { dur: 0.3 }), fade('n.knob', { at: 0.2, dur: 0.3 }), fade('n.lab', { at: 0.2, dur: 0.3 }), indicate('n.knob', { at: 0.6, dur: 0.8 })], hold: 0.2 },
    { id: 'rule', title: 'The rule', body: 'The spread of the means is the spread of the scores divided by the square root of n.',
      anims: [fromCopy('sdm.lab', 'se-rule.se', { dur: 0.8 }), fromCopy('sig.lab', 'se-rule.sigma', { at: 0.3, dur: 0.8 }), fromCopy('n.lab', 'se-rule.n', { at: 0.6, dur: 0.8 }), fade('se-rule._rest', { at: 1.1, dur: 0.4 }), fade('calc', { at: 1.4, dur: 0.4 }), fade('calc2', { at: 1.5, dur: 0.4 })], hold: 0.2 },
    { id: 'worked', title: 'With n = 25', body: 'Fifteen divided by five is three. Drag n away and the worked line no longer applies, so it leaves.',
      anims: [set('n', N_MAX, { dur: 1.2 }), ...['sigma', 'n', 'se'].map((t, k) => fromCopy(`se-rule.${t}`, `se-worked.${t}`, { at: 1.3 + k * 0.2, dur: 0.6 })), fade('se-worked._rest', { at: 1.9, dur: 0.4 })], hold: 0.2 },
  ];

  const facts = { mu: r2(mu), sigma: r2(sigma), sdm: { ...tables.sdm }, rule: Object.fromEntries(Object.keys(tables.sdm).map((n) => [n, r2(sigma / Math.sqrt(Number(n)))])) };
  const fig = { format: 'mu-fig/1', id: compact ? 'sampling-demo-compact' : 'sampling-demo', size: L.size, trackers: { n: N_MIN }, data: { tables }, objects, derives,
    beats: beats.map(({ id, anims, hold }) => ({ id, anims, hold })) };
  return { fig, words: beats.map(({ id, title, body }) => ({ id, title, body })), facts, releaseAt: ['worked'] };
}
