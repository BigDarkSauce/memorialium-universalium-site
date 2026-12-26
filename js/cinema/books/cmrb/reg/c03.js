/**
 * Registration of station c03 (owned by its film builder; see ../../cmrb.js): the film c03 and its deep dives c03d1, c03d2.
 */
import { INDEX } from '../episodes/c03-play.js';

export const REG = { episode: 'c03', load: () => import('../episodes/c03.js'), told: INDEX };
