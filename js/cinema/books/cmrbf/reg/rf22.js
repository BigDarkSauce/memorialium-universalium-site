/**
 * Registration of station rf22 (owned by its film builder; see ../../cmrbf.js): The eye: optics, retina and receptive fields.
 * The film is ../episodes/rf22.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf22-play.js';

export const REG = { episode: 'rf22', load: () => import('../episodes/rf22.js'), told: INDEX };
