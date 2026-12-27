/**
 * Registration of station rf20 (owned by its film builder; see ../../cmrbf.js): Synapses, transmitters, habituation and the gated dipole.
 * The film is ../episodes/rf20.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/rf20-play.js';

export const REG = { episode: 'rf20', load: () => import('../episodes/rf20.js'), told: INDEX };
