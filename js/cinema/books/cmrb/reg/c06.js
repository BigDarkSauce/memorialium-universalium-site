/**
 * Registration of station c06 (owned by its film builder; see ../../cmrb.js): the film c06 and its told concepts.
 */
import { INDEX } from '../episodes/c06-play.js';

export const REG = { episode: 'c06', load: () => import('../episodes/c06.js'), told: INDEX };
