/**
 * The sets of film gf01's first five scenes (sorts, stencil, mill, layers, cups) for the shared dive kit. Every string and
 * number drawn comes from js/core/gebf/formal.js or gf01-cinema.js; motion is a closed form of scene time.
 */
import { MIU, apply, successors, layers, checkDerivation, countStrings, countStringsBetween, residueTable, system } from '../../../../core/gebf/formal.js';
import { ruleEffects, effectText, countI } from '../../../../core/gebf/gf01-cinema.js';
import { set, lab, win, txt, slate, sorts, sortX, frame, typeCase, mill, tablet, cups, cupCentre, pebbleAt, pebble, clamp01, CUP_R } from './gf01-kit.js';
import { words, afloat, legs, post, plinth, shelf, standingMill } from './gf04-kit.js';
import { floor } from './gf02-kit.js';

// ---- how things stand (shared by both set files) ------------------------------------------------------------------------------
export { words, afloat, legs, post, plinth, shelf, standingMill, floor };
/** Give every piece of one object ids of one group (`${id}-k`), so the checks see one object, not its parts against each other. */
export const one = (id, pieces) => pieces.map((p, k) => ({ ...p, id: `${id}-${k}` }));
/** The three stone cups, each on a slim stone stem behind its pebble's path (a goblet's stem under its tilted bowl). */
export function standingCups(id, c, o = {}) {
  const R = o.R ?? CUP_R; const z = c[2] - 0.2;
  return [...cups(c, o), ...[0, 1, 2].map((k) => { const p = cupCentre(c, k, R); return post(`${id}${k}`, [p[0], p[1] - 0.08, z], { material: 'stone', thick: 0.07, over: 0, ...(o.from !== undefined ? { from: o.from } : {}) }); })];
}
/** The pebble: resting in a cup it stands; between cups it is in the air on purpose. */
export function hopPebble(pt, c, o = {}) {
  const R = o.R ?? CUP_R; const rest = [0, 1, 2].some((k) => { const q = cupCentre(c, k, R); return Math.hypot(pt[0] - q[0], pt[1] - q[1] - 0.1, pt[2] - q[2] - 0.12) < 0.02; });
  return { ...pebble(pt, o), ...(rest ? {} : { float: 'the invariant pebble in mid-hop from one cup to the next' }) };
}
/** A strike through words that are not allowed: a mark on the caption, not a thing. */
export const strikeMark = (p) => ({ ...p, float: 'a strike through refused words, part of the caption', strikes: 'a rust stroke that crosses the word out; the word stays readable under it' });

export const EFFECTS = Object.freeze(ruleEffects(MIU));
export const TABLE = Object.freeze(residueTable(EFFECTS.map(({ add, mul }) => (mul !== undefined ? { mul } : { add })), 3));
export const CHAIN = Object.freeze(['MI', 2, 'MII', 2, 'MIIII', 1, 'MIIIIU']);
export const CHECK = checkDerivation(MIU, CHAIN);
/** MI then MIII is no derivation: no rule takes MI to MIII in one step. */
export const BAD_STEP = !successors(MIU, 'MI').some((x) => x.result === 'MIII');
export const LAYERS = Object.freeze(layers(MIU, 4));
/** A vague rule cannot even be written as a schema: formal.js refuses a variable that appears only on the right. */
export function vagueRefused() {
  try { system({ alphabet: 'MIU', axioms: ['MI'], rules: [{ from: 'Mx', to: 'Mxy' }] }); return false; } catch { return true; }
}

