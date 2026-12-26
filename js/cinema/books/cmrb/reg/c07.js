/**
 * Registration of station c07 (owned by its film builder; see ../../cmrb.js): the film c07 and its deep dives c07d1-c07d4.
 */
import { INDEX } from '../episodes/c07-play.js';

export const REG = { episode: 'c07', load: () => import('../episodes/c07.js'), told: INDEX };
