/**
 * Registration of station c14 (owned by its film builder; see ../../cmrb.js).
 */
import { INDEX } from '../episodes/c14-play.js';
export const REG = { episode: 'c14', load: () => import('../episodes/c14.js'), told: INDEX };