// ---- sorts: the type case, a line in the composing stick, the counts ---------------------------------------------------------
const NS = [1, 2, 3, 4];
export const COUNTS = Object.freeze(NS.map((n) => countStrings(3, n)));
export const TOTAL = countStringsBetween(3, 1, 4);
const sortsScene = set('so', () => [
  floor('so-floor'),
  ...one('so-case', typeCase([-2.7, 1.0, 0], { from: 0 })),
  ...legs('so-cleg', [-2.7, 1.0, -0.12], 3.85, 1.35, { d: 0.14, from: 0 }),
  { id: 'so-stick', kind: 'slab', material: 'brass', channel: 2, pos: [-2.7, -1.05, 0], size: [3.2, 0.14, 0.34], g: 120, from: 1 },
  plinth('so-pl', -2.7, -1.12, { w: 2.4, d: 0.3, from: 1 }),
  ...one('so-row', sorts([-2.7, -0.72, 0.05], 'MIIU', { from: 1 })),
  ...words([2.5, 1.55, 0], ['alphabet  {M, I, U}', 'string    MIIU', `|MIIU| = ${'MIIU'.length}`, 'MI · UU = MIUU'], { h: 0.22, froms: [0, 1, 1, 1], from: 0 }),
  ...words([2.5, -0.35, 0], [`length  ${NS.join('    ')}`, `count   ${COUNTS.join('   ')}`, `in all  ${TOTAL}`], { h: 0.22, from: 2 }),
  txt('MAU', [1.7, -1.55, 0.2], { h: 0.3, ink: 'rust', from: 3 }),
  strikeMark({ kind: 'bar', material: 'rust', channel: 2, a: [1.2, -1.75, 0.3], b: [2.2, -1.35, 0.3], thick: 0.03, g: 30, from: 3 }),
  ...afloat(one('so-eps', frame([4.1, -1.55, 0], 0.42, 0.42, { mat: 'chalk', thick: 0.015, from: 3 })), 'the outline of a sort that cannot exist: the empty string'),
  txt('ε', [4.1, -1.12, 0.2], { h: 0.26, ink: 'chalk', from: 3 }),
], (l, end) => [
  lab('case', 'the alphabet: three compartments', [-2.7, 1.95, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 12.0, 12.5) }),
  lab('stick', 'a string: one row of sorts', [-2.7, -1.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.6, 9.2, 12.0, 12.5) }),
  lab('cnt', `3^n strings of length n (${TOTAL} for n = 1..4)`, [2.5, 0.55, 0.3], { tone: 'light', size: 'xs', alpha: end(16.8) }),
  lab('mau', 'not a string: no A in the case', [1.7, -2.0, 0.3], { tone: 'ember', size: 'xs', alpha: end(23.2) }),
  lab('eps', 'ε: the empty string, no sort', [4.2, -2.3, 0.3], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// ---- stencil: the four rules, the stencil xI on MIII, the three results ------------------------------------------------------
export const MIII = 'MIII';
export const STEPS = Object.freeze(successors(MIU, MIII));
export const RULE4 = apply(MIU, MIII, 4).length;
const SX = 1.4; const SY = 1.15;
const stencilScene = set('st', (l) => {
  const slide = clamp01((l - 8.2) / 1.6); // the stencil slides in from the left and clicks where it fits
  const dx = (1 - slide) * -1.4;
  const xc = (sortX(SX, 4, 0) + sortX(SX, 4, 2)) / 2;
  return [
    floor('st-floor'),
    ...words([-3.1, 1.15, 0], MIU.rules.map((r) => `${r.name}  ${r.text.replace('->', '→')}`), { h: 0.22, from: 0 }),
    ...one('st-row', sorts([SX, SY, 0], MIII, { from: 0 })),
    ...shelf('st-stick', SX - 1.15, SX + 1.15, SY - 0.21, { z: -0.1, d: 0.3, from: 0 }),
    ...one('st-sten', [...frame([xc + dx, SY, 0.12], 3 * 0.47 + 0.06, 0.56, { from: 1 }), ...frame([sortX(SX, 4, 3) + dx, SY, 0.12], 0.5, 0.56, { from: 1 })]),
    txt('x', [xc + dx, SY + 0.55, 0.3], { h: 0.26, ink: 'brass', from: 1 }),
    txt('I', [sortX(SX, 4, 3) + dx, SY + 0.55, 0.3], { h: 0.26, ink: 'brass', from: 1 }),
    ...words([SX, -0.75, 0.15], [...STEPS.map((s) => `rule ${s.rule}:  ${s.result}`), `rule 4:  ${RULE4 ? 'applies' : 'does not apply'}`], { h: 0.22, froms: [2, 2, 2, 2], from: 2 }),
    ...words([-3.1, -1.2, 0], ['double anything that looks long'], { h: 0.2, ink: 'rust', from: 3 }),
    strikeMark({ kind: 'bar', material: 'rust', channel: 2, a: [-5.0, -1.45, 0.35], b: [-1.2, -0.95, 0.35], thick: 0.03, g: 30, from: 3 }),
  ];
}, (l, end) => [
  lab('fit', `fits: x = MII`, [SX - 0.3, SY - 0.55, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.4, 19.4, 19.9) }),
  lab('r4', 'no UU in MIII', [SX, -1.95, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 15.8, 16.4, 19.4, 19.9) }),
  lab('vag', 'refused: no letter-by-letter test', [-3.1, -1.75, 0.3], { tone: 'ember', size: 'xs', alpha: end(19.6) }),
]);

