/**
 * Pattern A7, drawing, part 2: the settled picture of one state, as objects of a mu-fig/1 description.
 * Pure. Every number comes from `state` (state.js stateOf) and every word from `state.words`.
 *
 *   sceneOf(state, { compact }) -> { size, objects, trackers, derives, tables, entries, free }
 *       objects   every mark at rest, already where this state puts it (ids never depend on the sheet)
 *       trackers  { n, count, seM, cM }: sample size, means drawn, measured spread and centre of the pile
 *       derives   what follows a tracker while the picture stays the same picture (a run, a drag of n)
 *       entries   { [id]: { from } | { drop } | { lag } } how an object likes to arrive (figure.js reads it)
 *       free      true when n is dragged on this picture (the pile is then drawn from a table per size)
 *
 * Two arrangements (figure-layout.js sheetOf): until a mean is on the sheet the population has it to itself;
 * from then on the population stands over the pile of means. On the compact sheet the population over a pile
 * is a strip of bars. Paint order: axes, guide lines, curves, dots, brackets, labels, formula, the n control.
 */
import { derive } from '../../core/fig/index.js';
import * as dotPlot from '../../figure/dot-plot/model.js';
import * as numberLine from '../../figure/number-line/model.js';
import * as axesCurve from '../../figure/axes-curve/model.js';
import * as formulaType from '../../figure/formula/model.js';
import { sheetOf, latticeOf, fitDots, stackOf, pileOf, barsOf, placeLabels, slipsOf } from './figure-layout.js';
import { SE_RULE } from './figure-formulas.js';

import { INKS, round, oneDecimal, MARKS, spanPath, tracker, add, mul, sub, coverage, spread, ranges } from './figure-spans.js';

export { INKS };
const LANE_FOCUS = new Set(['sample', 'mean', 'sample2', 'interval']);
const FALL_OVER = 6;      // a new mean is still falling while this many more are drawn
const BIG = 5000;
const BIAS_HEAD = 22;     // sheet units kept free above a biased pile for the label of its centre
const LABELLED_MEANS = 3; // more means than this, not yet a pile, are drawn without a number each
const CURVE_STEPS = 120;
const PEAK_MEANS = 24;    // means the peak bin of the rule's bell should hold (pileFitOpts)
const HALO = 2.5;         // the dark ring round the n handle, so its edge is seen on any paper

/** Does this state show the sample's own dots in the lane under the population? */
export const laneShown = (state) => Boolean(state.shows.sample && state.sample) && (!state.shows.pile || state.focus.some((f) => LANE_FOCUS.has(f)));
/** Is n dragged on this picture? */
export const isFree = (state) => Boolean(state.free.n.enabled && state.sweep && state.shows.slider) && !laneShown(state);

