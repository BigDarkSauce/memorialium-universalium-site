/**
 * Registration of station rf23 (owned by its film builder; see ../../cmrbf.js): Visual pathways, maps and the laminar cortex.
 * The film is ../episodes/rf23.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf23-play.js';

export const REG = { episode: 'rf23', load: () => import('../episodes/rf23.js'), told: INDEX };