// ---- mill: the wheel presses the derivation into wax -----------------------------------------------------------------------
const lineOf = (i) => (i === 0 ? `1  ${CHAIN[0]}       axiom` : `${i + 1}  ${CHAIN[2 * i].padEnd(8)} rule ${CHAIN[2 * i - 1]}`);
const millScene = set('mi', (l) => [
  floor('mi-floor'),
  ...one('mi-mill', standingMill([-3.5, 0.3, 0], l, { from: 0 })),
  { id: 'mi-arm', kind: 'bar', material: 'iron', channel: 1, a: [-2.32, 0.3, 0], b: [-1.1, 0.9, 0], thick: 0.05, g: 30, from: 0 },
  ...one('mi-tab', tablet([0.9, 0.55, 0], [0, 1, 2, 3].map(lineOf), { h: 0.24, froms: [0, 1, 2, 3], from: 0, w: 4.0, align: 'left' })),
  ...legs('mi-tleg', [0.9, 0.55, 0], 4.0, 1.89, { d: 0.14, from: 0 }),
  ...words([0.9, -1.25, 0.1], [`MI → MIII:  ${BAD_STEP ? 'no rule makes this step' : 'allowed'}`], { h: 0.2, ink: 'chalk', from: 4 }),
], (l, end) => [
  lab('ok', CHECK.ok ? `checked: ${CHECK.steps} steps, all legal` : 'refused', [0.9, 2.05, 0.3], { tone: 'gold', size: 'xs', alpha: end(15.0) }),
  lab('thm', 'the last line: a theorem', [3.4, 0.1 - 0.24 * 1.6 * 1.5, 0.3], { tone: 'gold', size: 'xs', alpha: end(18.2) }),
  lab('race', 'the millrace: rules apply wherever they match', [-3.5, -1.55, 0.4], { tone: 'light', size: 'xs', alpha: end(4.6) }),
]);

