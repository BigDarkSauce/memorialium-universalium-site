/**
 * Pattern A7, drawing, part 4: the picture of a node small enough for the reasoning graph (74 to 130 px).
 * Pure. No words and no numbers: the card has those.
 *
 *   thumbOf(state) -> { size, objects }     objects of a mu-fig/1 description, every one at rest
 *
 * A stamp is the plot the node looks at, pale unless the plot itself is the news, and over it, at full
 * strength, the one thing the node adds: the picked sample, its mean, a falling mean, a bracket, the two
 * spreads, the bell, the band, the handle, the interval, the wrong centre. A node that asks something carries
 * a sign for it, and a sum carries what it asks for (a width, a size, one end of an interval). So no two nodes
 * of a lesson look alike (tests/arche-a7-fix.test.mjs), which bars with a small bracket did (S2 fix round 2).
 */
import { barsOf } from './figure-layout.js';
import { INKS, laneShown, isFree } from './figure-scene.js';

export const THUMB_SIZE = Object.freeze({ w: 160, h: 120 });
const BOX = Object.freeze({ x: 12, y: 26, w: 136, h: 70 });
const BASE = BOX.y + BOX.h;
const TOP_Y = 13;          // the row over the plot: a sample, an interval, a spread of the population, the handle
const UNDER_Y = 109;       // the row under the plot: a spread of the means, what a sum asks for
const POP_BINS = 12;
const MEAN_BINS = 28;
const BELL_STEPS = 24;
const PICKS = 24;          // at most this many members of a sample are drawn
const round = (n) => Math.round(n * 100) / 100 + 0;
const bracket = (a, b, y, cap = 5) => `M${a} ${y - cap}L${a} ${y + cap}M${a} ${y}L${b} ${y}M${b} ${y - cap}L${b} ${y + cap}`;

function begin(state) {
  const ax = { min: state.axis.min, max: state.axis.max };
  const unit = BOX.w / (ax.max - ax.min);
  const means = [...state.means, ...state.coming].map((m) => m.x);
  const focus = new Set(state.focus);
  const t = {
    state, ax, means, focus, objects: [], shows: state.shows, stats: state.stats, truth: state.truth,
    toX: (v) => round(BOX.x + (Math.min(ax.max, Math.max(ax.min, v)) - ax.min) * unit),
    piled: state.shows.mean && means.length > 3,
    reads: new Set(state.readouts.map((r) => r.id)),
    ink: state.biased ? INKS.bias : INKS.means,
  };
  t.onPopulation = focus.size > 0 && state.focus.every((f) => f === 'population');
  t.put = (...marks) => t.objects.push(...marks);
  return t;
}

/** The values as bars in `box`: at full strength when they are the node's news, pale when something stands on them. */
function bars(t, values, bins, ink, { strong, box = BOX, tag = 'bar' }) {
  const step = (t.ax.max - t.ax.min) / bins;
  const drawn = barsOf(values, t.ax, box, step);
  const paint = strong ? { ink, fill: `${ink}-wash` } : { ink: `${ink}-wash`, fill: `${ink}-wash` };
  for (const b of drawn) t.put({ id: `thumb.${tag}.${b.bin}`, kind: 'path', d: b.d, ...paint, width: 2.5 });
  return { step, most: Math.max(1, ...drawn.map((b) => b.count)) };
}

/** The plot: the pile where there is one and the node is not about the population alone; both, one over the other, at the recap. */
function plot(t) {
  const { state } = t;
  t.put({ id: 'thumb.axis', kind: 'line', x: BOX.x - 4, y: BASE, x2: BOX.x + BOX.w + 4, y2: BASE, ink: 'ink-2', width: 3 });
  const population = state.population.map((p) => p.x);
  if (state.kind === 'recap' && t.piled) {
    const half = BOX.h / 2 - 4;
    bars(t, population, POP_BINS, INKS.population, { strong: true, box: { ...BOX, h: half }, tag: 'bar.pop' });
    t.put({ id: 'thumb.axis.pop', kind: 'line', x: BOX.x - 4, y: BOX.y + half, x2: BOX.x + BOX.w + 4, y2: BOX.y + half, ink: 'ink-2', width: 2.5 });
    t.pile = bars(t, t.means, MEAN_BINS, t.ink, { strong: true, box: { ...BOX, y: BASE - half, h: half } });
    t.pileHeight = half;
  } else if (t.piled && !t.onPopulation) {
    t.pile = bars(t, t.means, MEAN_BINS, t.ink, { strong: t.focus.has('pile') || t.focus.has('bias') });
    t.pileHeight = BOX.h;
  } else if (t.shows.population) {
    bars(t, population, POP_BINS, INKS.population, { strong: t.focus.has('population') || t.focus.size === 0 });
  }
}

