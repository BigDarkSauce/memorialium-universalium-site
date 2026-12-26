/**
 * Registration of station gf01 (owned by its film builder; see ../../gebf.js): the film gf01 "Formal systems: strings, rules
 * and derivations" and its deep dives gf01d1, gf01d2.
 */
import { INDEX } from '../episodes/gf01-play.js';

export const REG = { episode: 'gf01', load: () => import('../episodes/gf01.js'), told: INDEX };
