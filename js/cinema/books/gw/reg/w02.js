/** Registration of station w02, "Bells of a stopped tower" (owned by its film builder; see ../../gw.js). */
import { INDEX } from '../episodes/w02-play.js';

export const REG = Object.freeze({ episode: 'w02', load: () => import('../episodes/w02.js'), told: INDEX });