/** The bell the rule expects, on the scale of the bars: a bin of `step` holds total × step × density means. */
function bell(t) {
  const { stats, truth } = t;
  if (!(t.pile && t.shows.rule && !t.state.biased && stats.seRule > 0)) return;
  let d = '';
  for (let i = 0; i <= BELL_STEPS; i += 1) {
    const v = truth.mu + ((i / BELL_STEPS) * 2 - 1) * 3.2 * stats.seRule;
    const expected = t.means.length * t.pile.step * Math.exp(-0.5 * ((v - truth.mu) / stats.seRule) ** 2) / (stats.seRule * Math.sqrt(2 * Math.PI));
    d += `${i ? 'L' : 'M'}${t.toX(v)} ${round(BASE - Math.min(1.15, expected / t.pile.most) * t.pileHeight)}`;
  }
  const news = t.focus.has('rule') || t.focus.has('band');
  t.put({ id: 'thumb.bell', kind: 'path', d, ink: news ? 'ink' : 'ink-3', width: news ? 3.5 : 2.5 });
}

function centres(t) {
  const { stats, truth } = t;
  if (t.shows.pile || t.state.biased) t.put({ id: 'thumb.mu', kind: 'line', x: t.toX(truth.mu), y: BOX.y - 6, x2: t.toX(truth.mu), y2: BASE, ink: 'ink', width: 2.5, dash: '5 4' });
  if (t.state.bias) t.put({ id: 'thumb.bias', kind: 'line', x: t.toX(stats.meanOfMeans), y: BOX.y - 6, x2: t.toX(stats.meanOfMeans), y2: BASE, ink: INKS.bias, width: 4 });
}

/** The sample looked at, over the plot; where the node turns it into its mean, each member leans to that mean. */
function sample(t) {
  const { state } = t;
  if (!t.piled && t.shows.mean) t.means.forEach((x, i) => t.put({ id: `thumb.mean.${i}`, kind: 'dot', x: t.toX(x), y: BASE - 9 - i * 4, r: 7, ink: INKS.means }));
  if (!laneShown(state)) return;
  const picked = state.sample.values.slice(0, PICKS);
  const gathers = t.focus.has('mean') || state.kind === 'zoom';
  const at = { x: t.toX(state.sample.mean), y: BASE - 9 };
  if (gathers) {
    t.put({ id: 'thumb.gather', kind: 'path', d: picked.map((v) => `M${t.toX(v)} ${TOP_Y + 5}L${at.x} ${at.y}`).join(''), ink: INKS.sample, width: 2.5 });
    if (t.piled) t.put({ id: 'thumb.gathered', kind: 'dot', x: at.x, y: at.y, r: 7, ink: INKS.sample });
  }
  picked.forEach((v, k) => t.put({ id: `thumb.pick.${k}`, kind: 'dot', x: t.toX(v), y: TOP_Y, r: 4.5, ink: INKS.sample }));
  if (state.interval) {
    const lo = t.toX(state.interval.lo); const hi = t.toX(state.interval.hi);
    t.put({ id: 'thumb.ci', kind: 'path', d: bracket(lo, hi, TOP_Y, 7), ink: INKS.sample, width: 3.5 });
    // A sum that asks for one end of the interval marks that end.
    const end = state.asked?.step === 'lo' ? lo : state.asked?.step === 'hi' ? hi : null;
    if (end !== null) t.put({ id: 'thumb.ci.end', kind: 'dot', x: end, y: TOP_Y, r: 8, ink: 'accent' });
  }
}

