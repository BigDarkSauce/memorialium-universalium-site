/**
 * Registration of station gf15 (owned by its film builder; see ../../gebf.js): Turing machines and the Church-Turing thesis.
 * The film is ../episodes/gf15.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf15-play.js';

export const REG = { episode: 'gf15', load: () => import('../episodes/gf15.js'), told: INDEX };
