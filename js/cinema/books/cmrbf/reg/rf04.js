/**
 * Registration of station rf04 (owned by its film builder; see ../../cmrbf.js): First-order differential equations: approach and decay.
 * The film is ../episodes/rf04.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf04-play.js';

export const REG = { episode: 'rf04', load: () => import('../episodes/rf04.js'), told: INDEX };
