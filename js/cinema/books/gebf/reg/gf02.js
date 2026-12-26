/**
 * Registration of station gf02 (owned by its film builder; see ../../gebf.js): Induction, recursion and well-founded descent.
 * The film is ../episodes/gf02.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf02-play.js';

export const REG = { episode: 'gf02', load: () => import('../episodes/gf02.js'), told: INDEX };
