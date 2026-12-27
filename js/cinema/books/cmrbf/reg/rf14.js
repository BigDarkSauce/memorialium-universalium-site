/**
 * Registration of station rf14 (owned by its film builder; see ../../cmrbf.js): Probability, distributions, the Gaussian and surprise.
 * The film is ../episodes/rf14.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf14-play.js';

export const REG = { episode: 'rf14', load: () => import('../episodes/rf14.js'), told: INDEX };
