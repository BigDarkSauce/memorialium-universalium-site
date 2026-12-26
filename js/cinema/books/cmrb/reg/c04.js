/**
 * Registration of station c04 (owned by its film builder; see ../../cmrb.js): the film c04 and its told concepts.
 */
import { INDEX } from '../episodes/c04-play.js';

export const REG = { episode: 'c04', load: () => import('../episodes/c04.js'), told: INDEX };