/** Widths: the spread of the means under the plot, the population's over it, how far each reaches, the band of a run. */
function widths(t) {
  const { state, stats, truth } = t;
  const measured = t.piled && !t.onPopulation && t.shows.spread && t.shows.pile && state.count >= 2 && (t.focus.has('spread') || t.reads.has('se_measured'));
  if (measured && !state.range) t.put({ id: 'thumb.se', kind: 'path', d: bracket(t.toX(stats.meanOfMeans - stats.seMeasured), t.toX(stats.meanOfMeans + stats.seMeasured), UNDER_Y, 7), ink: t.ink, width: 3.5 });
  if (t.reads.has('sigma') && t.focus.has('population')) t.put({ id: 'thumb.sigma', kind: 'path', d: bracket(t.toX(truth.mu - truth.sigma), t.toX(truth.mu + truth.sigma), TOP_Y, 7), ink: INKS.population, width: 3.5 });
  // A contrast of the two spreads: each end of the population's tied down to the matching end of the means'.
  if (measured && state.kind === 'contrast' && t.reads.has('sigma') && t.focus.has('population') && !state.range) {
    for (const [side, s] of [['lo', -1], ['hi', 1]]) t.put({ id: `thumb.vs.${side}`, kind: 'line', x: t.toX(truth.mu + s * truth.sigma), y: TOP_Y + 8, x2: t.toX(stats.meanOfMeans + s * stats.seMeasured), y2: UNDER_Y - 8, ink: 'ink-3', width: 2.5, dash: '4 4' });
  }
  if (state.range) {
    t.put({ id: 'thumb.rng', kind: 'path', d: bracket(t.toX(state.range.pop.lo), t.toX(state.range.pop.hi), TOP_Y, 7), ink: INKS.population, width: 3.5 },
      { id: 'thumb.rng.means', kind: 'path', d: bracket(t.toX(state.range.means.lo), t.toX(state.range.means.hi), UNDER_Y, 7), ink: INKS.means, width: 3.5 });
  }
  if (t.shows.band && t.focus.has('band') && !state.biased) {
    const b = stats.noiseBand;
    t.put({ id: 'thumb.band.lo', kind: 'line', x: t.toX(truth.mu - b.hi), y: UNDER_Y, x2: t.toX(truth.mu - b.lo) - 1, y2: UNDER_Y, ink: 'ink', width: 9 },
      { id: 'thumb.band.hi', kind: 'line', x: t.toX(truth.mu + b.lo) + 1, y: UNDER_Y, x2: t.toX(truth.mu + b.hi), y2: UNDER_Y, ink: 'ink', width: 9 });
  }
}

/** The size of the samples: the handle where it is dragged, else a bar as long as the root of n where the node reads n. */
function size(t) {
  const { state } = t;
  if (isFree(state)) {
    const f = state.free.n; const x = round(98 + ((state.n - f.min) / (f.max - f.min)) * 46);
    t.put({ id: 'thumb.track', kind: 'line', x: 98, y: TOP_Y, x2: 144, y2: TOP_Y, ink: 'ink-3', width: 3 }, { id: 'thumb.knob', kind: 'dot', x, y: TOP_Y, r: 8, ink: INKS.sample });
    return;
  }
  const told = t.reads.has('n') || (state.kind === 'whole' && t.piled);
  if (told && !laneShown(state) && !state.range) t.put({ id: 'thumb.size', kind: 'line', x: 14, y: TOP_Y, x2: round(14 + 8 * Math.sqrt(state.n)), y2: TOP_Y, ink: INKS.sample, width: 7 });
}

/** What the node's kind adds that no layer says: a mean on its way down (a run), the sign of a formula. */
function kind(t) {
  const { state } = t;
  if (state.kind === 'run' && t.piled) {
    const x = t.toX(t.truth.mu) + 22;
    t.put({ id: 'thumb.fall', kind: 'line', x, y: 6, x2: x, y2: BOX.y + 8, ink: t.ink, width: 2.5, dash: '3 4' }, { id: 'thumb.fall.dot', kind: 'dot', x, y: BOX.y + 12, r: 6, ink: t.ink });
  }
  if (state.kind === 'formula') {
    // A fraction: one thing over another.
    t.put({ id: 'thumb.frac', kind: 'line', x: 128, y: 14, x2: 150, y2: 14, ink: 'ink', width: 3 },
      { id: 'thumb.frac.top', kind: 'dot', x: 139, y: 6, r: 4, ink: INKS.population }, { id: 'thumb.frac.low', kind: 'dot', x: 139, y: 22, r: 4, ink: INKS.sample });
  }
}

const COVER_ROWS = 9;      // intervals drawn on a stamp, taken evenly from the run's (a miss among them is kept)

