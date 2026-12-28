/** Registration of station w09, "The brake from the side" (owned by its film builder; see ../../gw.js). */
import { INDEX } from '../episodes/w09-play.js';

export const REG = Object.freeze({ episode: 'w09', load: () => import('../episodes/w09.js'), told: INDEX });
