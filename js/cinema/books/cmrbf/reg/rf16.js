/**
 * Registration of station rf16 (owned by its film builder; see ../../cmrbf.js): Psychophysics: thresholds, Weber, Fechner and contrast.
 * The film is ../episodes/rf16.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf16-play.js';

export const REG = { episode: 'rf16', load: () => import('../episodes/rf16.js'), told: INDEX };
