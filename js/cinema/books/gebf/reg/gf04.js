/**
 * Registration of station gf04 (owned by its film builder; see ../../gebf.js): Propositional logic II: proof, soundness and
 * completeness. The film is ../episodes/gf04.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf04-play.js';

export const REG = { episode: 'gf04', load: () => import('../episodes/gf04.js'), told: INDEX };
