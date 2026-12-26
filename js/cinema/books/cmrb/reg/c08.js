/**
 * Registration of station c08 (owned by its film builder; see ../../cmrb.js): the film c08 and its told concepts.
 */
import { INDEX } from '../episodes/c08-play.js';

export const REG = { episode: 'c08', load: () => import('../episodes/c08.js'), told: INDEX };
