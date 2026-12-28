/** Registration of station w10, "The second floor" (owned by its film builder; see ../../gw.js). */
import { INDEX } from '../episodes/w10-play.js';

export const REG = Object.freeze({ episode: 'w10', load: () => import('../episodes/w10.js'), told: INDEX });
