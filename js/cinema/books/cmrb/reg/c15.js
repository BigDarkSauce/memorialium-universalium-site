/**
 * Registration of station c15 (owned by its film builder; see ../../cmrb.js): the film c15 and its told concepts.
 */
import { INDEX } from '../episodes/c15-play.js';

export const REG = { episode: 'c15', load: () => import('../episodes/c15.js'), told: INDEX };
