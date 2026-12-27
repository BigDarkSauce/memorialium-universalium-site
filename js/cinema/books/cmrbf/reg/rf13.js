/**
 * Registration of station rf13 (owned by its film builder; see ../../cmrbf.js): Competition: shunting, normalisation and winner-take-all.
 * The film is ../episodes/rf13.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf13-play.js';

export const REG = { episode: 'rf13', load: () => import('../episodes/rf13.js'), told: INDEX };
