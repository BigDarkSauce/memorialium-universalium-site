/**
 * Registration of station rf12 (owned by its film builder; see ../../cmrbf.js): Diffusion, filling-in and Turing patterns.
 * The film is ../episodes/rf12.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf12-play.js';

export const REG = { episode: 'rf12', load: () => import('../episodes/rf12.js'), told: INDEX };
