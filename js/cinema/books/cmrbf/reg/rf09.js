/**
 * Registration of station rf09 (owned by its film builder; see ../../cmrbf.js): Energy, Lyapunov functions and the Cohen-Grossberg theorem.
 * The film is ../episodes/rf09.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf09-play.js';

export const REG = { episode: 'rf09', load: () => import('../episodes/rf09.js'), told: INDEX };
