/**
 * Registration of station c13 (owned by its film builder; see ../../cmrb.js): the film "Tracking, heading and steering",
 * loaded on demand, with its concept times.
 */
import { INDEX } from '../episodes/c13-play.js';
export const REG = { episode: 'c13', load: () => import('../episodes/c13.js'), told: INDEX };