/** Everything the parts of one picture share: the sheet, the scale, and the lists they add to. */
function begin(state, compact) {
  const L = sheetOf(compact, state.shows.mean);
  const { axis } = state;
  const ax = { min: axis.min, max: axis.max };
  const frame = L.pop ?? L.strip;
  const unit = frame.w / (ax.max - ax.min);
  const free = isFree(state);
  const byN = (table, extra = {}) => ({ table, by: tracker('n'), lerp: true, ...extra });
  const c = {
    state, L, ax, unit, free, lane: laneShown(state), biased: state.biased,
    word: (key, fallback) => state.words[key] ?? fallback ?? key,
    toX: (v) => round(frame.x + (Math.min(ax.max, Math.max(ax.min, v)) - ax.min) * unit),
    X: (value) => add(frame.x - ax.min * unit, mul(value, unit)),     // the same, for a value that follows a tracker
    byN, V: free ? { seM: byN('seM'), cM: byN('cM'), seR: byN('seR'), gain: byN('gain') } : { seM: tracker('seM'), cM: tracker('cM') },
    axes: [], guides: [], curves: [], dots: [], marks: [], labels: [], top: [], derives: [], tables: {}, entries: {}, follow: [],
    popLattice: state.population.length ? latticeOf(state.population.map((p) => p.x)) : 1,
    sampleId: state.sample?.id ?? null, popFit: null, squeezed: false,
    // The decimal mark is one of the lesson's words (`label.decimal`), so a figure writes numbers as its cards do.
    mark: MARKS.includes(state.words['label.decimal']) ? state.words['label.decimal'] : '.',
  };
  c.fmt = (v) => (c.mark === '.' ? oneDecimal(v) : oneDecimal(v).replace('.', c.mark));
  c.plain = (v) => (Number.isInteger(v) ? String(v) : c.fmt(v));
  c.label = (id, x, y, text, o = {}) => {
    c.labels.push({ id, kind: 'text', x: round(x), y, text, anchor: o.anchor ?? 'start', size: o.size ?? L.text, weight: o.weight ?? 600, ink: o.ink ?? 'ink-2', nudge: o.nudge ?? 1 });
    if (o.say) c.derives.push(derive(id, 'say', { ...o.say, mark: c.mark }));
    if (o.follow) c.follow.push({ id, x: o.followFrom ?? round(x), value: o.follow });
  };
  /** A bracket with its words: under it in the middle (wide), or after its right end on the same line (compact). */
  c.bracketLabel = (id, mid, right, y, text, o) => (L.bracketLabelDy
    ? c.label(id, c.toX(mid.at), y + L.bracketLabelDy, text, { ...o, anchor: 'middle', follow: mid.follow })
    : c.label(id, c.toX(right.at) + 8, y + 4, text, { ...o, follow: right.follow, followFrom: c.toX(right.at) }));
  return c;
}

function population(c) {
  const { state, L, ax } = c;
  const unitWord = state.words[`unit.${state.axis.unit}`] ?? state.axis.unit;
  const name = `${state.axis.label}${unitWord ? `, ${unitWord}` : ''}`;
  if (L.strip) {
    // On the compact sheet the n control, or a sample with its interval, stands where the strip would.
    if (c.free || (c.lane && state.interval)) return;
    const base = L.strip.y + L.strip.h;
    c.axes.push({ id: 'strip', kind: 'group', x: 0, y: 0 }, { id: 'strip.axis', kind: 'line', in: 'strip', x: L.strip.x - 8, y: base, x2: L.strip.x + L.strip.w + 8, y2: base, ink: 'ink', width: 1.5 });
    const step = fitDots([], ax, L.strip, { rMax: 5, rMin: 5, lattice: c.popLattice }).step;
    for (const b of barsOf(state.population.map((p) => p.x), ax, L.strip, step)) c.marks.push({ id: `pop.bar.${b.bin}`, kind: 'path', d: b.d, ink: INKS.population, fill: `${INKS.population}-wash`, width: 1.5 });
    c.label('pop.lab', L.title.x, L.title.y, `${name} · ${c.word('label.bars')}`, { ink: 'd-ink' });
    return;
  }
  const sampled = new Set(c.lane ? state.sample.members : []);
  const pop = pileOf(state.population.map((p) => ({ id: p.id, value: p.x })), ax, L.pop, { ...L.popDots, lattice: c.popLattice });
  c.popFit = pop.fit;
  // The axis is drawn where it stands over a pile, and its group is moved to where this arrangement wants it:
  // its members are then the same in both, and the move between them is the group's.
  const home = { ...L.pop, y: L.popBase - L.pop.h };
  const axis = dotPlot.objectsOf({ ...ax, step: 1, tick: L.tick, r: 1, values: [] }, home, { id: 'pop' });
  c.axes.push({ ...axis[0], y: round(L.pop.y + L.pop.h - L.popBase) }, ...axis.slice(1));
  for (const p of state.population) {
    const at = pop.places[p.id];
    c.dots.push({ id: p.id, kind: 'dot', x: at.x, y: at.y, r: pop.fit.r, ink: sampled.has(p.id) ? INKS.sample : INKS.population, stands: [p.id] });
    c.entries[p.id] = { lag: true, dy: -18 };
  }
  c.label('pop.lab', L.title.x, L.title.y, `${name}${state.generated ? ` · ${c.word('label.generated')}` : ''}`, { ink: 'd-ink' });
}

