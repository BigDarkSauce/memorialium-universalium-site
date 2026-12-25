/**
 * Pattern A1, file 5 of 8: LIFTS. Which dimensional transitions this pattern allows and what each one
 * means on the stage. A lift is a pose of the drawn state: it can never add a body (law 14). Pure.
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */
import { PatternError } from './roles.js';
import { sitesOf } from './bodies.js';

const list = (v) => (Array.isArray(v) ? v : []);

// FILL: the lifts this pattern can draw, each with the spatial claim it serves.
export const LIFTS = Object.freeze({
  close: 'the barrier is a closed surface, so one side is an enclosed space',
  slice: 'a machine has an inside: a ring, a path, a site',
});
const SLICE_NORMAL = Object.freeze([0, 0, -1]);

// FILL: cuts made to count something. For a part and a unit to count: the plane (normal, and the point it
// ends at, from the part's own origin), the key view it is read from, and how many units the part's
// compiled structure has there (tests/s1fix-pattern.test.mjs checks this number against assets/parts).
// The ring of the synthase is read looking down the rotor's axis from the interior side, cut at the
// height of its proton-carrying residues.
export const COUNT_SLICES = Object.freeze({
  'atp-synthase': Object.freeze({
    'c-subunit': Object.freeze({ n: 14, normal: [0, -1, 0], through: [0, -0.25, 0], slab: 0.6, view: Object.freeze({ dir: [0, 1, 0.02], up: [0, 0, -1], fov: 8 }), groupPrefix: 'c.', site: 'protonCarriers' }),
  }),
});

/**
 * Stage declarations for the lifts the lesson uses.
 * @returns {{ decls: object[], features: object[] }} decls for spec.lifts; features are the sites a slice may show
 */
export function liftDecls(lesson, seated, membraneId) {
  const decls = [];
  const features = [];
  const counts = [];
  for (const kind of new Set(list(lesson.reason?.nodes).filter((n) => n.lift).map((n) => n.lift.kind))) {
    if (!Object.hasOwn(LIFTS, kind)) throw new PatternError('pattern-lift', `this pattern cannot draw the lift "${kind}"; it draws: ${Object.keys(LIFTS).join(', ')}`);
    // FILL: one branch per lift kind.
    if (kind === 'close') decls.push({ id: 'close', kind: 'close', strip: membraneId });
    if (kind === 'slice') {
      const node = lesson.reason.nodes.find((n) => n.lift?.kind === 'slice');
      const body = seated.find((s) => !s.outline && list(node.focus).includes(s.id));
      if (!body) throw new PatternError('pattern-lift', `node "${node.id}" slices nothing: its focus names no drawn machine`);
      const sites = sitesOf(body);
      features.push(...sites);
      const claimed = node.visibleCount;
      if (claimed === undefined) { decls.push({ id: 'slice', kind: 'slice', body: body.id, normal: [...SLICE_NORMAL], children: sites.map((s) => s.id) }); continue; }
      // A node that says "n units are visible" must cut where the part really shows n of them.
      const cut = COUNT_SLICES[body.part]?.[claimed.of];
      if (!cut) throw new PatternError('pattern-count', `node "${node.id}" claims a count of "${String(claimed.of)}", and this pattern has no cut of "${body.part}" that shows them`);
      if (cut.n !== claimed.n) throw new PatternError('pattern-count', `node "${node.id}" claims ${String(claimed.n)} of "${claimed.of}"; the part "${body.part}" has ${cut.n}`);
      counts.push({ node: node.id, body: body.id, part: body.part, of: claimed.of, n: cut.n });
      decls.push({ id: 'slice', kind: 'slice', body: body.id, normal: [...cut.normal], through: [...cut.through], ...(cut.slab ? { slab: cut.slab } : {}), view: { dir: [...cut.view.dir], up: [...cut.view.up], fov: cut.view.fov }, children: sites.map((s) => s.id) });
    }
  }
  return { decls, features, counts };
}

/**
 * The value of every declared lift for a state: the taught one follows the state, the others rest at 0.
 * @param {{ kind: string|null, u: number }} lift from the core's stateAt
 * @returns {{ lift: { id: string, u: number }|null, lifts: { id: string, u: number }[] }}
 */
export function liftValues(lift, decls) {
  const current = lift?.kind && decls.some((d) => d.id === lift.kind) ? { id: lift.kind, u: lift.u } : null;
  return { lift: current, lifts: decls.map((d) => ({ id: d.id, u: current?.id === d.id ? current.u : 0 })) };
}
