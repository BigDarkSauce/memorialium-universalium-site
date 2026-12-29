/**
 * Registration of station gf23 (owned by its film builder; see ../../gebf.js): Isometries, tilings and the seventeen wallpaper groups.
 * The film is ../episodes/gf23.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf23-play.js';

export const REG = { episode: 'gf23', load: () => import('../episodes/gf23.js'), told: INDEX };
