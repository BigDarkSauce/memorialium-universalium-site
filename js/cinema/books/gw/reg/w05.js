/** Registration of station w05 (owned by its film builder; see ../../gw.js): Five walkers in the snow. */
import { INDEX } from '../episodes/w05-play.js';

export const REG = Object.freeze({ episode: 'w05', load: () => import('../episodes/w05.js'), told: INDEX });
