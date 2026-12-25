/**
 * The cast each film shows, by station (pure data): the parts, their anchors and materials, and their rigor (maps, proof,
 * breaks), as each episode's screenplay declares them. Episodes 1 and 2 keep their cast in js/cinema/palettes.js; the
 * others in js/cinema/episodes/epNN-play.js. The palace's station card and the film's anchor tags read it from here.
 *
 *   castOf(stationId) -> [cast parts]
 */
import { PALETTES } from './palettes.js';
import { CAST as C3 } from './episodes/ep03-play.js';
import { CAST as C4 } from './episodes/ep04-play.js';
import { CAST as C5 } from './episodes/ep05-play.js';
import { CAST as C6 } from './episodes/ep06-play.js';
import { CAST as C7 } from './episodes/ep07-play.js';
import { CAST as C8 } from './episodes/ep08-play.js';
import { CAST as C9 } from './episodes/ep09-play.js';
import { CAST as C10 } from './episodes/ep10-play.js';
import { CAST as C11 } from './episodes/ep11-play.js';
import { CAST as C12 } from './episodes/ep12-play.js';
import { CAST as C13 } from './episodes/ep13-play.js';
import { CAST as C14 } from './episodes/ep14-play.js';
import { CAST as C15 } from './episodes/ep15-play.js';
import { CAST as C16 } from './episodes/ep16-play.js';

const CASTS = Object.freeze({
  miu: PALETTES.miu.cast, meaning: PALETTES.meaning.cast,
  figure: C3,
  geometry: C4,
  recursion: C5,
  canons: C6,
  propcalc: C7,
  tnt: C8,
  levels: C9,
  minds: C10,
  bloop: C11,
  godelnum: C12,
  incompleteness: C13,
  replication: C14,
  halting: C15,
  loops: C16,
});

export const castOf = (station) => CASTS[station] ?? PALETTES[station]?.cast ?? [];
