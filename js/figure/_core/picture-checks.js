/**
 * Build checks on node pictures (docs/research/42 §1). Pure.
 *   pictureKey(p)            the picture's content, ids left out and numbers rounded
 *   sameAsSiblings(nodes)    groups of sibling nodes whose pictures are identical in content
 *   unboundPictures(nodes, allowed)  pictures bound to nothing, or to a value the model or a quote does not give
 * Stills and pictograms are checked elsewhere (provenance, licence) and are not bound to values.
 */
const round = (v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v);

export function pictureKey(p) {
  if (!p) return '';
  const objs = (p.objects ?? []).map(({ id, ...rest }) => Object.keys(rest).sort().map((k) => `${k}=${round(rest[k])}`).join(';'));
  return `${p.instrument ?? p.source}|${objs.join('|')}`;
}

/** @param {Array<{ id: string, picture?: object }>} nodes siblings: the nodes of one figure */
export function sameAsSiblings(nodes) {
  const by = new Map();
  for (const n of nodes) {
    if (!n.picture) continue;
    const k = pictureKey(n.picture);
    by.set(k, [...(by.get(k) ?? []), n.id]);
  }
  return [...by.values()].filter((ids) => ids.length > 1).map((ids) => ({ ids, reason: 'sibling nodes carry the same picture' }));
}

/**
 * @param {Array<{ id: string, picture?: object }>} nodes
 * @param {{ model: Set<string>, quote: Set<string> }} allowed names the model computes and numbers the quotes give
 */
export function unboundPictures(nodes, allowed) {
  const faults = [];
  for (const n of nodes) {
    const p = n.picture;
    if (!p || p.source === 'still' || p.source === 'pictogram') continue;
    if (!p.binds?.length) { faults.push({ id: n.id, reason: 'the picture is bound to nothing' }); continue; }
    for (const b of p.binds) {
      const pool = b.from === 'quote' ? allowed.quote : b.from === 'model' ? allowed.model : null;
      if (!pool?.has(b.name)) faults.push({ id: n.id, reason: `bound to "${b.name}", which the ${b.from ?? 'source'} does not give` });
    }
  }
  return faults;
}
