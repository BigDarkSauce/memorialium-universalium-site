/** Registration of station w03, "Three bowls, no visitor" (owned by its film builder; see ../../gw.js). */
import { INDEX } from '../episodes/w03-play.js';

export const REG = Object.freeze({ episode: 'w03', load: () => import('../episodes/w03.js'), told: INDEX });
