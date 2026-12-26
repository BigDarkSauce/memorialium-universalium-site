/**
 * Registration of station c21 (owned by its film builder; see ../../cmrb.js).
 */
import { INDEX } from '../episodes/c21-play.js';
export const REG = { episode: 'c21', load: () => import('../episodes/c21.js'), told: INDEX };
