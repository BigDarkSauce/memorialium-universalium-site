/**
 * Registration of station c16 (owned by its film builder; see ../../cmrb.js): the film "Reaching, hearing and speaking",
 * loaded on demand, with its concept times.
 */
import { INDEX } from '../episodes/c16-play.js';
export const REG = { episode: 'c16', load: () => import('../episodes/c16.js'), told: INDEX };
