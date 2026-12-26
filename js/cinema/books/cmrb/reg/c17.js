/**
 * Registration of station c17 (owned by its film builder; see ../../cmrb.js).
 */
import { INDEX } from '../episodes/c17-play.js';
export const REG = { episode: 'c17', load: () => import('../episodes/c17.js'), told: INDEX };