/** What three kinds of node add that no layer says: a pick going back, one sample's own spread, every sample's interval. */
function extras(t) {
  const { state } = t;
  const picks = laneShown(state) ? state.sample.values : [];
  // An assumption about the picking: the first pick goes back down among the others.
  if (state.nodeType === 'assumption' && picks.length && !t.piled) {
    const x = t.toX(picks[0]); const tip = BOX.y + 30;
    t.put({ id: 'thumb.back', kind: 'path', d: `M${x} ${TOP_Y + 8}L${x} ${tip}M${x - 7} ${tip - 9}L${x} ${tip}L${x + 7} ${tip - 9}`, ink: INKS.sample, width: 3.5 },
      { id: 'thumb.back.home', kind: 'dot', x, y: tip + 9, r: 6, ink: INKS.sample });   // where it lands: back among the others
  }
  // The sample's own spread, where the node reads it: a bracket in the sample's ink, about its own mean.
  if (t.reads.has('sample_sd') && state.sample) {
    const { values, mean } = state.sample;
    const sd = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length);
    t.put({ id: 'thumb.own', kind: 'path', d: bracket(t.toX(mean - sd), t.toX(mean + sd), BOX.y + 12, 7), ink: INKS.sample, width: 3.5 });
  }
  if (state.coverage) {
    const rows = [...state.coverage].sort((a, b) => a.lo - b.lo);
    const step = Math.max(1, Math.floor(rows.length / COVER_ROWS));
    const shown = rows.filter((r, i) => i % step === 0 || !r.holds).slice(0, COVER_ROWS + 4);
    shown.forEach((r, i) => {
      const y = round(BASE - 6 - i * ((BOX.h - 10) / shown.length));
      t.put({ id: `thumb.cov.${i}`, kind: 'line', x: t.toX(r.lo), y, x2: t.toX(r.hi), y2: y, ink: r.holds ? INKS.means : INKS.sample, width: r.holds ? 2.5 : 4 });
    });
  }
}

/**
 * A wordless sign, in the corner under the axis, for what the node asks of the learner: a diamond for a
 * prediction, two bars for a number to work out, three rising bars for an order to rebuild. A sum also shows
 * what it asks for: a width (as wide as the case's own answer), or a size (a handle on its line).
 */
function asks(t) {
  const { state } = t; const what = state.asks;
  const x = 136; const w = 16; const y = UNDER_Y; const line = (id, x2, dy) => ({ id: `thumb.ask.${id}`, kind: 'line', x, y: y + dy, x2, y2: y + dy, ink: 'accent', width: 3 });
  // A prediction: the diamond, and a dashed line from it up into the plot, where the guess is about to be tested.
  if (what === 'predict' || what === 'transfer') t.put({ id: 'thumb.ask', kind: 'path', d: `M${x + w / 2} ${y - 8}L${x + w} ${y}L${x + w / 2} ${y + 8}L${x} ${y}L${x + w / 2} ${y - 8}`, ink: 'accent', width: 3 },
    { id: 'thumb.ask.aim', kind: 'line', x: x + w / 2, y: y - 12, x2: x + w / 2, y2: BOX.y + 22, ink: 'accent', width: 2.5, dash: '4 4' });
  if (what === 'rebuild') t.put(line('a', x + 6, -6), line('b', x + 11, 0), line('c', x + w, 6));
  if (what !== 'derive') return;
  t.put(line('a', x + w, -3.5), line('b', x + w, 3.5));
  const asked = state.asked ?? {};
  const mid = t.toX(t.truth.mu);
  if ((asked.step === 'se' || asked.step === 'share') && asked.se > 0) {
    const half = round(Math.min(56, 6 + 12 * asked.se));
    t.put({ id: 'thumb.ask.se', kind: 'path', d: bracket(Math.max(4, mid - half), mid + half, UNDER_Y, 7), ink: 'accent', width: 3.5 });
    // The same sum for a quarter of the sample: twice as wide, and paler.
    if (asked.compare) t.put({ id: 'thumb.ask.was', kind: 'path', d: bracket(Math.max(4, mid - 2 * half), Math.min(124, mid + 2 * half), TOP_Y, 7), ink: 'ink-3', width: 3 });
  }
  if (asked.step === 'size') t.put({ id: 'thumb.ask.track', kind: 'line', x: 30, y: UNDER_Y, x2: 100, y2: UNDER_Y, ink: 'ink-3', width: 3 }, { id: 'thumb.ask.knob', kind: 'dot', x: 72, y: UNDER_Y, r: 8, ink: 'accent' });
}

export function thumbOf(state) {
  const t = begin(state);
  plot(t); bell(t); centres(t); sample(t); widths(t); size(t); kind(t); extras(t); asks(t);
  return { size: THUMB_SIZE, objects: t.objects };
}
