/**
 * Registration of station c10 (owned by its film builder; see ../../cmrb.js): the film c10 and its told concepts.
 */
import { INDEX } from '../episodes/c10-play.js';

export const REG = { episode: 'c10', load: () => import('../episodes/c10.js'), told: INDEX };
