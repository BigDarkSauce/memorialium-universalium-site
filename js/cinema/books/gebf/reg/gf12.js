/**
 * Registration of station gf12 (owned by its film builder; see ../../gebf.js): Automata, grammars and the stack.
 * The film is ../episodes/gf12.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf12-play.js';

export const REG = { episode: 'gf12', load: () => import('../episodes/gf12.js'), told: INDEX };
