/**
 * Registration of station rf19 (owned by its film builder; see ../../cmrbf.js): The action potential: Hodgkin and Huxley.
 * The film is ../episodes/rf19.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf19-play.js';

export const REG = { episode: 'rf19', load: () => import('../episodes/rf19.js'), told: INDEX };
