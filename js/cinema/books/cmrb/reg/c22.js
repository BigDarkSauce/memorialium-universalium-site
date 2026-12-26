/**
 * Registration of station c22 (owned by its film builder; see ../../cmrb.js).
 */
import { INDEX } from '../episodes/c22-play.js';
export const REG = { episode: 'c22', load: () => import('../episodes/c22.js'), told: INDEX };
