/**
 * Registration of station rf18 (owned by its film builder; see ../../cmrbf.js): The membrane: ions, potentials and the membrane equation.
 * The film is ../episodes/rf18.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf18-play.js';

export const REG = { episode: 'rf18', load: () => import('../episodes/rf18.js'), told: INDEX };
