/**
 * Registration of station c11 (owned by its film builder; see ../../cmrb.js).
 */
import { INDEX } from '../episodes/c11-play.js';
export const REG = { episode: 'c11', load: () => import('../episodes/c11.js'), told: INDEX };
