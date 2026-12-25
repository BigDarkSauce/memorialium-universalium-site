// Kernel `agents`: many simple agents on a ring, each holding one of two views. Again and again a
// seeded draw picks one agent, who takes the view of the majority among its nearest neighbours
// (or, with probability `noise`, the opposite). Local copying is the whole rule; blocs, stalemates
// and landslides are what comes out of it.
//
// rule.params: "n" (agents), "share" (0..1: who starts with view 1), "rate" (looks per agent per
//   second), "reach" (neighbours on each side that an agent looks at), "noise" (0..1), "stubborn"
//   (0..1: share of agents who never change), "blocks" (1 = the starting views are laid in two
//   blocs, 0 = shuffled).
// out: "yes", "no" (how many hold view 1 and view 0), "share" (yes / n), "flips", "walls" (borders
//   between blocs), "settled" (1 when no agent would change), "kind" (the view of every agent).
// events: flip (an agent changed, after a quiet spell), majority (who: "yes" | "no": the larger
//   camp changed), stable (no agent disagrees with its neighbourhood any more).

import { begin, checkParams, ev, pv, rand, seedOf, verdict } from './kernel.js';

const QUIET = 0.25;
const G = (p, name) => pv(p, name, agents.params[name]);

/** The view the neighbourhood of agent i holds: 1, 0, or -1 for a tie. */
function local(kind, i, reach) {
  const n = kind.length;
  let yes = 0;
  for (let d = 1; d <= reach; d += 1) yes += kind[(i + d) % n] + kind[(i - d + n * reach) % n];
  return yes * 2 > reach * 2 ? 1 : yes * 2 < reach * 2 ? 0 : -1;
}

function census(s) {
  const n = s.kind.length;
  const reach = Math.min(Math.max(1, Math.round(G(s.p, 'reach'))), Math.max(1, Math.floor((n - 1) / 2)));
  let yes = 0;
  let walls = 0;
  let restless = 0;
  for (let i = 0; i < n; i += 1) {
    yes += s.kind[i];
    if (s.kind[i] !== s.kind[(i + 1) % n]) walls += 1;
    const want = local(s.kind, i, reach);
    if (want >= 0 && want !== s.kind[i] && !s.fixed[i]) restless += 1;
  }
  return { yes, walls, restless, reach };
}

export const agents = {
  name: 'agents',
  slots: { crowd: 'one', sides: 'many?' },
  accepts: { crowd: ['agent', 'store', 'subject'], sides: ['subject', 'store', 'gauge', 'setting'] },
  params: {
    n: { min: 3, max: 400, unit: '', default: 60 },
    share: { min: 0, max: 1, unit: '', default: 0.5 },
    rate: { min: 0, max: 20, unit: '1/s', default: 1 },
    reach: { min: 1, max: 4, unit: '', default: 1 },
    noise: { min: 0, max: 1, unit: '', default: 0 },
    stubborn: { min: 0, max: 1, unit: '', default: 0 },
    blocks: { min: 0, max: 1, unit: '', default: 0 },
  },
  per: {},
  events: ['flip', 'majority', 'stable'],
  verbs: ['nudge'],
  dt: 1 / 60,

  check(params, wiring) { return checkParams(agents, params, wiring); },

  init(params, _wiring, seed) {
    const p = params ?? {};
    const n = Math.round(G(p, 'n'));
    const kind = new Uint8Array(n);
    const fixed = new Uint8Array(n);
    const ones = Math.round(n * G(p, 'share'));
    for (let i = 0; i < ones; i += 1) kind[i] = 1;
    let rs = seedOf(seed);
    let u;
    if (G(p, 'blocks') < 0.5) {
      for (let i = n - 1; i > 0; i -= 1) { // a seeded shuffle
        [u, rs] = rand(rs);
        const j = Math.floor(u * (i + 1));
        const held = kind[i]; kind[i] = kind[j]; kind[j] = held;
      }
    }
    const stay = Math.round(n * G(p, 'stubborn'));
    for (let k = 0; k < stay; k += 1) fixed[Math.floor(((k + 0.5) * n) / stay)] = 1;
    const base = { t: 0, fired: [], p, kind, fixed, rs, acc: 0, flips: 0, up: 0, down: 0, quiet: QUIET, kind0: kind };
    const c = census(base);
    return { ...base, yes0: c.yes, lead: c.yes * 2 > n ? 1 : c.yes * 2 < n ? 0 : -1, stable: c.restless === 0 && G(p, 'noise') <= 0 };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const n = s.kind.length;
    const kind = Uint8Array.from(s.kind);
    let { rs, flips, up, down, quiet, lead } = s;
    const fired = [];
    const reach = census(s).reach;
    const noise = G(s.p, 'noise');
    const end = s.t + Math.max(dt, 0);
    let turned = false;
    const flip = (i) => {
      kind[i] = 1 - kind[i];
      flips += 1;
      if (kind[i] === 1) up += 1; else down += 1;
      if (quiet >= QUIET) fired.push(ev('flip', end));
      quiet = 0;
      turned = true;
    };
    if (inputs?.act?.verb === 'nudge') {
      // the learner turns one agent of the leading camp round
      const want = lead === 1 ? 1 : 0;
      for (let i = 0; i < n; i += 1) if (kind[i] === want && !s.fixed[i]) { flip(i); break; }
    }
    let acc = s.acc + G(s.p, 'rate') * n * Math.max(dt, 0);
    let u;
    while (acc >= 1) {
      acc -= 1;
      [u, rs] = rand(rs);
      const i = Math.min(n - 1, Math.floor(u * n));
      [u, rs] = rand(rs);
      if (s.fixed[i]) continue;
      const seen = local(kind, i, reach);
      const want = u < noise ? 1 - kind[i] : seen;
      if (want >= 0 && want !== kind[i]) flip(i);
    }
    if (!turned) quiet += Math.max(dt, 0);
    const next = { ...s, t: end, kind, rs, acc, flips, up, down, quiet };
    const c = census(next);
    const now = c.yes * 2 > n ? 1 : c.yes * 2 < n ? 0 : -1;
    if (now >= 0 && now !== lead) { fired.push(ev('majority', end, now === 1 ? 'yes' : 'no')); lead = now; }
    const stable = c.restless === 0 && noise <= 0;
    if (stable && !s.stable) fired.push(ev('stable', end));
    return { ...next, lead, stable, fired };
  },

  out(state) {
    const c = census(state);
    const n = state.kind.length;
    return { yes: c.yes, no: n - c.yes, share: n > 0 ? c.yes / n : 0, flips: state.flips, walls: c.walls, restless: c.restless, settled: state.stable ? 1 : 0, kind: state.kind };
  },

  invariants(state0, state) {
    const c = census(state);
    const n = state.kind.length;
    let held = true;
    for (let i = 0; i < n; i += 1) if (state.fixed[i] && state.kind[i] !== state0.kind0[i]) held = false;
    return [
      verdict('heads-counted', c.yes + (n - c.yes) === n && n === state0.kind.length, `${c.yes} + ${n - c.yes} = ${n} agents`),
      verdict('flips-accounted', c.yes - state0.yes0 === state.up - state.down && state.up + state.down === state.flips, `${state.up} turned to yes, ${state.down} to no: yes changed by ${c.yes - state0.yes0}`),
      verdict('stubborn-held', held, 'No stubborn agent has changed its view'),
    ];
  },
};
