/**
 * Registration of station c09 (owned by its film builder; see ../../cmrb.js): the film c09 and its deep dives c09d1-c09d5.
 */
import { INDEX } from '../episodes/c09-play.js';

export const REG = { episode: 'c09', load: () => import('../episodes/c09.js'), told: INDEX };
