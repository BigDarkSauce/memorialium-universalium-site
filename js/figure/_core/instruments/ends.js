/**
 * How a figure that routes its own lines takes the grammar's family (docs/research/43, R4b). Pure.
 * The style table (js/core/know/relations.js) and the connector (../connect.js) are another builder's; this
 * module only reads them, so a pattern figure keeps its own layout and ids and gains the family's body and ends.
 *
 *   pointsOfPath(d, { steps })  -> [[x, y]]  the corners of an M/L/H/V path, Q and C curves sampled (absolute only)
 *   relationParts({ id, type, points, sign, size, ink, keep, provenance, opacity }) -> mu-fig/1 objects
 *       the connector's parts named in `keep` ('body', 'head', 'tail', 'trail', 'token', 'pulse', 'stamp'); the body
 *       keeps the relation's own id, every other part is `${id}.<part>`; the trail is hidden until a run shows it
 *   runOf(edge, opts)           -> one run of engine verbs for a relation the grammar lets move, else null
 *
 * Requests R4b.1 and R4b.2 in note 43 ask connect.js to export these; until then they live here.
 */
import { connector } from '../connect.js';
import { runAnims } from '../connect-motion.js';
import { styleOf, motionOf } from '../../../core/know/relations.js';

const r2 = (n) => Math.round(n * 100) / 100 + 0;
const NUM = /-?\d+(?:\.\d+)?/g;

/** @param {string} d @returns {number[][]} */
export function pointsOfPath(d, { steps = 8 } = {}) {
  const out = []; let x = 0; let y = 0;
  for (const [, op, args] of String(d).matchAll(/([MLHVQC])([^MLHVQCZ]*)/gi)) {
    const n = (args.match(NUM) ?? []).map(Number);
    const C = op.toUpperCase();
    if (C === 'M' || C === 'L') for (let i = 0; i + 1 < n.length; i += 2) { [x, y] = [n[i], n[i + 1]]; out.push([x, y]); }
    else if (C === 'H') for (const v of n) { x = v; out.push([x, y]); }
    else if (C === 'V') for (const v of n) { y = v; out.push([x, y]); }
    else if (C === 'Q' || C === 'C') {
      const k = C === 'Q' ? 4 : 6;
      for (let i = 0; i + k - 1 < n.length; i += k) {
        const p0 = [x, y]; const ctl = []; for (let j = 0; j < k - 2; j += 2) ctl.push([n[i + j], n[i + j + 1]]);
        const p1 = [n[i + k - 2], n[i + k - 1]];
        for (let s = 1; s <= steps; s += 1) {
          const t = s / steps; const u = 1 - t;
          const pt = C === 'Q'
            ? [u * u * p0[0] + 2 * u * t * ctl[0][0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * ctl[0][1] + t * t * p1[1]]
            : [u ** 3 * p0[0] + 3 * u * u * t * ctl[0][0] + 3 * u * t * t * ctl[1][0] + t ** 3 * p1[0], u ** 3 * p0[1] + 3 * u * u * t * ctl[0][1] + 3 * u * t * t * ctl[1][1] + t ** 3 * p1[1]];
          out.push([r2(pt[0]), r2(pt[1])]);
        }
        [x, y] = p1;
      }
    }
  }
  return out;
}

const PART = (id, o) => {
  if (o.id === id) return 'body';
  const rest = o.id.slice(id.length + 1);
  return /^bead\d+$/.test(rest) ? 'bead' : rest;
};

/** The connector's parts for a figure's own route. `opacity` is carried onto every part (a dimmed relation). */
export function relationParts({ id, type, points, sign, size = 13, ink, keep = ['body', 'head', 'tail'], provenance, opacity, label, quietMid = true }) {
  const want = new Set(keep);
  const all = connector({ id, type, points, sign, size, ink, provenance, label, quietMid });
  return all
    .map((o) => (o.id === `${id}.body` ? { ...o, id } : o))
    .filter((o) => want.has(PART(id, o)))
    .map((o) => (opacity === undefined || opacity === 1 ? o : { ...o, opacity: r2((o.opacity ?? 1) * opacity) }));
}

/**
 * One run for a relation the learner's act or the model's run brought: what the family moves (connect-motion.js),
 * ending with its trail shown. Families that never move (argument, composition, association), and an influence the
 * source does not state or the model does not compute, return null: they appear without travel.
 */
export function runOf(edge, { dur = 0.8, at = 0 } = {}) {
  const fam = styleOf(edge.type, { sign: edge.sign }).family;
  if (fam === 'argument' || fam === 'composition' || fam === 'association') return null;
  if (fam === 'influence' && motionOf(edge.type, { provenance: edge.provenance ?? 'stated', perturbed: true }) === 'none') return null;
  return runAnims({ ...edge, provenance: edge.provenance ?? 'stated' }, { dur, at });
}
