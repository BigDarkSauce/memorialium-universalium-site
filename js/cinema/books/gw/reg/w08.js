/** Registration of station w08, "All at once" (owned by its film builder; see ../../gw.js). */
import { INDEX } from '../episodes/w08-play.js';

export const REG = Object.freeze({ episode: 'w08', load: () => import('../episodes/w08.js'), told: INDEX });
