/** Registration of station w12 (owned by its film builder; see ../../gw.js): The same sapling in two woods. */
import { INDEX } from '../episodes/w12-play.js';

export const REG = Object.freeze({ episode: 'w12', load: () => import('../episodes/w12.js'), told: INDEX });
