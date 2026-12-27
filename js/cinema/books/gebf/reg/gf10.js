/**
 * Registration of station gf10 (owned by its film builder; see ../../gebf.js): First-order proof: completeness, compactness and strange models.
 * The film is ../episodes/gf10.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf10-play.js';

export const REG = { episode: 'gf10', load: () => import('../episodes/gf10.js'), told: INDEX };
