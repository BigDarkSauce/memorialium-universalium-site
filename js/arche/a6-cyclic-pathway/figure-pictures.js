/**
 * Pattern A6, node pictures (docs/research/43 "A4-A8"). Pure. A station's picture is its row of beads: one group per
 * molecule made per turn of the basis, one bead per atom of the followed element, the same two numbers as its count
 * words (js/figure/cycle-ring draws them in the box's foot). This module states that binding so it can be checked.
 *
 *   stationPicture(st)            -> the beads picture, bound to the station's count, or null when it has none
 *   picturesMissing(lesson, lang) -> [{ id, reason }] (js/figure/_core/node.js pictureGaps)
 *   pictureFaults(lesson)         -> pictures bound to nothing the model gives
 *   picturesAlike(lesson)         -> stations whose pictures are equal because the model's counts are (reported:
 *                                    in the Calvin cycle, reduction keeps every carbon, so PGA and G3P draw alike)
 */
import { beads } from '../../figure/_core/node-pictures.js';
import { pictureGaps } from '../../figure/_core/node.js';
import { sameAsSiblings, unboundPictures } from '../../figure/_core/picture-checks.js';
import { compile, stateFor } from './state.js';

const list = (v) => (Array.isArray(v) ? v : []);

export function stationPicture(st) {
  const n = st?.beads?.n; const c = st?.beads?.c;
  if (!(Number.isInteger(n) && Number.isInteger(c) && n > 0 && c > 0)) return null;
  return { ...beads([{ n, each: c }]), instrument: 'beads', binds: [{ name: st.id, from: 'model' }] };
}

function stationsOf(lesson) {
  const state = stateFor(lesson, compile(lesson), list(lesson.reason?.nodes)[0].id, { lang: 'en' });
  return state.stations.map((st) => ({ id: st.id, family: 'entity', picture: stationPicture(st) }));
}

export const picturesMissing = (lesson, lang = 'en') => pictureGaps(stationsOf(lesson), lang);
export function pictureFaults(lesson) {
  const nodes = stationsOf(lesson);
  return unboundPictures(nodes, { model: new Set(nodes.map((n) => n.id)), quote: new Set() });
}
export const picturesAlike = (lesson) => sameAsSiblings(stationsOf(lesson));