function pileAxis(c) {
  const { state, L, ax } = c;
  const { shows } = state;
  c.axes.push(...dotPlot.objectsOf({ ...ax, step: 1, tick: L.tick, r: 1, values: [] }, L.pile, { id: 'pile' }));
  // The size of the samples behind the pile is always on the sheet: in the lane, on the control, or here.
  const sized = !c.free && (L.compact || (shows.pile && !c.lane));
  if (sized) c.label('size.lab', L.pile.x + L.pile.w + (L.compact ? 0 : 8), L.pileLabelY, `${c.word('obs.n')} ${state.n}`, { anchor: 'end', ink: 'a-ink' });
}

function truth(c) {
  const { state, L } = c;
  const x = c.toX(state.truth.mu);
  // Two pieces, over the population and over the pile: between them the line would run through the labels.
  const piece = { kind: 'line', x, x2: x, ink: INKS.population, width: 1.6, dash: '6 5' };
  const upper = L.strip ?? L.pop;
  const bare = L.strip && c.lane && state.interval;       // no strip: the line runs through the sample's row instead
  if (bare) c.guides.push({ ...piece, id: 'mu', y: L.intervalY - 8, y2: L.lane.y + L.lane.h });
  // Over the strip the line starts at the strip's top edge, clear of the title written just above it.
  else if (!(L.strip && c.free)) c.guides.push({ ...piece, id: 'mu', y: L.strip ? L.strip.y + 1 : L.muLabelY + 5, y2: upper.y + upper.h });
  c.guides.push({ ...piece, id: 'mu.low', y: L.pile.y + 6, y2: L.pile.y + L.pile.h });
  const text = `${c.word('obs.mu')} ${c.fmt(state.truth.mu)}`;
  if (L.muLabelY !== null) c.label('mu.lab', x + 6, L.muLabelY, text, { ink: 'd-ink', nudge: -1 });
  else if (!c.lane && !c.free && !c.sigmaShown) c.label('mu.lab', x + 6, L.rowY, text, { ink: 'd-ink' });
}

function sigma(c) {
  const { state, L } = c;
  const { mu, sigma: sd } = state.truth;
  c.marks.push({ id: 'sig', kind: 'path', d: spanPath(c.toX(mu - sd), c.toX(mu + sd), L.sigmaY, L.compact ? 4 : 6), ink: INKS.population, width: 2.2 });
  const text = `${L.compact ? c.word('label.sigma_short', c.word('obs.sigma')) : c.word('obs.sigma')} ${c.fmt(sd)}`;
  c.bracketLabel('sig.lab', { at: mu }, { at: mu + sd }, L.sigmaY, text, { ink: 'd-ink' });
}

/**
 * The step that says a pick is put back (an assumption about the picking): the sample's first pick is drawn
 * going back up to its member in the population, which is ringed, and the ring is named. Nothing else moves.
 */
