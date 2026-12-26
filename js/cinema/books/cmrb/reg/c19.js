/**
 * Registration of station c19 (owned by its film builder; see ../../cmrb.js): the film c19 and its told concepts.
 */
import { INDEX } from '../episodes/c19-play.js';

export const REG = { episode: 'c19', load: () => import('../episodes/c19.js'), told: INDEX };
