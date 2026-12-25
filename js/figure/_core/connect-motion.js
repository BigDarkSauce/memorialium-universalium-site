/**
 * One motion per relation family for a run (docs/research/42 §5, 41). Pure: plain engine verbs on the objects
 * connector() made hidden. Every motion leaves its trail shown after it plays, so a still frame after the run
 * differs from rest and says what happened; under reduced motion the host jumps to the end (trail without travel).
 * Timing is schematic: it orders events, it does not measure them (the page's caption says so).
 *
 *   runAnims(edge, { dur, at, laps }) -> a `seq`/`lag` of verbs, or null for families that never move
 *     influence       the ↑/↓ token rides the line, then the trail stays
 *     flow            beads travel the pipe, faster at a higher computed rate (none without one), then the trail
 *     order           the cursor walks the line and leaves it lit
 *     derivation (and a checked transformation)  the trail is drawn, then ✓/✕ is stamped on the line
 *     transformation  what is transformed rides the line once, then the line stays lit
 */
import { styleOf } from '../../core/know/relations.js';

const r2 = (n) => Math.round(n * 100) / 100;
const segLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function travel(objId, points, dur) {
  const total = points.slice(1).reduce((s, p, i) => s + segLen(points[i], p), 0) || 1;
  const out = [{ verb: 'move', id: objId, to: { x: r2(points[0][0]), y: r2(points[0][1]) }, dur: 0.01 }, { verb: 'fade', id: objId, to: 1, dur: 0.08 }];
  for (let i = 1; i < points.length; i += 1) {
    out.push({ verb: 'move', id: objId, to: { x: r2(points[i][0]), y: r2(points[i][1]) }, dur: r2(Math.max(0.05, (dur * segLen(points[i - 1], points[i])) / total)), rate: 'linear' });
  }
  out.push({ verb: 'fade', id: objId, to: 0, dur: 0.15 });
  return out;
}
const leave = (id) => ({ verb: 'fade', id: `${id}.trail`, to: 1, dur: 0.3 });

/** @param {{ id: string, type: string, sign?: number, points: number[][], rate?: number, maxRate?: number, provenance?: string }} e */
export function runAnims(e, { dur = 0.9, at = 0, laps = 1 } = {}) {
  const fam = styleOf(e.type, { sign: e.sign }).family;
  const { id, points } = e;
  if (fam === 'influence') return { verb: 'seq', at, anims: [...travel(`${id}.token`, points, dur), leave(id)] };
  if (fam === 'order') return { verb: 'seq', at, anims: [...travel(`${id}.pulse`, points, dur), leave(id)] };
  if (fam === 'flow') {
    const quantified = e.provenance === 'computed' && Number.isFinite(e.rate) && e.maxRate > 0;
    if (!quantified) return { verb: 'seq', at, anims: [leave(id)] };
    const speed = 0.5 + Math.min(1, e.rate / e.maxRate);
    const one = dur / speed;
    const beads = [];
    for (let lap = 0; lap < laps; lap += 1) {
      for (let b = 0; b < 3; b += 1) beads.push({ verb: 'seq', at: r2(lap * one + (b * one) / 3), anims: travel(`${id}.bead${b}`, points, one) });
    }
    return { verb: 'seq', at, anims: [{ verb: 'lag', ratio: 0, anims: beads }, leave(id)] };
  }
  if (fam === 'derivation' || (fam === 'transformation' && e.verdict)) {
    return { verb: 'seq', at, anims: [{ verb: 'draw', id: `${id}.trail`, dur: dur * 0.6 }, leave(id), { verb: 'fade', id: `${id}.stamp`, to: 1, dur: 0.25 }] };
  }
  // A transformation without a check carries what is transformed (a pulse) once along the line, then stays lit.
  if (fam === 'transformation') return { verb: 'seq', at, anims: [...travel(`${id}.pulse`, points, dur), leave(id)] };
  return null;
}
