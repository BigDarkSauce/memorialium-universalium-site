/**
 * Registration of station c01 (owned by its film builder; see ../../cmrb.js): the overture "Why a mind is hard to see",
 * loaded by cinema.html?book=cmrb.
 */
import { INDEX } from '../episodes/c01-play.js';

export const REG = { episode: 'c01', load: () => import('../episodes/c01.js'), told: INDEX };
