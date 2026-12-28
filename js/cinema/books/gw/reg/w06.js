/** Registration of station w06, "The weakest span" (owned by its film builder; see ../../gw.js). */
import { INDEX } from '../episodes/w06-play.js';

export const REG = Object.freeze({ episode: 'w06', load: () => import('../episodes/w06.js'), told: INDEX });
