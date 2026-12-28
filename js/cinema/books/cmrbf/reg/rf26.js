/**
 * Registration of station rf26 (owned by its film builder; see ../../cmrbf.js): Brain systems: emotion, reward, timing and space.
 * The film is ../episodes/rf26.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf26-play.js';

export const REG = { episode: 'rf26', load: () => import('../episodes/rf26.js'), told: INDEX };
