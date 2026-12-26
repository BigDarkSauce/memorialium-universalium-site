/**
 * Pattern C1: the plate kinds. A kind is a module with the same exports (see dialogue.js, miu-tree.js):
 *   KIND, check(plate) -> messages, steps(plate), answer(plate, ask), test(plate, ask, value), order(plate, ask, values),
 *   facts(plate) -> numbers it computes, draw(plate, { step, lang, compact, hide, show }) -> { w, h, objects }
 * Every kind of the GEB course is registered here from the start, then the cmrb kinds; a kind not built yet is a stub its check refuses.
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
// Conscious Mind, Resonant Brain (book cmrb): kinds computed by js/core/cmrb, drawn from one view (cmrb-view.js).
import * as shunting from './shunting.js';
import * as gate from './gate.js';
import * as serial from './serial.js';
import * as signalStore from './signal-store.js';
import * as wmGradient from './wm-gradient.js';
import * as dipole from './dipole.js';
import * as conditioning from './conditioning.js';
import * as derivation from './derivation.js';

export const KINDS = Object.freeze(Object.fromEntries([dialogue, miuTree, miuChain, miuArith, tiling, theoremSet, rtn, canon, godelCode, quine, tribar, diagonal, machine, automaton, geometryKind, truthTable, tntKind, loopsKind, geneticKind, shunting, gate, serial, signalStore, wmGradient, dipole, conditioning, derivation].map((k) => [k.KIND, k])));
