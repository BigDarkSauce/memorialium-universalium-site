/** Film w11 (book gw): every number it shows, computed from js/core/gw/bubbles.js and competition.js. Settings of the field (leak .2, room 1, starts) are ours. */
import * as U from '../../../../core/gw/bubbles.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { U };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^0\./, '.'); };
export const A = 0.2; export const B = 1;

// ---- soap on the pipe: sizes are volumes; all the air together would make one ball of radius WHOLE ---------------------------------------
export const RIM = 0.3; export const WHOLE = 0.9; export const AIR = U.ballVolume(WHOLE); export const SHARES = Object.freeze([0.4, 0.6]);
const press = (v) => U.capPressure(v, RIM);
export const FLOW_T = 3;
const flows = [SHARES.map((s) => s * AIR)]; for (let i = 0; i < 150; i += 1) flows.push(U.passAir(flows[i], FLOW_T / 150, press));
/** The two volumes after a flow of time t. */
export const soapAt = (t) => { const s = (Math.min(FLOW_T, Math.max(0, t)) / FLOW_T) * 150; const i = Math.min(149, Math.floor(s)); return flows[i].map((v, c) => v + (flows[i + 1][c] - v) * (s - i)); };
export const REST = U.restOf(AIR, RIM);
export const PRESS = flows[0].map(press); // both at the start
export const HARDER = PRESS[0] / PRESS[1];

// ---- the field ---------------------------------------------------------------------------------------------------------------------------
export const START = Object.freeze([0.24, 0.36]);
export const SKINS = Object.freeze(['rising', 'level', 'falling']);
export const LAW = Object.freeze(Object.fromEntries(SKINS.map((k) => [k, Object.freeze({ A, B, f: U.SIGNALS[k] })])));
export const LONG = 60;
export const RUNS = Object.freeze(Object.fromEntries(SKINS.map((k) => [k, U.trace(START, LONG, LAW[k])])));
export const LEDGER = U.ledger(START, LAW.rising);
export const [LOW, HIGH] = U.aloneRests(A, B);
export const hill = (x) => x * (B - x); // what a cell alone with the squared signal gains per unit, less its own filling up
export const ALONE = Object.freeze([0.27, 0.28].map((s) => U.trace([s], 80, LAW.rising)));
export const CROWD = U.trace([0.15, 0.15], 60, LAW.rising); export const CROWD_LEDGER = U.ledger([0.15, 0.15], LAW.rising);
export const ONTO = Object.freeze([U.trace([0.32], 60, LAW.rising), U.trace([0.95], 60, LAW.rising)]);

// ---- rubber ------------------------------------------------------------------------------------------------------------------------------
export const TURNS = U.balloonTurns();

// ---- the hold ----------------------------------------------------------------------------------------------------------------------------
export const HOLD_T = 200; const cache = new Map();
export const HOLD_SKINS = Object.freeze(['falling', 'level', 'rising']);
export function holdRun({ skin, left, right }) { const key = `${skin}|${left}|${right}`; if (!cache.has(key)) cache.set(key, U.trace([left, right], HOLD_T, LAW[HOLD_SKINS[Math.round(skin)]], 400)); return cache.get(key); }
/** 0 none is left, 1 one is left, 2 two unequal, 3 two equal. */
export function endOf(x) { const alive = x.filter((v) => v > 0.005); if (alive.length < 2) return alive.length; return Math.abs(x[0] - x[1]) < 0.005 ? 3 : 2; }
