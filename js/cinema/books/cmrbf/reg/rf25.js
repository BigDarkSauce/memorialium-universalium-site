/**
 * Registration of station rf25 (owned by its film builder; see ../../cmrbf.js): Sound, the cochlea and pitch.
 * The film is ../episodes/rf25.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf25-play.js';

export const REG = { episode: 'rf25', load: () => import('../episodes/rf25.js'), told: INDEX };