// ---- layers: the strips the mill presses, layer by layer ------------------------------------------------------------------
export const SIZES = Object.freeze(LAYERS.map((x) => x.length));
const rowOf = (k) => (k < 4 ? `${k}  ${LAYERS[k].join('  ')}` : `${k}  (${SIZES[k]} strings)`);
const layersScene = set('la', (l) => [
  floor('la-floor'),
  ...one('la-tab', tablet([-1.2, 0.7, 0], [0, 1, 2, 3, 4].map(rowOf), { h: 0.2, from: 0, w: 6.4, align: 'left' })),
  ...legs('la-tleg', [-1.2, 0.7, 0], 6.4, 1.95, { d: 0.14, from: 0 }),
  ...words([4.0, 1.1, 0], [`${SIZES.join(' + ')}`, `= ${SIZES.reduce((a, b) => a + b, 0)}`], { h: 0.22, from: 1 }),
  ...one('la-mill', standingMill([4.0, -0.55, 0], l, { from: 0, r: 0.55 })),
  ...words([-0.9, -1.35, 0.2], ['MU is not a theorem'], { h: 0.24, from: 3 }),
], (l, end) => [
  lab('miu2', 'MIIII → MIU by rule 3: MIU again, already in layer 1', [-0.9, -0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 14.8, 15.4, 18.0, 18.5) }),
  lab('out', 'a statement about MIU, not an MIU string', [-0.9, -1.9, 0.3], { tone: 'light', size: 'xs', alpha: end(21.0) }),
  lab('cl', 'no clock: a theorem is any strip that could exist', [4.0, 0.2, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 18.2, 18.8, 19.8, 20.3) }),
]);

// ---- cups: the rules' effects on #I and on its remainder -------------------------------------------------------------------
export const CUPS_C = Object.freeze([0.5, 0.15, 0]);
/** Where the cups scene's pebble is at scene time l: cup 1, hops 1 → 2 → 1 under doubling, trembles in place under −3. */
export function cupsPebble(l) {
  if (l < 11.6) return pebbleAt(CUPS_C, 1, 1, 0);
  if (l < 13.0) return pebbleAt(CUPS_C, 1, TABLE[1][1], (l - 11.6) / 1.2);
  if (l < 14.6) return pebbleAt(CUPS_C, TABLE[1][1], TABLE[TABLE[1][1]][1], (l - 13.0) / 1.2);
  const r = TABLE[TABLE[1][1]][1];
  if (l < 17.6) return pebbleAt(CUPS_C, r, TABLE[r][2], ((l - 14.8) % 1.4) / 1.4);
  return pebbleAt(CUPS_C, r, r, 0);
}
const cupsScene = set('cu', (l) => [
  floor('cu-floor'),
  ...words([-2.7, 0.8, 0], ['rule   #I', ...EFFECTS.map((e) => `  ${e.rule}    ${effectText(e)}`)], { h: 0.24, from: 0, align: 'left' }),
  ...standingCups('cu-stem', CUPS_C, { from: 1, shade: [0] }),
  { ...hopPebble(cupsPebble(l), CUPS_C, { from: 1 }), id: 'cu-pebble' },
  ...words([3.5, 0.4, 0], ['r\\rule 1 2 3 4', ...TABLE.map((row, r) => `  ${r}    ${row.join(' ')}`)], { h: 0.24, from: 2 }),
  { kind: 'cloud', material: 'shadow', body: false, g: 220, k: 0.5, from: 1, points: (j) => { const c = cupCentre(CUPS_C, 0); const u = (j * 0.618034) % 1; const a = j * 2.4; return [c[0] + 0.3 * Math.sqrt(u) * Math.cos(a), c[1] + 0.12 + 0.25 * ((j * 0.7548777) % 1), c[2] + 0.3 * Math.sqrt(u) * Math.sin(a)]; } },
], (l, end) => [
  lab('r', `#I mod 3 of MI = ${countI('MI') % 3}`, [CUPS_C[0], CUPS_C[1] + 1.55, 0.4], { tone: 'gold', size: 'xs', alpha: end(25.6) }),
  lab('dbl', 'doubling: 1 → 2, 2 → 1', [CUPS_C[0] + 1.5, CUPS_C[1] - 1.2, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 11.4, 12.0, 27, 28) }),
  lab('c0', 'cup 0: only from cup 0', [CUPS_C[0], CUPS_C[1] + 1.95, 0.4], { tone: 'ember', size: 'xs', alpha: end(18.8) }),
]);

export const SETS_A = Object.freeze({ sorts: sortsScene, stencil: stencilScene, mill: millScene, layers: layersScene, cups: cupsScene });
