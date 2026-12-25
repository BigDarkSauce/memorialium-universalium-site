/**
 * Metaphor palettes (pure): before an abstract idea is filmed it is given a palette of concrete anchors that share its
 * physical behaviour or tension, grouped by sensory or material domain, and a cast: which anchor plays which part of the
 * idea, in which material. The palette is the thinking; the cast is what the film shows.
 *
 *   palette: { station, idea, behaviour, groups: [{ domain, anchors: [{ noun, shares }] }],
 *              cast: [{ stands, anchor, material, scene? }] }
 *   check(palette) -> [fault strings]  (empty when the palette is sound)
 *   anchorsOf(palette) -> [{ noun, shares, domain }]
 *
 * Rigor (docs/rebuild/cinema/02-MATTER.md): a cast part a film shows (it names its scene) also says what maps to what
 * (maps: [{ idea, thing }]), names a computed proof (js/cinema/rigor.js) and says where the analogy breaks (breaks).
 *   check(palette, { proofs }) also refuses an unknown proof.
 *
 * Laws: four or more domains and twelve or more anchors; every anchor is a tangible thing or phenomenon in the lexicon
 * (js/core/cinema/lexicon.js), named once, and says what it shares in a phrase; a cast of four or more parts that uses
 * three or more materials (a film that is all sand has not looked hard enough), every part played by a listed anchor.
 */
import { isConcrete } from './lexicon.js';
import { MATERIALS } from './materials.js';

export const anchorsOf = (p) => p.groups.flatMap((g) => g.anchors.map((a) => ({ ...a, domain: g.domain })));

export function check(p, { proofs = null } = {}) {
  const faults = [];
  const where = p?.station ?? '?';
  if (!p || typeof p.idea !== 'string' || !p.idea || typeof p.behaviour !== 'string' || !p.behaviour) return [`${where}: a palette states its idea and the physical behaviour it shares`];
  if (!Array.isArray(p.groups) || p.groups.length < 4) faults.push(`${where}: four or more domains`);
  const anchors = anchorsOf(p);
  if (anchors.length < 12) faults.push(`${where}: twelve or more anchors (has ${anchors.length})`);
  const seen = new Set();
  for (const a of anchors) {
    if (!isConcrete(a.noun)) faults.push(`${where}: "${a.noun}" is not in the concrete lexicon`);
    if (seen.has(a.noun)) faults.push(`${where}: "${a.noun}" is named twice`);
    seen.add(a.noun);
    if (typeof a.shares !== 'string' || a.shares.split(/\s+/).length < 3) faults.push(`${where}: "${a.noun}" says what it shares`);
  }
  const cast = Array.isArray(p.cast) ? p.cast : [];
  if (cast.length < 4) faults.push(`${where}: a cast of four or more parts`);
  for (const c of cast) {
    if (!seen.has(c.anchor)) faults.push(`${where}: cast anchor "${c.anchor}" is not in the palette`);
    if (!MATERIALS[c.material]) faults.push(`${where}: cast material "${c.material}" does not exist`);
    if (!c.stands) faults.push(`${where}: cast part for "${c.anchor}" says what it stands for`);
    if (c.scene) {
      if (!Array.isArray(c.maps) || !c.maps.length || !c.maps.every((m) => m.idea && m.thing)) faults.push(`${where}: "${c.anchor}" in a film says what maps to what`);
      if (typeof c.breaks !== 'string' || c.breaks.split(/\s+/).length < 5) faults.push(`${where}: "${c.anchor}" in a film says where the analogy breaks`);
      if (!c.proof) faults.push(`${where}: "${c.anchor}" in a film names the proof of its mapping`);
      else if (proofs && !proofs[c.proof]) faults.push(`${where}: "${c.anchor}" names no known proof "${c.proof}"`);
    }
  }
  if (new Set(cast.map((c) => c.material)).size < 3) faults.push(`${where}: the cast uses three or more materials`);
  return faults;
}
