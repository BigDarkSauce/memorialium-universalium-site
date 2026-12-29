/** Registration of station w15 (owned by its film builder; see ../../gw.js): Four boats and a walker on the quay. */
import { INDEX } from '../episodes/w15-play.js';

export const REG = Object.freeze({ episode: 'w15', load: () => import('../episodes/w15.js'), told: INDEX });
