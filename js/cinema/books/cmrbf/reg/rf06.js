/**
 * Registration of station rf06 (owned by its film builder; see ../../cmrbf.js): Vectors, dot products and normalisation.
 * The film is ../episodes/rf06.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf06-play.js';

export const REG = { episode: 'rf06', load: () => import('../episodes/rf06.js'), told: INDEX };
