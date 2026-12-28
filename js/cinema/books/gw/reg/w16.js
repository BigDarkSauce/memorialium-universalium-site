/** Registration of station w16 (owned by its film builder; see ../../gw.js): Three crusts on one reef stone. */
import { INDEX } from '../episodes/w16-play.js';

export const REG = Object.freeze({ episode: 'w16', load: () => import('../episodes/w16.js'), told: INDEX });
