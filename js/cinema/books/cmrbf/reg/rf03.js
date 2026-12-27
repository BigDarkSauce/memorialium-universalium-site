/**
 * Registration of station rf03 (owned by its film builder; see ../../cmrbf.js): Accumulation: the integral.
 * The film is ../episodes/rf03.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf03-play.js';

export const REG = { episode: 'rf03', load: () => import('../episodes/rf03.js'), told: INDEX };
