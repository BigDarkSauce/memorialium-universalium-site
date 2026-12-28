/**
 * Registration of station rf21 (owned by its film builder; see ../../cmrbf.js): Learning rules and why they converge.
 * The film is ../episodes/rf21.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf21-play.js';

export const REG = { episode: 'rf21', load: () => import('../episodes/rf21.js'), told: INDEX };
