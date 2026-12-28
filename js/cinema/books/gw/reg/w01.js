/** Registration of station w01, "Four ways to wear a rope" (owned by its film builder; see ../../gw.js). */
import { INDEX } from '../episodes/w01-play.js';

export const REG = Object.freeze({ episode: 'w01', load: () => import('../episodes/w01.js'), told: INDEX });
