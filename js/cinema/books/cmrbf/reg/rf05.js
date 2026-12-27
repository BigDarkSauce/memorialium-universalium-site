/**
 * Registration of station rf05 (owned by its film builder; see ../../cmrbf.js): Simulating change: Euler, Runge-Kutta and the stable step.
 * The film is ../episodes/rf05.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf05-play.js';

export const REG = { episode: 'rf05', load: () => import('../episodes/rf05.js'), told: INDEX };