function putBack(c, from, member) {
  const home = c.dots.find((d) => d.id === member);
  if (!home || !from) return;
  const top = home.y + home.r + 3; const foot = from.y - home.r - 3;
  const r = home.r + 3;
  // A ring as a closed path of short sides: the engine draws no arcs, and a path is stroked, not filled.
  const ring = Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * 2 * Math.PI; return `${k === 0 ? 'M' : 'L'}${round(home.x + r * Math.cos(a))} ${round(home.y + r * Math.sin(a))}`; }).join('');
  c.marks.push(
    { id: 'back.path', kind: 'path', d: `M${round(from.x)} ${round(foot)}L${round(home.x)} ${round(top)}M${round(home.x - 6)} ${round(top + 9)}L${round(home.x)} ${round(top)}L${round(home.x + 6)} ${round(top + 9)}`, ink: INKS.sample, width: 2 },
    { id: 'back.ring', kind: 'path', d: `${ring}Z`, ink: INKS.sample, width: 2 },
  );
  // Named beside the way back, below the population, where no dot stands.
  // On the compact sheet the population fills the space above the lane, so the words go in the row over the
  // sample's dots, on the side of the way back that leans away from the population dot it returns to.
  // There the row is too short for two labels, so it holds this one (the card says the sample size), on the
  // side of the way back with more room.
  const rightSide = c.L.size.w - from.x > from.x;
  if (c.L.compact) c.rowTaken = true;
  if (c.L.compact) c.label('back.lab', from.x + (rightSide ? 8 : -8), c.L.lane.y + c.L.lane.h + c.L.laneLabelDy, c.word('label.putback', 'put back'), { ink: 'a-ink', anchor: rightSide ? 'start' : 'end' });
  else c.label('back.lab', from.x + 10, from.y - 3 * home.r - 12, c.word('label.putback', 'put back'), { ink: 'a-ink', nudge: -1 });
}

function lane(c) {
  const { state, L, ax } = c;
  const box = L.lane;
  const j = c.sampleId.slice(c.sampleId.indexOf('.') + 1); const base = box.y + box.h;
  const drawn = state.means.some((m) => m.id === c.sampleId);
  c.guides.push({ id: 'lane.line', kind: 'line', x: box.x - 8, y: base, x2: box.x + box.w + 8, y2: base, ink: 'ink-4', width: 1.2 });
  const items = state.sample.values.map((value, k) => ({ id: `lane.${j}.${k}`, value }));
  // The lane keeps the population's bins and dot size where the population is dots, so a member falls nearly
  // straight down; only the rise of a column gives way when several members of the sample share a bin.
  const own = c.popFit ? { ...c.popFit, across: 1 } : fitDots(items.map((it) => it.value), ax, box, { rMax: 3.5, rMin: 2.5, lattice: c.popLattice });
  const rows = new Map(); let tallest = 1;
  for (const it of items) { const bin = Math.round((it.value - ax.min) / own.step); const h = (rows.get(bin) ?? 0) + 1; rows.set(bin, h); if (h > tallest) tallest = h; }
  const r = Math.min(own.r, (box.h - 1) / 2);
  const fit = { ...own, r, pitch: tallest > 1 ? Math.min(own.pitch, Math.floor(((box.h - 2 * r - 1) / (tallest - 1)) * 100) / 100) : own.pitch };
  const places = stackOf(items, ax, box, fit);
  items.forEach((it, k) => {
    c.dots.push({ id: it.id, kind: 'dot', x: places[it.id].x, y: places[it.id].y, r: fit.r, ink: INKS.sample, stands: [state.sample.members[k]], ...(drawn ? { opacity: 0.55 } : {}) });
    c.entries[it.id] = { from: state.sample.members[k], lag: true };
  });
  if (state.nodeType === 'assumption' && !drawn && state.means.length === 0) putBack(c, places[items[0].id], state.sample.members[0]);
  if (!(L.compact && L.both) && !c.rowTaken) c.label('lane.lab', box.x + box.w + 8, base + L.laneLabelDy, `${c.word('obs.n')} ${state.n}`, { anchor: 'end', ink: 'a-ink' });
  if (state.interval && L.intervalY !== undefined) {
    c.marks.push({ id: 'ci', kind: 'path', d: spanPath(c.toX(state.interval.lo), c.toX(state.interval.hi), L.intervalY, L.compact ? 4 : 5), ink: INKS.sample, width: 2.4 });
    c.label('ci.lab', c.toX(state.interval.hi) + 10, L.intervalLabelY ?? L.intervalY + 4, `${L.compact ? c.word('label.interval_short', c.word('layer.interval')) : c.word('layer.interval')} ${c.fmt(state.interval.lo)} – ${c.fmt(state.interval.hi)}`, { ink: 'a-ink', nudge: -1 });
  }
}

