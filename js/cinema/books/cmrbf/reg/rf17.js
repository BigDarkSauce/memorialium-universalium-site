/**
 * Registration of station rf17 (owned by its film builder; see ../../cmrbf.js): Waves, Fourier analysis and filters.
 * The film is ../episodes/rf17.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf17-play.js';

export const REG = { episode: 'rf17', load: () => import('../episodes/rf17.js'), told: INDEX };
