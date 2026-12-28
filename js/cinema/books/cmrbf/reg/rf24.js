/**
 * Registration of station rf24 (owned by its film builder; see ../../cmrbf.js): Two eyes: binocular geometry and disparity.
 * The film is ../episodes/rf24.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf24-play.js';

export const REG = { episode: 'rf24', load: () => import('../episodes/rf24.js'), told: INDEX };