/**
 * How a pile of means of samples of size `n` is binned on sheet `L`. A bin is at least wide enough for the peak
 * of the rule's bell to hold PEAK_MEANS of the node's means: the luck of one bin is then about a fifth of the
 * peak (1/√24), and a complete pile reads as the bell it is compared with. Narrower bins made single columns
 * stand half as high again as the bell at n = 5, which read as a fault of the drawing (S2 fix round 2).
 * @param {object} state stateOf @param {object} L sheetOf(compact, true) @param {number} n @param {number} [popLattice]
 */
export function pileFitOpts(state, L, n, popLattice = latticeOf(state.population.map((p) => p.x))) {
  const total = state.means.length + state.coming.length;
  const se = state.stats.seRule * Math.sqrt(state.n / n);
  // A handful of means is not a pile and has no peak to speak of: each then keeps the narrowest bin its dot fits.
  const minStep = total >= 2 * PEAK_MEANS && se > 0 ? (PEAK_MEANS * se * Math.sqrt(2 * Math.PI)) / total : 0;
  return { ...L.pileDots, lattice: popLattice / n, minStep };
}

function pile(c) {
  const { state, L, ax } = c;
  const drawn = state.means.map((m) => ({ id: m.id, value: m.x }));
  // The mean of the sample being looked at arrives from its own dots, not as one of a run.
  const coming = state.coming.filter((m) => !(c.lane && m.id === c.sampleId)).map((m) => ({ id: m.id, value: m.x }));
  const items = [...drawn, ...coming]; const total = items.length;
  const fitOpts = (n) => pileFitOpts(state, L, n, c.popLattice);
  // The pile stays under a band at the top of its box, where the label of a biased pile's centre goes.
  const head = state.shows.bias ? Math.max(L.head, BIAS_HEAD) : L.head;
  const room = { ...L.pile, y: L.pile.y + head, h: L.pile.h - head };
  const gainOf = (fit) => round((total * fit.step * fit.pitch) / fit.across);
  const tight = (fit) => fit.pitch < 2 * fit.r + 1 - 1e-9;
  if (total > 0) {
    const at = pileOf(items, ax, room, fitOpts(state.n));
    c.squeezed = tight(at.fit);
    if (c.free) {
      Object.assign(c.tables, { px: {}, py: {}, pr: {}, seM: {}, cM: {}, seR: {}, gain: {} });
      for (let n = state.sweep.min; n <= state.sweep.max; n += 1) {
        const row = state.sweep.rows[n];
        const p = pileOf(items.map((it, i) => ({ id: it.id, value: row.means[i] })), ax, room, fitOpts(n));
        if (tight(p.fit)) c.squeezed = true;
        c.tables.px[n] = items.map((it) => p.places[it.id].x); c.tables.py[n] = items.map((it) => p.places[it.id].y); c.tables.pr[n] = p.fit.r;
        c.tables.seM[n] = row.seMeasured; c.tables.cM[n] = row.meanOfMeans; c.tables.seR[n] = row.seRule; c.tables.gain[n] = gainOf(p.fit);
      }
    }
    items.forEach((it, i) => {
      const looked = c.lane && it.id === c.sampleId;
      c.dots.push({ id: it.id, kind: 'dot', x: at.places[it.id].x, y: at.places[it.id].y, r: at.fit.r, ink: c.biased ? INKS.bias : looked ? INKS.sample : INKS.means, stands: [it.id] });
      c.entries[it.id] = looked ? { drop: true } : { lag: true, dy: -L.fall };
      if (c.free) c.derives.push(derive(it.id, 'put', { props: { x: c.byN('px', { index: i }), y: c.byN('py', { index: i }), r: c.byN('pr') } }));
      else if (i >= drawn.length) {
        const j = i + 1; const over = Math.min(FALL_OVER, total - j);
        c.derives.push(derive(it.id, 'showWhen', { value: tracker('count'), equals: j + BIG, tolerance: BIG }));
        if (over > 0) c.derives.push(derive(it.id, 'put', { add: { y: { op: 'min', args: [0, mul(sub(tracker('count'), j + over), L.fall / FALL_OVER)] } } }));
      }
    });
    if (!c.free) c.V.gain = gainOf(at.fit);
    if (!state.shows.pile && total <= LABELLED_MEANS) {
      for (const m of state.means) {
        const p = at.places[m.id]; const looked = m.id === c.sampleId;
        c.label(`mean.lab.${m.id}`, p.x, p.y - at.fit.r - 8, looked ? `${c.word('obs.sample_mean')} ${c.fmt(m.x)}` : c.fmt(m.x), { anchor: 'middle', ink: looked ? 'a-ink' : 'b-ink', nudge: -1 });
      }
    }
  }
  // Rows of dots that overlap read as a bar: the label then says so.
  const name = c.squeezed ? c.word('label.pile_squeezed', c.word('layer.pile')) : c.word('layer.pile');
  const counted = L.compact ? (c.squeezed ? name : `${name} · {c}`) : `${name} · ${c.word('obs.count')} {c}`;
  // A label that counts follows the count; one that does not is another label, so the two change places, not words.
  if (state.shows.pile && counted.includes('{c}')) c.label('pile.cnt', L.pile.x, L.pileLabelY, counted.replace('{c}', String(state.count)),
    { ink: 'b-ink', say: { template: counted, values: { c: { value: tracker('count'), digits: 0 } } } });
  else if (state.shows.pile) c.label('pile.note', L.pile.x, L.pileLabelY, counted, { ink: 'b-ink' });
  else c.label('pile.lab', L.pile.x, L.pileLabelY, name, { ink: 'b-ink' });
}

