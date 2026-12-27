/**
 * Registration of station rf08 (owned by its film builder; see ../../cmrbf.js): Systems of equations and the phase plane.
 * The film is ../episodes/rf08.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf08-play.js';

export const REG = { episode: 'rf08', load: () => import('../episodes/rf08.js'), told: INDEX };
