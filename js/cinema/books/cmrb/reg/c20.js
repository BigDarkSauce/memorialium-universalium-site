/**
 * Registration of station c20 (owned by its film builder; see ../../cmrb.js).
 */
import { INDEX } from '../episodes/c20-play.js';
export const REG = { episode: 'c20', load: () => import('../episodes/c20.js'), told: INDEX };
