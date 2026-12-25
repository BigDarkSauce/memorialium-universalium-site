// Derive a mu-chart/2 statechart from a lesson's mechanism (mu-mech/1), with no model involved.
// Regions: one per switch (an intervention with a range, a fault a prediction declares); one for the
// store the predictions watch, whose levels and moves are computed by running the mechanism under every
// setting of the switches; one per enzyme that drains the store, running at the levels where it flows.
// Every element carries the lesson id it stands for and the claim that licenses it.
import { switchesOf, storeOf, combosOf, steadyOf, startValue, levelsOf, levelFor, RUN } from './derive-run.js';
import { valueState, termsFor } from './logic.js';
import { propsOf, crosscheckOf } from './derive-props.js';

const list = (x) => (Array.isArray(x) ? x : []);
const uniq = (xs) => [...new Set(xs.filter(Boolean))];

function none(reason) {
  return { chart: null, capstone: 'derivation-tree', reason };
}

function refusal(lesson) {
  if (lesson?.model?.format === 'mu-sample/1') {
    return none('the sampling model has no states that persist until an event: every draw is independent and nothing is remembered between draws');
  }
  return none('the lesson carries no mechanism whose states persist until an event');
}

function switchClaim(mech, know, sw) {
  if (sw.kind === 'fault') return sw.fault.claim ?? (know.has(`c.${sw.id}`) ? `c.${sw.id}` : null);
  const word = new RegExp(`\\b${sw.id}\\b`);
  return list(mech.processes).find((p) => word.test(p.rate?.expr ?? ''))?.claim ?? null;
}

function switchRegion(ctx, sw) {
  const { F } = ctx;
  const [up, down] = sw.kind === 'fault' ? [`${sw.id}_on`, `${sw.id}_off`] : [`${sw.id}_up`, `${sw.id}_down`];
  const words = sw.kind === 'fault' ? ['absent', 'present'] : sw.values.map((v) => `at ${v}`);
  const claim = switchClaim(ctx.mech, ctx.know, sw);
  const move = (target) => ({ target, meta: { from: F(sw.source), claim } });
  const s0 = valueState(sw, 0);
  const s1 = valueState(sw, 1);
  ctx.events[up] = { label: sw.kind === 'fault' ? `the ${sw.label} opens` : `${sw.label} raised to ${sw.values[1]}`, from: F(sw.source) };
  ctx.events[down] = { label: sw.kind === 'fault' ? `the ${sw.label} closes` : `${sw.label} lowered to ${sw.values[0]}`, from: F(sw.source) };
  return {
    initial: valueState(sw, sw.initial), meta: { label: sw.label, from: F(sw.source), claim },
    states: {
      [s0]: { on: { [up]: move(s1) }, meta: { label: `${sw.label} ${words[0]}`, from: F(sw.id), class: 'reversible' } },
      [s1]: { on: { [down]: move(s0) }, meta: { label: `${sw.label} ${words[1]}`, from: F(sw.id), class: 'reversible' } },
    },
  };
}

function storeRegion(ctx) {
  const { F, store, levels, table, combos, switches, claimOf } = ctx;
  const rank = (id) => levels.findIndex((l) => l.id === id);
  const states = {};
  levels.forEach((l, i) => {
    const on = [];
    const up = termsFor(switches, table.filter((r) => rank(r.level) > i).map((r) => r.combo), combos);
    const down = termsFor(switches, table.filter((r) => rank(r.level) < i).map((r) => r.combo), combos);
    const fills = uniq(store.fills.map(claimOf));
    const drains = uniq([...store.drains.map(claimOf), ...ctx.faultClaims]);
    if (up !== false) on.push({ target: levels[i + 1].id, ...(up ? { guard: up } : {}), meta: { from: F(store.fills[0]), claim: fills[0], claims: fills } });
    if (down !== false) on.push({ target: levels[i - 1].id, ...(down ? { guard: down } : {}), meta: { from: F(store.drains[0]), claim: drains[0], claims: drains } });
    states[l.id] = { ...(on.length ? { on: { wait: on.length === 1 ? on[0] : on } } : {}),
      meta: { label: `${store.label}: ${l.name}`, from: F(store.id), class: 'stable', range: [l.lo, l.hi] } };
  });
  return { initial: levelFor(levels, ctx.start).id, meta: { label: store.label, from: F(store.id) }, states };
}

function runGuard(ctx, gate) {
  const { levels, table, switches } = ctx;
  const peak = Math.max(0, ...table.map((r) => r.flux[gate] ?? 0));
  const flows = (r) => (r.flux[gate] ?? 0) > RUN.flowShare * peak;
  // an enzyme with no state of its own (flowing everywhere, or nowhere) gets no region
  if (table.every(flows) || !table.some(flows)) return null;
  const parts = [];
  for (const l of levels) {
    const here = table.filter((r) => r.level === l.id);
    const on = here.filter(flows);
    if (!on.length) continue;
    if (on.length === here.length) parts.push(`in_${l.id}`);
    else parts.push(`(in_${l.id} && (${termsFor(switches, on.map((r) => r.combo), ctx.combos)}))`);
  }
  return parts.join(' || ');
}

