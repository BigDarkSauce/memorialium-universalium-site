// The encounter types (note 32 4.2), one file each, behind one machine (_machine.js).
import { briefOf as briefWith, startOf, stepOf } from './_machine.js';
import inspect from './inspect.js';
import predict from './predict.js';
import trace from './trace.js';
import build from './build.js';
import transfer from './transfer.js';
import repair from './repair.js';
import orient from './orient.js';
import camp from './camp.js';
import boss from './boss.js';

export const ENCOUNTERS = Object.freeze({ inspect, predict, trace, build, transfer, repair, orient, camp, boss });
export { PHASES, rightShare, verdict } from './_machine.js';

const typeOf = (kind) => {
  if (!Object.hasOwn(ENCOUNTERS, kind)) throw new RangeError(`no encounter of kind "${kind}"`);
  return ENCOUNTERS[kind];
};

export const briefOf = (node) => briefWith(node, typeOf(node.kind));
export const startEncounter = (node) => startOf(node, typeOf(node.kind));
export const stepEncounter = (state, action) => stepOf(state, action, typeOf(state.kind));
