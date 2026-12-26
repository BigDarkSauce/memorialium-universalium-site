/**
 * Registration of station c12 (owned by its film builder; see ../../cmrb.js): the film c12 and its deep dives c12d1-c12d5.
 */
import { INDEX } from '../episodes/c12-play.js';

export const REG = { episode: 'c12', load: () => import('../episodes/c12.js'), told: INDEX };
