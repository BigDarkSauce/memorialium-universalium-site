/**
 * Registration of station rf07 (owned by its film builder; see ../../cmrbf.js): Matrices, linear maps and eigenvalues.
 * The film is ../episodes/rf07.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf07-play.js';

export const REG = { episode: 'rf07', load: () => import('../episodes/rf07.js'), told: INDEX };
