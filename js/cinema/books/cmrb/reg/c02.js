/**
 * Registration of station c02 (owned by its film builder; see ../../cmrb.js): the film c02 and its deep dives c02d1..c02d4.
 */
import { INDEX } from '../episodes/c02-play.js';
export const REG = { episode: 'c02', load: () => import('../episodes/c02.js'), told: INDEX };