// coverage, spread and ranges: figure-spans.js.

function rule(c) {
  const { state, L, ax, V, free, tables } = c;
  const { stats } = state; const mu = state.truth.mu;
  const seR = free ? V.seR : stats.seRule;
  if (state.shows.band && !free) {
    const b = stats.noiseBand; const wash = { kind: 'line', y: L.ruleY, y2: L.ruleY, ink: 'b-wash', width: 10 };
    c.marks.push({ ...wash, id: 'band.hi', x: c.toX(mu + b.lo), x2: c.toX(mu + b.hi) }, { ...wash, id: 'band.lo', x: c.toX(mu - b.hi), x2: c.toX(mu - b.lo) });
    if (L.bandLabelY !== null) c.label('band.lab', c.toX(mu), L.bandLabelY, `${c.word('layer.band')}: ${c.fmt(b.lo)} – ${c.fmt(b.hi)}`, { anchor: 'middle', ink: 'b-ink', weight: 400 });
  }
  c.marks.push({ id: 'rule', kind: 'path', d: spanPath(c.toX(mu - stats.seRule), c.toX(mu + stats.seRule), L.ruleY, L.compact ? 4 : 6), ink: 'ink-2', width: 2.2 });
  if (free) c.derives.push(derive('rule', 'span', { from: c.X(sub(mu, seR)), to: c.X(add(mu, seR)), y: L.ruleY, ...(L.compact ? { cap: 4 } : {}) }));
  const words = L.compact ? c.word('label.se_rule_short', c.word('obs.se_rule')) : c.word('obs.se_rule');
  // Where the sheet has no row for the band's own words (compact), they follow the rule's on its line.
  const banded = state.shows.band && !free && L.bandLabelY === null && state.focus.includes('band');
  const tail = banded ? ` · ${c.word('label.band_short', c.word('layer.band'))} ${c.fmt(stats.noiseBand.lo)} – ${c.fmt(stats.noiseBand.hi)}` : '';
  c.bracketLabel('rule.lab', { at: mu }, { at: mu + stats.seRule, follow: free ? add(mu, seR) : null }, L.ruleY, `${words} ${c.fmt(stats.seRule)}${tail}`,
    { ink: 'ink-2', say: free ? { template: `${words} {v}`, values: { v: { value: seR, digits: 1 } } } : null });
  // The bell the rule expects: as many rows per bin as the pile has means, under a normal curve of that spread.
  const smallest = state.free.n.marks[0];
  const ghosted = state.n > smallest || free;
  if (ghosted) {
    const ghost = { ...ax, bell: { mean: mu, sd: state.truth.sigma / Math.sqrt(smallest), gain: V.gain } };
    const still = { ...ghost, bell: { ...ghost.bell, gain: free ? tables.gain[state.n] : V.gain } };
    c.curves.push(...axesCurve.objectsOf(still, L.pile, { id: 'ghost', axes: false, ink: 'ink-4', width: 1.5, dash: '5 4', steps: CURVE_STEPS }));
    if (free) c.derives.push(...axesCurve.derivesOf(ghost, L.pile, { id: 'ghost', steps: CURVE_STEPS }));
  }
  const bell = { ...ax, bell: { mean: mu, sd: stats.seRule, gain: free ? tables.gain[state.n] : V.gain } };
  c.curves.push(...axesCurve.objectsOf(bell, L.pile, { id: 'curve', axes: false, ink: INKS.means, width: 2, steps: CURVE_STEPS }));
  if (free) c.derives.push(...axesCurve.derivesOf({ ...ax, bell: { mean: mu, sd: seR, gain: V.gain } }, L.pile, { id: 'curve', steps: CURVE_STEPS }));
  if (!state.formula) return;
  const terms = Object.fromEntries(state.formula.terms.map((t) => [t.id, t]));
  c.top.push(...formulaType.objectsOf({ compiled: SE_RULE, inks: { se: INKS.means, sigma: INKS.population, n: INKS.sample } }, L.formula));
  const has = (id) => c.labels.some((l) => l.id === id);
  Object.assign(c.entries, { 'se-rule.se': { from: 'se.lab' }, 'se-rule.sigma': { from: 'sig.lab' }, 'se-rule.n': { from: has('lane.lab') ? 'lane.lab' : free ? 'n.marker' : 'size.lab' }, 'se-rule._rest': { late: true } });
  const whole = { op: 'round', args: [tracker('n')] };
  c.label('worked', L.formula.x, L.workedY, `${c.fmt(terms.sigma.value)} ÷ √${terms.n.value} = ${c.fmt(terms.se.value)}`, { ink: 'ink-2', weight: 400,
    say: free ? { template: `${c.fmt(terms.sigma.value)} ÷ √{n} = {r}`, values: { n: { value: whole, digits: 0 }, r: { value: seR, digits: 1 } } } : null });
  // The curve is the rule's picture of the pile, not a measurement: the sheet says so beside the rule.
  c.label('curve.lab', L.formula.x, L.legendY, L.compact ? c.word('label.bell_short', c.word('label.bell')) : c.word('label.bell'), { ink: 'b-ink', weight: 400 });
  if (ghosted && !L.compact) c.label('ghost.lab', L.formula.x, L.legendY + L.legendStep, `${c.word('label.bell_first')} ${smallest}`, { ink: 'ink-3', weight: 400 });
  Object.assign(c.entries, { worked: { late: true }, 'curve.lab': { late: true }, 'ghost.lab': { late: true } });
}

