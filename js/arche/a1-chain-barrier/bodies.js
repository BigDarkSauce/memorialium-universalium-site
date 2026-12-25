/**
 * Pattern A1, file 2 of 8: BODIES. Role to part, which port joins which, and which named path of a real
 * part each token runs on. Pure. The lesson gives no coordinate and no path: this file does.
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */
import { PatternError } from './roles.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]+$/.test(id) && id !== '__proto__';

// FILL: for each part, the named path a token of each glyph kind takes through it (the names are the
// part's own, compiled from its structure: see assets/parts/<part>.json "paths").
export const PART_PATHS = Object.freeze({
  psii: Object.freeze({ photon: ['light'], electron: ['electron'], proton: ['release'] }),
  cytb6f: Object.freeze({ electron: ['quinol-in', 'electron-high'], proton: ['pump'] }),
  psi: Object.freeze({ electron: ['electron-in', 'electron', 'electron-out'] }),
  'atp-synthase': Object.freeze({ proton: ['through'], atp: ['atp-out'] }),
});

// FILL: the sites a slice of each part may show (the part's own site names), and the port a seated part joins by.
export const PART_SITES = Object.freeze({
  'atp-synthase': Object.freeze({ carriers: 'proton-carriers', nucleotides: 'nucleotide-sites' }),
  cytb6f: Object.freeze({ qo: 'qo', qi: 'qi' }),
});
export const SEAT_PORT = 'mid';
/** An entity the lesson names and does not draw stands as a labelled outline, never as an invented shape. */
export const OUTLINE_PART = 'outline';
// FILL: how many glyphs a crowd may hold on each side before the picture is full.
// Both must stay above what the model can reach, or the picture would show fewer than the bar says.
export const CROWD_MAX = Object.freeze({ high: 120, low: 120 });

const bodyFor = (lesson, mechId, kind) => list(lesson.bodies).find((b) => b.mech === mechId && b.kind === kind);

/** Seated bodies in role order: a real part for an entity with a body, an outline for one without. */
export function seatedParts(lesson, roles) {
  return roles.seated.map((entity) => {
    const body = bodyFor(lesson, entity.id, 'body');
    if (body) return { id: body.id, part: body.part, entity: entity.id, fidelity: body.fidelity, needs: [body.id] };
    if (entity.type !== 'box') throw new PatternError('pattern-body', `"${entity.id}" acts in the mechanism and has no body; give it one or declare it a box`);
    if (!isId(entity.id)) throw new PatternError('pattern-body', `"${entity.id}" cannot be a stage id`);
    return { id: entity.id, part: OUTLINE_PART, entity: entity.id, fidelity: 'F0', outline: true, needs: [] };
  });
}

/** An outline appears with the machine that leads to it: the seated body just before it in the order. */
export function outlineNeeds(seated) {
  return seated.map((s, i) => {
    if (!s.outline) return s;
    const before = seated.slice(0, i).reverse().find((x) => !x.outline);
    return { ...s, needs: before ? [before.id] : [] };
  });
}

/**
 * One stream per (process, token) where the process sits on a drawn part that has a path for that token.
 * @returns {{ id: string, kind: string, along: string[], process: string, token: string, needs: string[] }[]}
 */
export function streams(lesson, seated) {
  const out = [];
  for (const process of list(lesson.mech.processes)) {
    const host = seated.find((s) => s.entity === process.at && !s.outline);
    const paths = host ? PART_PATHS[host.part] : undefined;
    if (!paths) continue;
    const moved = [...new Set([...list(process.consumes), ...list(process.produces)].map((arc) => arc.token))];
    for (const tokenId of moved) {
      const token = bodyFor(lesson, tokenId, 'token');
      if (!token || !Object.hasOwn(paths, token.part)) continue;
      out.push({
        id: `${token.id}-${process.id}`, kind: token.part, along: paths[token.part].map((name) => `${host.id}.${name}`),
        process: process.id, token: token.id, needs: [token.id, host.id],
      });
    }
  }
  return out;
}

/** The carrier standing on each side of the barrier, as a crowd whose size the kernel gives. */
export function crowds(lesson, roles, membraneId) {
  const token = bodyFor(lesson, roles.carrier.id, 'token');
  if (!token) return [];
  return [['high', roles.high], ['low', roles.low]].map(([side, compartment]) => ({
    // Each side's space is drawn as a faint slab of its true relative depth: the crowd is read against it.
    id: `${token.id}-in-${compartment.id}`, kind: token.part, in: `${membraneId}.${compartment.id}`, max: CROWD_MAX[side], bounded: true,
    token: token.id, compartment: compartment.id, needs: [token.id, membraneId],
  }));
}

/** Sites of the sliced body, showable only with the slice. */
export function sitesOf(seatedBody) {
  const sites = seatedBody ? PART_SITES[seatedBody.part] : undefined;
  return Object.entries(sites ?? {}).map(([id, site]) => ({ id: `${seatedBody.id}-${id}`, of: seatedBody.id, site, needs: [seatedBody.id] }));
}
