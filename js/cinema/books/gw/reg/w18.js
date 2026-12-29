/** Registration of station w18 (owned by its film builder; see ../../gw.js): The oil lamp that is early, then late again. */
import { INDEX } from '../episodes/w18-play.js';

export const REG = Object.freeze({ episode: 'w18', load: () => import('../episodes/w18.js'), told: INDEX });
