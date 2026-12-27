/**
 * A reasoning node's physical structure: `structure: { probe, view }` says "this step is about a physical structure;
 * here is its 3D view". Pure. The probes and their views are closed lists: the checker refuses anything else, and the
 * room builds the 3D panel's address only from these lists, so no lesson can point the frame anywhere else.
 * The probes are the owner-approved 3D pages under docs/rebuild/look/ (each has an embed mode: ?embed=1).
 */

const freeze = (probe) => Object.freeze({ ...probe, views: Object.freeze([...probe.views]) });

export const STRUCTURE_PROBES = Object.freeze({
  // Rubisco L8S8 (PDB 8RUC): the whole complex, along its fourfold axis, one active site close up.
  rubisco: freeze({ path: 'docs/rebuild/look/probe-rubisco/index.html', views: ['whole', 'top', 'site'] }),
  // [Rh((R,R)-DIPAMP)(MAC)]+ (COD 4069008): the whole cation, the coordination at Rh, the bound face of the C=C.
  rh: freeze({ path: 'docs/rebuild/look/probe-rh/index.html', views: ['whole', 'coord', 'face'] }),
  // KcsA potassium channel (PDB 1BL8, bacterial, crystallised closed; stands for the K+ channel family, no voltage sensor): the tetramer in
  // the membrane, along its fourfold axis, the cut-away (front and back subunits hidden), the selectivity filter close up.
  kcsa: freeze({ path: 'docs/rebuild/look/probe-kcsa/index.html', views: ['whole', 'top', 'cut', 'filter'] }),
});

const LANGS = ['en', 'ru'];
const THEMES = ['day', 'night'];
const MESSAGE = 'mu-structure';
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const probeOf = (name) => (typeof name === 'string' && Object.hasOwn(STRUCTURE_PROBES, name) ? STRUCTURE_PROBES[name] : null);
const listed = (probe, view) => Boolean(probeOf(probe)?.views.includes(view));
const fault = (code, id, message) => ({ code, id, message });

/**
 * @param {{ id?: string, structure?: unknown }} node
 * @returns {{ code: string, id: string, message: string }[]} codes reason-structure, reason-structure-probe, reason-structure-view
 */
export function structureFaults(node) {
  const s = node?.structure;
  const id = String(node?.id ?? '');
  if (s === undefined) return [];
  if (!isObj(s) || Object.keys(s).some((k) => k !== 'probe' && k !== 'view') || typeof s.probe !== 'string' || typeof s.view !== 'string') {
    return [fault('reason-structure', id, `node "${id}": a structure is { probe, view } and nothing else`)];
  }
  if (!probeOf(s.probe)) return [fault('reason-structure-probe', id, `node "${id}" names the 3D probe "${s.probe}", which is not one of ${Object.keys(STRUCTURE_PROBES).join(', ')}`)];
  if (!listed(s.probe, s.view)) return [fault('reason-structure-view', id, `node "${id}": the probe "${s.probe}" has no view "${s.view}" (its views: ${probeOf(s.probe).views.join(', ')})`)];
  return [];
}

/** The node's structure when it is in the lists, else null. @returns {{ probe: string, view: string }|null} */
export function structureOf(node) {
  const s = node?.structure;
  return isObj(s) && structureFaults(node).length === 0 ? { probe: s.probe, view: s.view } : null;
}

/**
 * The embed address of a structure, relative to the site's root; null for anything not in the lists.
 * @param {unknown} structure @param {{ lang?: string, theme?: string }} [opts]
 * @returns {string|null}
 */
export function structureSrc(structure, opts = {}) {
  if (!isObj(structure) || !listed(structure.probe, structure.view)) return null;
  const lang = LANGS.includes(opts.lang) ? opts.lang : 'en';
  const theme = THEMES.includes(opts.theme) ? opts.theme : 'day';
  return `${STRUCTURE_PROBES[structure.probe].path}?embed=1&view=${structure.view}&lang=${lang}&theme=${theme}`;
}

/** What the room posts to change the view in place; null for a view not in the lists. */
export function structureMessage(probe, view) {
  return listed(probe, view) ? { type: MESSAGE, probe, view } : null;
}

/**
 * What the probe reads from a message of the room: a listed view or a theme; null for anything else.
 * @param {unknown} data @param {string} probe the probe reading it
 * @returns {{ view?: string, theme?: string }|null}
 */
export function readStructureMessage(data, probe) {
  if (!isObj(data) || data.type !== MESSAGE || data.probe !== probe || !probeOf(probe)) return null;
  if (typeof data.view === 'string') return listed(probe, data.view) ? { view: data.view } : null;
  if (typeof data.theme === 'string') return THEMES.includes(data.theme) ? { theme: data.theme } : null;
  return null;
}

/** What the room reads from its probe's frame: a request to close the panel (Escape pressed inside the 3D view); null else. */
export function readStructureReply(data, probe) {
  return isObj(data) && data.type === MESSAGE && data.probe === probe && probeOf(probe) && data.close === true ? { close: true } : null;
}

/**
 * While the panel is open and the learner moves to another node: the same view stays; another view of the same probe is changed
 * in place by a message; another probe is loaded; a node with no structure closes the panel (the stage's figure is what that
 * step is about, so the 3D never hides it).
 * @param {{ probe: string, view: string }|null} shown what the panel shows now @param {{ probe: string, view: string }|null} next the node's structure
 * @returns {{ kind: 'same'|'view'|'load'|'close', message?: object }}
 */
export function nextStructure(shown, next) {
  if (!next) return { kind: 'close' };
  if (!shown || shown.probe !== next.probe) return { kind: 'load' };
  if (shown.view === next.view) return { kind: 'same' };
  return { kind: 'view', message: structureMessage(next.probe, next.view) };
}
