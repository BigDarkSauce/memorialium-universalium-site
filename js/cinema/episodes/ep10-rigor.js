/**
 * The rigor of episode 10's metaphors (docs/rebuild/cinema/02-MATTER.md): each cast part's mapping is checked over many
 * colonies with the same model the film draws (js/core/geb/minds-cinema.js).
 *
 *   PROOFS: { 'minds.colony', 'minds.symbol', 'minds.eddy', 'minds.wake', 'minds.whole' }
 */
import { colony, shortShare, scentFromDrops, PARAMS, NEURONS, firing, network } from '../../core/geb/minds-cinema.js';

// exhaustive: { cases, domain } for a proof that covers its whole finite domain (it may then run fewer than 20 cases).
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
const THETA = 5;
const settledShort = (seed) => shortShare(colony({ seed, ticks: 420, side: 300 }), 200, 300) > 0.85;

export const PROOFS = Object.freeze({
  'minds.colony': P('of 40 colonies every one settles on a single way, and at least three in four on the short one, though the choice rule reads only scent', () => {
    let short = 0;
    for (const seed of SEEDS) {
      const s = shortShare(colony({ seed, ticks: 420, side: 300 }), 200, 300);
      if (s > 0.15 && s < 0.85) return { ok: false, cases: seed, fault: `colony ${seed} is undecided (${s.toFixed(2)})` };
      if (s >= 0.85) short += 1;
    }
    return short >= 30 ? { ok: true, cases: SEEDS.length } : { ok: false, cases: SEEDS.length, fault: `${short} of 40 chose the short way` };
  }),
  'minds.symbol': P('in every colony on the short trail, the trail stays lit for over 180 ticks (until the second sugar falls) while no ant crosses it in more than a handful', () => {
    const seeds = SEEDS.filter(settledShort);
    for (const seed of seeds) {
      const r = colony({ seed, ticks: 420, side: 300 });
      let on = 0; for (let t = 0; t <= 300; t += 1) if (Math.min(...r.frames[t].scent.S) < THETA) on = t + 1;
      if (300 - on < 180) return { ok: false, cases: seed, fault: `colony ${seed}: the trail is lit from ${on}` };
      const longest = Math.max(...r.traversals.filter((t) => t.br === 'S').map((t) => t.to - t.from));
      if (longest > PARAMS.LS + 1) return { ok: false, cases: seed, fault: `colony ${seed}: an ant stays ${longest} ticks` };
    }
    return { ok: seeds.length >= 30, cases: seeds.length };
  }),
  'minds.eddy': P('a lit trail stays lit while ants walk it and fades below a single drop within 120 ticks once they stop', () => {
    const seeds = SEEDS.filter(settledShort);
    for (const seed of seeds) {
      const go = colony({ seed, ticks: 420, side: 300 }).frames; const stop = colony({ seed, ticks: 420, stopAt: 300 }).frames;
      if (Math.min(...go[360].scent.S) < THETA) return { ok: false, cases: seed, fault: `colony ${seed}: the walked trail went out` };
      if (Math.max(...stop[420].scent.S) >= 1) return { ok: false, cases: seed, fault: `colony ${seed}: the unwalked trail still glows` };
    }
    return { ok: seeds.length >= 30, cases: seeds.length };
  }),
  'minds.wake': P('a side trail to new sugar lights within 120 ticks wherever the short trail is walked, and never once the short trail is shut', () => {
    const seeds = SEEDS.filter(settledShort);
    for (const seed of seeds) {
      const open = colony({ seed, ticks: 420, side: 300 }).frames; const shut = colony({ seed, ticks: 420, side: 300, closed: true }).frames;
      if (!open.slice(300, 421).some((f) => Math.min(...f.scent.B) >= THETA)) return { ok: false, cases: seed, fault: `colony ${seed}: the side trail never lit` };
      if (shut.some((f) => Math.max(...f.scent.B) > 0)) return { ok: false, cases: seed, fault: `colony ${seed}: the side trail lit with the short one shut` };
    }
    return { ok: seeds.length >= 30, cases: seeds.length };
  }),
  'minds.whole': P('the scent of every segment, at every tick sampled, is exactly the sum of the drops its ants laid there, each faded by its age', () => {
    const r = colony({ seed: 3, ticks: 420, side: 300 }); let cases = 0;
    for (let t = 20; t <= 420; t += 50) for (const br of ['S', 'L', 'B']) for (let s = 0; s < r.frames[t].scent[br].length; s += 1) {
      cases += 1;
      if (Math.abs(scentFromDrops(r, br, s, t) - r.frames[t].scent[br][s]) > 1e-6) return { ok: false, cases, fault: `${br}${s} at ${t}` };
    }
    return { ok: true, cases };
  }),
  'minds.threshold': P('a colony of four ants never keeps a trail lit; from twelve ants up, every colony does', () => {
    const lit = (r) => r.frames.slice(200).some((f) => Math.min(...f.scent.S) >= THETA || Math.min(...f.scent.L) >= THETA);
    for (const seed of SEEDS) {
      if (lit(colony({ seed, ticks: 420, ants: 4 }))) return { ok: false, cases: seed, fault: `four ants lit a trail (colony ${seed})` };
      for (const M of [12, 24]) if (!lit(colony({ seed, ticks: 420, ants: M }))) return { ok: false, cases: seed, fault: `${M} ants lit nothing (colony ${seed})` };
    }
    return { ok: true, cases: SEEDS.length * 3 };
  }),
  'minds.neuron': P('a group fed fewer than THRESHOLD firings falls silent; fed THRESHOLD or more it lights whole and stays lit, and wakes the second group only through its nerves', () => {
    const { N, THRESHOLD } = NEURONS; let cases = 0;
    for (let kick = 0; kick <= N; kick += 1) {
      const run = firing({ kick, steps: 12 }); const loose = firing({ kick, steps: 12, wired: false }); cases += 1;
      const on = (s, g) => s[g].every((v) => v === 1); const off = (s, g) => s[g].every((v) => v === 0);
      if (kick < THRESHOLD && !(off(run[1], 'A') && run.slice(1).every((s) => off(s, 'A') && off(s, 'B')))) return { ok: false, cases, fault: `kick ${kick} did not die` };
      if (kick >= THRESHOLD && !(run.slice(4).every((s) => on(s, 'A') && on(s, 'B')))) return { ok: false, cases, fault: `kick ${kick} did not hold` };
      if (!loose.every((s) => off(s, 'B'))) return { ok: false, cases, fault: 'B woke without nerves' };
    }
    return { ok: true, cases };
  }, {cases: 9,domain: "every number of nudged neurons, 0 to 8, in a group of 8"}),
  'minds.sweep': P('over sizes 2 to 16 and 20 colonies each, the share that keeps a trail lit never falls as the colony grows, and climbs from none to all', () => {
    const lit = (r) => r.frames.slice(200).some((f) => Math.min(...f.scent.S) >= THETA || Math.min(...f.scent.L) >= THETA);
    const shares = []; for (let M = 2; M <= 16; M += 2) { let k = 0; for (let seed = 1; seed <= 20; seed += 1) if (lit(colony({ seed, ticks: 420, ants: M }))) k += 1; shares.push(k); }
    const ok = shares[0] === 0 && shares.at(-1) === 20 && shares.every((v, i) => i === 0 || v >= shares[i - 1]);
    return ok ? { ok: true, cases: 160 } : { ok: false, cases: 160, fault: `shares ${shares}` };
  }),
  'minds.network': P('in the wired symbols, D becomes active exactly when B and C are both active, whatever the nudges to A and C', () => {
    let cases = 0;
    for (let a = 0; a <= NEURONS.N; a += 1) for (let c = 0; c <= NEURONS.N; c += 1) {
      cases += 1; const end = network({ kicks: { A: a, C: c }, steps: 10 })[10]; const on = (g) => end[g].every((v) => v === 1); const off = (g) => end[g].every((v) => v === 0);
      if (!(on('D') === (on('B') && on('C'))) || !(on('D') || off('D'))) return { ok: false, cases, fault: `A ${a}, C ${c}` };
    }
    return { ok: true, cases };
  }),
});
