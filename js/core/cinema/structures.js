/**
 * The real structures a film can open in 3D. Pure. A film's module may export
 *   STRUCTURES = [{ scene, probe, view, title }]
 * and while that scene plays, an "In 3D" chip opens the approved probe over the film (js/cinema/structure.js). The probe and the
 * view come from the closed lists of ../reason/structure.js, the only place an address is made.
 */
import { structureFaults } from '../reason/structure.js';

const KEYS = Object.freeze(['scene', 'probe', 'view', 'title']);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function faultOf(entry, scenes) {
  if (!isObj(entry) || Object.keys(entry).some((k) => !KEYS.includes(k))) return 'a film structure is { scene, probe, view, title } and nothing else';
  if (!scenes.includes(entry.scene)) return `the film has no scene "${entry.scene}"`;
  if (typeof entry.title !== 'string' || !entry.title.trim()) return `the structure of scene "${entry.scene}" needs a title`;
  return structureFaults({ id: entry.scene, structure: { probe: entry.probe, view: entry.view } })[0]?.message ?? null;
}

/** @param {unknown} list a film's STRUCTURES @param {string[]} scenes its scene ids @returns {string[]} what is wrong, one line each */
export function filmStructureFaults(list, scenes) {
  if (list === undefined) return [];
  if (!Array.isArray(list)) return ['STRUCTURES is a list'];
  return list.map((e) => faultOf(e, scenes)).filter(Boolean);
}

/** The sound entries by scene, for the player. @returns {Map<string, object[]>} */
export function structuresByScene(list, scenes) {
  const map = new Map();
  for (const e of Array.isArray(list) ? list : []) if (!faultOf(e, scenes)) map.set(e.scene, [...(map.get(e.scene) ?? []), e]);
  return map;
}
