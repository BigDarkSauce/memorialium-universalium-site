/** Film w18 (book gw): every number it shows, computed from js/core/gw/lamp.js. The strong flash, the plain lamp and the even pump are ours. */
import * as L from '../../../../core/gw/lamp.js';
import { steady, yAt } from '../../../../core/cmrb/gate.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { L };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^(-?)0\./, '$1.'); };
export const whole = (v) => fmt(v, 0);
export const listOf = (a) => a.map(whole).join(', ');

// ---- the plain lamp: the pump at the pace .5, the wick turned from .5 to 2 --------------------------------------------------------------------
export const LAW = Object.freeze({ A: 0.5, B: 1 }); export const WICKS = Object.freeze([0.5, 2]);
export const RESTS = Object.freeze(WICKS.map((S) => Object.freeze(steady(S, LAW))));
/** The oil t seconds after the wick was turned up. */
export const oilAfter = (t) => (t <= 0 ? RESTS[0].y : yAt(t, WICKS[1], RESTS[0].y, LAW));
export const LEAP = WICKS[1] * RESTS[0].y;

// ---- one strong flash in the dark, the pump even -----------------------------------------------------------------------------------------------
export const P = L.TEN.two;                      // the lamp of the six rooms: the second model, its light-driven part ten times stronger
export const STRONG = L.flash(0, P, { pump: 'even', J: 30, h: 2.5e-4 });
export const WICKTOP = L.shown(L.topOf(P.g)); export const FLAMETOP = L.shown(STRONG.top.t);
const share = (key, t, d = 5e-4) => (100 * (L.at(STRONG, key, t + d) - L.at(STRONG, key, t - d))) / (2 * d * 1000) / L.at(STRONG, key, t);
/** At the flame's top: per cent a millisecond the wick gains, and the oil loses. */
export const GAIN = share('S', STRONG.top.t); export const LOSS = -share('z', STRONG.top.t);

// ---- six rooms, three pumps ----------------------------------------------------------------------------------------------------------------------
const FINE = { h: 2.5e-4 };
export const ROOMS = L.ROOMS;
export const RUNS = Object.freeze(Object.fromEntries(['even', 'flash', 'room'].map((pump) => [pump, Object.freeze(ROOMS.map((l) => L.flash(L.roomOf(l, P), P, { pump, ...FINE })))])));
export const PEAKS = Object.freeze(Object.fromEntries(Object.entries(RUNS).map(([k, r]) => [k, Object.freeze(r.map((q) => L.shown(q.top.t)))])));
/** Read by eye in the paper's drawing of the turtle cones of Baylor and Hodgkin (1974): brightness, ms. */
export const TURTLE = Object.freeze([[3.26, 95], [5.79, 54], [6.35, 58]].map(Object.freeze));

// ---- the brightest room, taken apart ---------------------------------------------------------------------------------------------------------------
export const BRIGHT = RUNS.flash[5];
export const TOPS = Object.freeze(Object.fromEntries(['give', 'come', 'sum'].map((k) => [k, L.shown(L.topBy((t) => L.parts(BRIGHT, t)[k]))])));

// ---- the two models, printed and with the factor ten ---------------------------------------------------------------------------------------------------
export const MODELS = Object.freeze(['one', 'two'].map((k) => { const printed = L.times(L.PRINTED[k], FINE); const ten = L.times(L.TEN[k], FINE); const drawn = L.DRAWN[k]; return Object.freeze({ k, printed, ten, drawn, miss: L.miss(printed, drawn), missTen: L.miss(ten, drawn), worst: Math.max(...printed.map((v, i) => Math.abs(v - drawn[i]))) }); }));

// ---- the hold --------------------------------------------------------------------------------------------------------------------------------------------
const cache = new Map(); export const STEP = 0.5;
export const holdRun = (room, rod) => { const k = `${room.toFixed(1)}|${rod}`; if (!cache.has(k)) cache.set(k, L.flash(L.roomOf(room, P), P, { pump: rod ? 'flash' : 'even', ...FINE })); return cache.get(k); };
export const holdPeak = (room, rod) => L.shown(holdRun(room, rod).top.t);
/** Later than in the room half a step dimmer, with the same pump? */
export const later = ({ room, rod }) => holdPeak(room, rod) > holdPeak(room - STEP, rod);
