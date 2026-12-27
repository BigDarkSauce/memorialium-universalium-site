/**
 * Registration of station rf15 (owned by its film builder; see ../../cmrbf.js): Bayes' rule and signal detection.
 * The film is ../episodes/rf15.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf15-play.js';

export const REG = { episode: 'rf15', load: () => import('../episodes/rf15.js'), told: INDEX };