function gateRegion(ctx, gate) {
  const { F, mech, claimOf } = ctx;
  const proc = list(mech.processes).find((p) => p.id === gate);
  const entity = list(mech.entities).find((e) => e.id === proc.at);
  const guard = runGuard(ctx, gate);
  if (guard === null) return null;
  const move = (target, g) => ({ target, guard: g, meta: { from: F(gate), claim: claimOf(gate) } });
  const [idle, running] = [`${entity.id}_idle`, `${entity.id}_running`];
  return [entity.id, {
    initial: idle, meta: { label: entity.name, from: F(entity.id) },
    states: {
      [idle]: { always: move(running, guard), meta: { label: `${entity.name} idle`, from: F(entity.id), class: 'stable' } },
      [running]: { always: move(idle, `!(${guard})`), meta: { label: `${entity.name} running`, from: F(entity.id), class: 'stable' } },
    },
  }];
}

function computeTable(mech, switches, store, seed) {
  const combos = combosOf(switches);
  const rows = combos.map((combo) => ({ combo, ...steadyOf(mech, switches, combo, store, seed) }));
  return { combos, rows };
}

/**
 * @param {object} lesson a mu-lesson/2 lesson
 * @param {{ levelGap?: number }} [opts] levelGap: share of the store's range under which two steady values share a level
 * @returns {{ chart: object|null, reason?: string, capstone?: string, table?: object[], levels?: object[], crosscheck?: object[] }}
 */
export function deriveChart(lesson, opts = {}) {
  const gap = opts.levelGap ?? RUN.levelGap;
  const mech = lesson?.mech;
  if (!mech || mech.format !== 'mu-mech/1') return refusal(lesson);
  const switches = switchesOf(mech);
  const store = storeOf(mech);
  if (!switches.length || !store) return none('the mechanism has no switch or no watched store whose state persists until an event');
  // `seed` is for robustness checks only (tests/chart-derive.test.mjs); the shipped chart uses RUN.seed.
  const seed = opts.seed ?? RUN.seed;
  const { combos, rows } = computeTable(mech, switches, store, seed);
  if (rows.some((r) => !r.settled)) return none('the mechanism did not settle under every setting of its switches');
  const levels = levelsOf(rows.map((r) => r.value), store.id, gap);
  if (levels.length < 2) return none('no switch changes the store: there is one state only');
  const table = rows.map((r) => ({ ...r, level: levelFor(levels, r.value).id }));
  const know = new Set(list(lesson.know?.nodes).map((n) => n.id));
  const claimOf = (pid) => list(mech.processes).find((p) => p.id === pid)?.claim ?? null;
  const F = (id) => ({ lesson: lesson.id, id });
  const ctx = { mech, know, F, store, levels, table, combos, switches, claimOf, events: {}, start: startValue(mech, store, seed),
    faultClaims: switches.filter((s) => s.kind === 'fault').map((s) => switchClaim(mech, know, s)) };
  const regions = Object.fromEntries(switches.map((s) => [s.id, switchRegion(ctx, s)]));
  regions[store.id] = storeRegion(ctx);
  for (const g of store.gates) {
    const r = gateRegion(ctx, g);
    if (r) regions[r[0]] = r[1];
  }
  ctx.events.wait = { label: 'time passes: the store moves one level toward where it settles', from: F(mech.id) };
  const chart = {
    format: 'mu-chart/2', id: mech.id, title: `${mech.title}, as states`, lesson: lesson.id,
    boundary: boundaryOf(mech, store), context: {}, events: ctx.events,
    machine: { id: mech.id, type: 'parallel', meta: { label: mech.title, from: F(mech.id) }, states: regions },
    props: [],
    derivation: { mechanism: mech.id, store: store.id, fills: store.fills, drains: store.drains, gates: store.gates,
      switches: switches.map((s) => s.id), levels, run: { ...RUN, levelGap: gap } },
  };
  chart.props = propsOf(ctx, chart);
  return { chart, table, levels, crosscheck: crosscheckOf(ctx) };
}

function boundaryOf(mech, store) {
  const used = new Set([...store.fills, ...store.drains]);
  return {
    inside: uniq([store.label, ...list(mech.entities).filter((e) => list(mech.processes).some((p) => used.has(p.id) && p.at === e.id)).map((e) => e.name)]),
    outside: [...list(mech.processes).filter((p) => !used.has(p.id)).map((p) => p.name), 'time in seconds: abstracted as "time passes"'],
  };
}
