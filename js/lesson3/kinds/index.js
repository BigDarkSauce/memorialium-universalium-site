/**
 * Every plate kind of pattern C1 (js/arche/c1-plates/kinds) and the module that builds its set in the lesson room.
 * A kind module: make(kit) -> { form, bodies, labels, camera, focus, cue } (see diagonal.js).
 */
import placeholder from './placeholder.js';
import diagonal from './diagonal.js';
import dialogue from './dialogue.js';
import automaton from './automaton.js';
import canon from './canon.js';
import genetic from './genetic.js';
import geometry from './geometry.js';
import godelCode from './godel-code.js';
import loops from './loops.js';
import machine from './machine.js';
import miuArith from './miu-arith.js';
import miuChain from './miu-chain.js';
import miuTree from './miu-tree.js';
import quine from './quine.js';
import rtn from './rtn.js';
import theoremSet from './theorem-set.js';
import tiling from './tiling.js';
import tnt from './tnt.js';
import tribar from './tribar.js';
import truthTable from './truth-table.js';
// Conscious Mind, Resonant Brain (book cmrb): one shared set for every computed view (cmrb-view.js).
import shunting from './shunting.js';
import gate from './gate.js';
import serial from './serial.js';
import signalStore from './signal-store.js';
import wmGradient from './wm-gradient.js';
import dipole from './dipole.js';
import conditioning from './conditioning.js';
import derivation from './derivation.js';

export const KINDS = Object.freeze({ placeholder, 'diagonal': diagonal, 'dialogue': dialogue, 'automaton': automaton, 'canon': canon, 'genetic': genetic, 'geometry': geometry, 'godel-code': godelCode, 'loops': loops, 'machine': machine, 'miu-arith': miuArith, 'miu-chain': miuChain, 'miu-tree': miuTree, 'quine': quine, 'rtn': rtn, 'theorem-set': theoremSet, 'tiling': tiling, 'tnt': tnt, 'tribar': tribar, 'truth-table': truthTable, shunting, gate, serial, 'signal-store': signalStore, 'wm-gradient': wmGradient, dipole, conditioning, derivation });
