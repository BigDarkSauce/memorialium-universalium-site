// The props a derived chart carries, all computed from the mechanism run, and the cross-check between
// the kernel's answer to each prediction and the direction the chart's store moves in the same scenario.
import { predictOutcome } from '../mech/kernel.js';
import { valueState, settingTerm, settingWords } from './logic.js';

const list = (x) => (Array.isArray(x) ? x : []);
const rankOf = (levels, id) => levels.findIndex((l) => l.id === id);

function eventsFor(switches, scenario) {
  const out = [];
  for (const [param, v] of Object.entries(scenario?.sets ?? {})) {
    const sw = switches.find((s) => s.kind === 'param' && s.id === param);
    if (!sw || !sw.values.includes(v)) return null;
    out.push({ sw, value: v, event: sw.values.indexOf(v) === 0 ? `${sw.id}_down` : `${sw.id}_up` });
  }
  if (scenario?.fault) {
    const sw = switches.find((s) => s.kind === 'fault' && s.id === scenario.fault.id);
    if (!sw) return null;
    out.push({ sw, value: true, event: `${sw.id}_on` });
  }
  return out.length ? out : null;
}

function baseCombo(switches) {
  return Object.fromEntries(switches.map((s) => [s.id, s.values[s.initial]]));
}

const rowFor = (table, combo) => table.find((r) => Object.entries(combo).every(([k, v]) => r.combo[k] === v));

function scenarioOf(ctx, p) {
  const moves = eventsFor(ctx.switches, p.scenario);
  if (!moves) return null;
  const base = baseCombo(ctx.switches);
  const after = { ...base, ...Object.fromEntries(moves.map((m) => [m.sw.id, m.value])) };
  return { moves, base, after, from: rowFor(ctx.table, base).level, to: rowFor(ctx.table, after).level };
}

function settleProps(ctx) {
  const { switches, levels, table, store } = ctx;
  return table.flatMap((r) => {
    const target = r.level;
    const name = levels.find((l) => l.id === target).name;
    const tag = switches.map((s) => valueState(s, s.values.indexOf(r.combo[s.id]))).join('-').replace(/_/g, '-');
    const term = settingTerm(switches, r.combo);
    return [
      { id: `settles-${tag}`, kind: 'response', from: `${term} && !in_${target}`, to: `in_${target}`,
        within: levels.length - 1, events: ['wait'], expect: 'holds', source: 'model',
        text: `With ${settingWords(switches, r.combo)}, ${store.label} settle ${name}` },
      { id: `stays-${tag}`, kind: 'avoid', from: `${term} && in_${target}`, to: `${term} && !in_${target}`, via: `!(${term})`,
        expect: 'holds', source: 'model',
        text: `With ${settingWords(switches, r.combo)}, once ${name} ${store.label} stay ${name} until a switch moves` },
    ];
  });
}

function gateProps(ctx, chart) {
  const out = [];
  for (const [id, region] of Object.entries(chart.machine.states)) {
    const running = `${id}_running`;
    if (!region.states?.[running]) continue;
    const guard = region.states[`${id}_idle`].always.guard;
    out.push({ id: `${id}-runs-only-when-it-flows`, kind: 'invariant', expr: `!in_${running} || (${guard})`, expect: 'holds',
      source: region.states[running].meta.from.id === id ? ctx.claimOf(ctx.store.gates[0]) ?? 'model' : 'model',
      text: `${region.meta.label} runs only where the model has it flowing` });
    out.push({ id: `${id}-can-stop`, kind: 'always-can-reach', expr: `!in_${running}`, expect: 'holds', source: 'model',
      text: `${region.meta.label} can always come to rest` });
    // From the lesson's claim that returning protons drive the gate (S4 review M3): it can always be made
    // to run again, so a chart that lost it, or never lets it run, is caught.
    const claim = ctx.claimOf(ctx.store.gates[0]);
    if (claim) out.push({ id: `${id}-can-run`, kind: 'always-can-reach', expr: `in_${running}`, expect: 'holds', source: claim,
      text: `${region.meta.label} can always be brought to run` });
  }
  return out;
}

function pathProps(ctx) {
  const { levels, store, switches } = ctx;
  const out = [];
  const staged = new Set();
  for (const p of list(ctx.mech.predictions)) {
    const s = scenarioOf(ctx, p);
    if (!s) continue;
    const key = s.moves.map((m) => m.event).join('+');
    if (staged.has(key)) continue; // two predictions staging the same scenario give one path
    staged.add(key);
    const waits = Array.from({ length: levels.length - 1 }, () => 'wait');
    out.push({ id: `path-${p.id.replace(/\./g, '-')}`, kind: 'path', start: `${settingTerm(switches, s.base)} && in_${s.from}`,
      events: [...s.moves.map((m) => m.event), ...waits], end: `in_${s.to}`, expect: 'holds', source: p.id,
      text: `${s.moves.map((m) => ctx.events[m.event].label).join(', ')}: ${store.label} end ${levels.find((l) => l.id === s.to).name}` });
  }
  return out;
}

/** @returns {object[]} the props of a derived chart */
export function propsOf(ctx, chart) {
  const { levels, store } = ctx;
  const startLevel = chart.machine.states[store.id].initial;
  const place = list(ctx.mech.compartments).find((c) => c.id === store.place);
  return [
    { id: 'starts', kind: 'initially', expr: `in_${startLevel}`, expect: 'holds', source: place?.claim ?? 'model',
      text: `At the start ${store.label} are ${levels.find((l) => l.id === startLevel).name}` },
    { id: 'starts-switches', kind: 'initially', expr: settingTerm(ctx.switches, baseCombo(ctx.switches)), expect: 'holds', source: 'model',
      text: `At the start: ${settingWords(ctx.switches, baseCombo(ctx.switches))}` },
    ...settleProps(ctx),
    ...levels.map((l) => ({ id: `can-reach-${l.name}`, kind: 'always-can-reach', expr: `in_${l.id}`, expect: 'holds', source: 'model',
      text: `${store.label} can always return to ${l.name}` })),
    ...gateProps(ctx, chart),
    ...pathProps(ctx),
  ];
}

/** For each prediction a switch can stage: the kernel's correct choice and the direction of the chart's store. */
export function crosscheckOf(ctx) {
  const out = [];
  for (const p of list(ctx.mech.predictions)) {
    const s = scenarioOf(ctx, p);
    if (!s) continue;
    const d = rankOf(ctx.levels, s.to) - rankOf(ctx.levels, s.from);
    // the kernel's answer and the chart's direction are comparable only when the prediction watches the store
    // and stages the whole mechanism (a prediction that blocks processes asks about a partial picture)
    out.push({ prediction: p.id, observes: p.observe, blocks: list(p.blocks), kernel: predictOutcome(ctx.mech, p).correct,
      chart: d < 0 ? 'falls' : d > 0 ? 'rises' : 'same', from: s.from, to: s.to,
      comparable: p.observe === ctx.store.id && !list(p.blocks).length });
  }
  return out;
}
