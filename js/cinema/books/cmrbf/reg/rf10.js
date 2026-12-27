/**
 * Registration of station rf10 (owned by its film builder; see ../../cmrbf.js): Bifurcations, thresholds and hysteresis.
 * The film is ../episodes/rf10.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf10-play.js';

export const REG = { episode: 'rf10', load: () => import('../episodes/rf10.js'), told: INDEX };