function bias(c) {
  const { state, L, V } = c;
  const x = c.toX(state.stats.meanOfMeans);
  c.guides.push({ id: 'bias.line', kind: 'line', x, y: L.pile.y + BIAS_HEAD, x2: x, y2: L.pile.y + L.pile.h, ink: INKS.bias, width: 2 });
  c.derives.push(derive('bias.line', 'put', { props: { x: c.X(V.cM), x2: c.X(V.cM) } }));
  // The words stand beside their line on the side away from the true mean, whose guide stands near it: centred
  // on the line, they were run through by that guide (X13).
  const away = state.truth && state.stats.meanOfMeans < state.truth.mu ? -1 : 1;
  c.label('bias.lab', x + away * 6, L.pile.y + 14, `${c.word('obs.mean_of_means')} ${c.fmt(state.stats.meanOfMeans)}`,
    { anchor: away < 0 ? 'end' : 'start', ink: 'c-ink', follow: V.cM, followFrom: x, say: { template: `${c.word('obs.mean_of_means')} {v}`, values: { v: { value: V.cM, digits: 1 } } } });
}

/** The n control: drawn only where the learner may drag it. Its handle is at least 24 units across, inside a dark ring. */
function control(c) {
  const { state, L } = c;
  const f = state.free.n; const data = { min: f.min, max: f.max, ticks: f.marks, value: state.n, r: L.handle };
  const template = `${c.word('obs.n')} {v}`; const said = `${c.word('obs.n')} ${state.n}`;
  // Where the handle is a finger's width (the compact sheet), its words stand beside the line, not over it.
  const beside = L.controlLabel ?? null;
  const o = { id: 'n', ink: INKS.sample, size: L.small, label: beside ? '' : said, free: { tracker: 'n', step: f.step, label: c.word('obs.n') } };
  const line = numberLine.objectsOf(data, L.control, o);
  const marker = line.at(-1);
  const own = beside ? [{ id: 'n.label', kind: 'text', x: beside.x, y: beside.y, text: said, anchor: 'start', size: L.small, weight: 700, ink: 'a-ink' }] : [];
  c.top.push(...line.slice(0, -1), ...own, { id: 'n.halo', kind: 'dot', x: marker.x, y: marker.y, r: L.handle + HALO, ink: 'ink' }, marker);
  const follows = numberLine.derivesOf(data, L.control, { id: 'n', tracker: 'n', template: beside ? '' : template });
  if (beside) follows.push(derive('n.label', 'say', { template, values: { v: { value: { op: 'round', args: [tracker('n'), 0] }, digits: 0 } } }));
  c.derives.push(...follows, derive('n.halo', 'put', follows[0].inputs));
}

