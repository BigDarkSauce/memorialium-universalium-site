/**
 * Registration of station rf01 (owned by its film builder; see ../../cmrbf.js): Functions and the shapes a brain uses.
 * The film is ../episodes/rf01.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf01-play.js';

export const REG = { episode: 'rf01', load: () => import('../episodes/rf01.js'), told: INDEX };
