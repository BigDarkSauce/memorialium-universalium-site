/**
 * Registration of station rf02 (owned by its film builder; see ../../cmrbf.js): Rates of change: the derivative.
 * The film is ../episodes/rf02.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf02-play.js';

export const REG = { episode: 'rf02', load: () => import('../episodes/rf02.js'), told: INDEX };