export function sceneOf(state, { compact = false } = {}) {
  const c = begin(state, compact);
  const { shows, readouts } = state; const L = c.L;
  if (shows.population) {
    population(c);
    if (L.both) pileAxis(c);
    const spoken = shows.rule || readouts.some((r) => r.id === 'sigma');
    // On the compact sheet one row holds the population's spread, or the sample's dots, or the control's ticks.
    const room = L.compact ? !c.lane && !c.free : !state.range;
    c.sigmaShown = L.both && !c.biased && spoken && room;
    if (L.both && (shows.pile || c.biased)) truth(c);
    if (c.sigmaShown) sigma(c);
    if (c.lane) lane(c);
  }
  // Where the node looks at every sample's interval, they stand where the pile was, and nothing is drawn over them.
  const covered = Boolean(state.coverage) && L.both;
  if (covered) coverage(c); else if (shows.mean) pile(c);
  if (shows.spread && shows.pile && state.count >= 2 && !covered) spread(c);
  if (state.range && shows.pile && L.both && !covered) ranges(c);
  if (shows.rule && shows.pile && !c.biased && !covered) rule(c);
  if (state.bias && shows.pile) bias(c);
  if (c.free && shows.population) control(c);

  const placed = placeLabels(c.labels, [...c.axes, ...c.top].filter((o) => o.kind === 'text'), L);
  for (const f of c.follow) { const p = placed.find((l) => l.id === f.id); c.derives.push(derive(f.id, 'put', { props: { x: add(c.X(f.value), round(p.x - f.x)) } })); }
  return {
    size: L.size, free: c.free, entries: c.entries, tables: c.tables, derives: c.derives,
    // The phone's labels stand on slips; a label a tracker moves or rewrites (it follows a bracket, or says a count)
    // keeps none, since its slip would not change with it.
    objects: [...c.axes, ...c.guides, ...c.curves, ...c.dots, ...c.marks, ...(L.compact ? slipsOf(placed.filter((l) => !c.derives.some((d) => d.id === l.id))) : []), ...placed, ...c.top],
    trackers: { n: state.n, count: state.count, seM: state.stats.seMeasured, cM: state.stats.meanOfMeans },
  };
}
