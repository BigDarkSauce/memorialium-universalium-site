/**
 * Pattern C1: the plate kinds. A kind is a module with the same exports (see dialogue.js, miu-tree.js):
 *   KIND, check(plate) -> messages, steps(plate), answer(plate, ask), test(plate, ask, value), order(plate, ask, values),
 *   facts(plate) -> numbers it computes, draw(plate, { step, lang, compact, hide, show }) -> { w, h, objects }
 * Every kind of the GEB course is registered here from the start; a kind not built yet is a stub its check refuses.
 */
import * as dialogue from './dialogue.js';
import * as miuTree from './miu-tree.js';
import * as miuChain from './miu-chain.js';
import * as miuArith from './miu-arith.js';
import * as tiling from './tiling.js';
import * as theoremSet from './theorem-set.js';
import * as rtn from './rtn.js';
import * as canon from './canon.js';
import * as godelCode from './godel-code.js';
import * as quine from './quine.js';
import * as tribar from './tribar.js';
import * as diagonal from './diagonal.js';
import * as machine from './machine.js';
import * as automaton from './automaton.js';
import * as geometryKind from './geometry.js';
import * as truthTable from './truth-table.js';
import * as tntKind from './tnt.js';
import * as loopsKind from './loops.js';
import * as geneticKind from './genetic.js';

export const KINDS = Object.freeze(Object.fromEntries([dialogue, miuTree, miuChain, miuArith, tiling, theoremSet, rtn, canon, godelCode, quine, tribar, diagonal, machine, automaton, geometryKind, truthTable, tntKind, loopsKind, geneticKind].map((k) => [k.KIND, k])));
