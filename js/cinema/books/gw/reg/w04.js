/** Registration of station w04 (owned by its film builder; see ../../gw.js): The question that rewrites the answer. */
import { INDEX } from '../episodes/w04-play.js';

export const REG = Object.freeze({ episode: 'w04', load: () => import('../episodes/w04.js'), told: INDEX });
