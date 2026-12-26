/**
 * Registration of station c05 (owned by its film builder; see ../../cmrb.js): the film c05 and its told concepts.
 */
import { INDEX } from '../episodes/c05-play.js';

export const REG = { episode: 'c05', load: () => import('../episodes/c05.js'), told: INDEX };
