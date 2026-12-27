/**
 * Registration of station rf11 (owned by its film builder; see ../../cmrbf.js): Oscillations, limit cycles and synchrony.
 * The film is ../episodes/rf11.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf11-play.js';

export const REG = { episode: 'rf11', load: () => import('../episodes/rf11.js'), told: INDEX };
