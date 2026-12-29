/** Registration of station w20 (owned by its film builder; see ../../gw.js): Two brushes, one beat. */
import { INDEX } from '../episodes/w20-play.js';

export const REG = Object.freeze({ episode: 'w20', load: () => import('../episodes/w20.js'), told: INDEX });
