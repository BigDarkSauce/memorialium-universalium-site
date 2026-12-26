/**
 * Station c10 (book cmrb): the proofs of its cast, for the film and its five dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the same js/core/cmrb functions the films draw with (attention, art, c10-seeing, shunting)
 * over twenty or more cases, or over a whole stated domain, and every counted case is one that could fail (02-POLISH.md).
 * The dives carry their own proofs in their modules (./c10-d1.js to ./c10-d5.js).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { shroud, SHROUD_SIGNALS, artscan, resetGate } from '../../../../core/cmrb/attention.js';
import { synchrony, positions } from '../../../../core/cmrb/c10-seeing.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const wrap = (x) => { let y = x % (2 * Math.PI); if (y > Math.PI) y -= 2 * Math.PI; if (y < -Math.PI) y += 2 * Math.PI; return y; };

/** A scan of n objects, v glimpses each, one contiguous episode per object; `sacc` puts a saccade between glimpses. */
function scanOf(n, v, sacc) {
  const ev = []; const by = [];
  for (let o = 0; o < n; o += 1) {
    const views = Array.from({ length: v }, (_, k) => `o${o}v${k}`); by.push(views);
    views.forEach((view, k) => { if (sacc && (o || k)) ev.push({ saccade: true }); ev.push({ look: o, view }); });
  }
  return { ev, by };
}
const SCANS = grid([2, 3, 4, 5], [1, 2, 3], [false, true]);

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c10 -------------------------------------------------
  'c10.shroud': P('The cloth chooses and keeps the brighter surface: for inputs 1 against 0.5 to 0.9 (either order), with a faster-than-linear or sigmoid feedback signal the brighter place alone keeps activity (over 0.3) forty units after the inputs go off and the dimmer falls below 0.001, all within the ceiling B = 1; with a linear signal both are stored and nothing is chosen.',
    () => every(grid(['square', 'sigmoid', 'linear'], [0.5, 0.6, 0.7, 0.8, 0.9], [0, 1]), ([sig, a, order]) => {
      const inputs = order ? [a, 1] : [1, a]; const r = shroud({ f: SHROUD_SIGNALS[sig], inputs, dt: 0.02 });
      if (!r.final.every((x) => x >= 0 && x <= 1)) return 'outside the ceiling';
      if (sig === 'linear') return r.winner === null && r.final.every((x) => x > 0.05) ? true : `linear chose ${r.winner}`;
      return r.winner === order && r.final[order] > 0.3 && r.final[1 - order] < 1e-3 ? true : `${sig} ${a}: ${r.final}`;
    })),
  'c10.beads': P('For scans of 2 to 5 objects, one to three glimpses each, with or without saccades between glimpses: with a shroud that moves with attention the categories are exactly the objects\' glimpse sets and there is one reset per shift; with attention never shifting (no shroud collapse) every glimpse lands on one thread.',
    () => every(SCANS, ([n, v, sacc]) => {
      const { ev, by } = scanOf(n, v, sacc);
      const a = artscan(ev); if (!same(a.categories, by) || a.resets !== n - 1) return `shroud: ${JSON.stringify(a)}`;
      const b = artscan(ev.map((e) => (e.saccade ? e : { ...e, look: 0 })));
      return b.categories.length === 1 && b.categories[0].length === n * v && b.resets === 0 ? true : 'one thread expected';
    })),
  'c10.reset-lid': P('The hammer falls only when the cloth leaves: over the same scans, an intact shroud resets exactly at each attention shift and never at a new view of the same object (the gate\'s table: view changes reset the view only), while with the shroud lesioned every new glimpse resets and founds its own category.',
    () => every(SCANS, ([n, v, sacc]) => {
      const { ev } = scanOf(n, v, sacc);
      const g = resetGate({ shroud: true, viewChanged: true }); const c = resetGate({ shroud: false, collapsed: true });
      if (g.invariantReset || !g.viewReset || !c.invariantReset) return 'gate table';
      if (artscan(ev).resets !== n - 1) return 'intact resets';
      const l = artscan(ev, { lesion: true });
      return l.resets === n * v - 1 && l.categories.length === n * v ? true : `lesion: ${l.resets} resets, ${l.categories.length} categories`;
    })),
  'c10.two-towers': P('Two bells detuned by Δω and coupled by K lock in phase exactly when |Δω| ≤ 2K, settling at φ* = asin(Δω/2K) with no drift; otherwise they slip, gaining at least one whole turn in our run (twenty units); away from the borderline |Δω| = 2K.',
    () => every(grid([1, 2, 3.5, 4.5, 7], [0.3, 0.7, 1.5, 2.5, 4]), ([dw, K]) => {
      const s = synchrony({ dw, K, dt: 0.02 });
      if (Math.abs(dw) <= 2 * K) return near(wrap(s.phi - Math.asin(dw / (2 * K))), 0, 1e-4) && Math.abs(s.rate) < 1e-4 ? true : `should lock: ${s.phi}`;
      return s.slips >= 1 && Math.abs(s.rate) > 1e-3 ? true : `should slip: ${s.slips}`;
    })),
  'c10.seal-map': P('One seal for every place: a shape shown at 2 to 6 places on the retina (no two copies overlapping) makes exactly one view- and position-specific ART 1 category per place (vigilance 0.9), while one shroud over the shape binds all those views into a single invariant category.',
    () => every(grid([[1, 1, 0, 1], [1, 0, 1], [1, 1, 1], [1, 0, 0, 1, 1]], [2, 3, 4, 5, 6]), ([shape, k]) => {
      const p = positions(shape, k); if (p.specific !== k) return `${p.specific} categories at ${k} places`;
      const inv = artscan(Array.from({ length: k }, (_, i) => ({ look: 0, view: `p${i}` })));
      return inv.categories.length === 1 && inv.categories[0].length === k ? true : 'not one invariant';
    })),
});

