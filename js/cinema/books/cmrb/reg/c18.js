/**
 * Registration of station c18 (owned by its film builder; see ../../cmrb.js).
 */
import { INDEX } from '../episodes/c18-play.js';
export const REG = { episode: 'c18', load: () => import('../episodes/c18.js'), told: INDEX };
