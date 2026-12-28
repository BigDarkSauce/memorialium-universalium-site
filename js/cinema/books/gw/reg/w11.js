/** Registration of station w11 (owned by its film builder; see ../../gw.js): Two bubbles on one pipe. */
import { INDEX } from '../episodes/w11-play.js';

export const REG = Object.freeze({ episode: 'w11', load: () => import('../episodes/w11.js'), told: INDEX });
