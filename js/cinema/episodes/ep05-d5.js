/**
 * Episode 5, deep dive 5: "Djinns, the crash and the groove" (plan s2.dv6; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the scene "stack". A copper lamp, a silver one and a gold one rise in a column of smoke figures while a brass
 * dial counts one moment: each djinn acts twice as fast as the one below, so the whole tower takes exactly one moment (the
 * times are computed; the study's phase 2 had going up and coming down each sum to one moment, which would make two). GOD
 * expands without ever bottoming out. The typeless wish jams a music box, the System waits in Tumbolia, and restarts with
 * the wrong context. Last, a record's spiral groove: a cadence in G sounds final while the home key C still waits.
 * Every time, chance, grant and cadence on screen is computed (js/core/geb/recursion-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { phoned } from './ep05-play.js'; // a phone frame per caption on every camera key
import { makeForms, on, fade, cam, grain, indexOf, part, P, every, figure } from './ep05-kit.js';
import { fetchOf, foldOf, djinnAt, upTime, expandGod, noGarble, TYPED, grantTyped, typelessFixed, NOTE, cadence, restsAt } from '../../core/geb/recursion-cinema.js';

// ---- lamps and the dial ---------------------------------------------------------------------------------------------------
const CAFE = Object.freeze({ id: 'cafe', kind: 'slab', material: 'stone', channel: 1, tint: '#5a4a3c', pos: [-0.6, -1.75, 0], size: [5.0, 0.2, 2.0] });
const LAMP_Y = [-1.45, 0.2, 1.55, 2.6];
const LAMP_S = [1, 0.62, 0.4, 0.26];
const LAMP_TINT = ['#c27a4a', '#c8ccd4', '#ffd36b', '#fff4c8'];
const LAMP_X = -1.4;
// The copper lamp stands on its foot on the table; the higher lamps are held up by their djinns, drawn in smoke grains.
const HELD = (k) => (k ? { float: 'held up by its djinn, a figure of smoke grains' } : {});
const LAMPS = Object.freeze([0, 1, 2].map((k) => Object.freeze({ id: `lamp${k}`, kind: 'bowl', material: k === 2 ? 'gold' : 'brass', tint: LAMP_TINT[k], channel: 2, pos: [LAMP_X, LAMP_Y[k] + 0.22 * LAMP_S[k], 0], radius: 0.62 * LAMP_S[k], depth: 0.3 * LAMP_S[k], ...HELD(k) })));
const SPOUTS = Object.freeze([0, 1, 2].map((k) => Object.freeze({ id: `spout${k}`, kind: 'bar', material: k === 2 ? 'gold' : 'brass', tint: LAMP_TINT[k], channel: 2, a: [LAMP_X + 0.3 * LAMP_S[k], LAMP_Y[k] + 0.12 * LAMP_S[k], 0], b: [LAMP_X + 0.95 * LAMP_S[k], LAMP_Y[k] + 0.38 * LAMP_S[k], 0], thick: 0.07 * LAMP_S[k], ...HELD(k) })));
const CAFE_TOP = -1.75 + 0.1;
const LAMP_FOOT = Object.freeze({ id: 'lamp0-foot', kind: 'disc', material: 'brass', tint: LAMP_TINT[0], channel: 2, pos: [LAMP_X, (CAFE_TOP + LAMP_Y[0] + 0.22 - 0.3) / 2, 0], radius: 0.22, thick: LAMP_Y[0] + 0.22 - 0.3 - CAFE_TOP, rot: [Math.PI / 2, 0, 0] });
const DIAL_C = [2.3, 0.6, 0];
const DIAL = Object.freeze({ id: 'dial', kind: 'disc', material: 'brass', channel: 1, pos: [DIAL_C[0], DIAL_C[1], -0.1], radius: 1.35, thick: 0.12 });
const COVER = Object.freeze({ id: 'cover', kind: 'lens', material: 'glass', channel: 3, pos: [DIAL_C[0], DIAL_C[1], 0.05], radius: 1.32, thick: 0.06 });
/** The dial stands on two thin iron legs behind it, down to the floor. */
const DIAL_LEGS = Object.freeze([-1, 1].map((k) => Object.freeze({ id: `dial-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', tint: '#4a4440', channel: 1, a: [DIAL_C[0] + k * 0.3, DIAL_C[1] - 0.6, -0.16 - 0.028], b: [DIAL_C[0] + k * 0.3, -1.9, -0.36], thick: 0.025 })));
/** The moment on the dial at local time: the errand runs from 4 s to 16 s of the scene. */
const T0 = 4; const T1 = 16;
const momentAt = (local) => Math.max(0, Math.min(1, (local - T0) / (T1 - T0)));
const HAND = (m) => ({ id: 'hand', kind: 'bar', material: 'iron', channel: 1, a: [DIAL_C[0], DIAL_C[1], 0.02], b: [DIAL_C[0] + 1.1 * Math.sin(2 * Math.PI * m), DIAL_C[1] + 1.1 * Math.cos(2 * Math.PI * m), 0.02], thick: 0.035 });
const TICKS = [0, 1, 2, 3].flatMap((n) => [fetchOf(n)[1], foldOf(n)[0]]).concat([0.5]);
const GOD = (k) => Object.freeze({ id: `god${k}`, kind: 'text', text: expandGod(k), pos: [-0.2, 3.35, 0], height: 0.3, font: 'serif', material: 'chalk', channel: 3 });
const smokeColumn = (count) => Array.from({ length: count }, (_, j) => { const u = grain(j, 101); const y = LAMP_Y[0] + u * 4.6; const w = 0.12 + 0.35 * (1 - u) * grain(j, 102); const a = grain(j, 103) * Math.PI * 2; return [LAMP_X + w * Math.cos(a) + 0.1 * Math.sin(y * 3), y, w * Math.sin(a)]; });

// ---- the music box and Tumbolia ---------------------------------------------------------------------------------------------
const BOX = Object.freeze({ id: 'box', kind: 'slab', material: 'brass', channel: 1, tint: '#8a6a3a', pos: [0, -1.32, -0.2], size: [4.4, 1.06, 1.6] });
const DRUM_Y = -0.45; const DRUM = Object.freeze({ id: 'drum', kind: 'bar', material: 'brass', channel: 2, a: [-1.6, DRUM_Y, 0.1], b: [1.6, DRUM_Y, 0.1], thick: 0.32 });
const COMB = Object.freeze({ id: 'comb', kind: 'grid', material: 'iron', channel: 2, xs: Array.from({ length: 12 }, (_, i) => -1.5 + i * 0.27), ys: [DRUM_Y + 0.36, DRUM_Y + 1.1], z: 0.1, thick: 0.03 });
const PIN_X = Array.from({ length: 11 }, (_, i) => -1.4 + i * 0.27);
const JAM_AT = 7.6;
/** The drum's angle: it turns until the coloured pin meets the comb, then stays locked. */
const drumAngle = (local) => Math.min(local, JAM_AT) * 1.1;
const pins = (ang, red) => PIN_X.map((x, i) => { if ((i === 6) !== red) return null; const a = ang + i * 0.9; return [x, DRUM_Y + 0.34 * Math.cos(a), 0.1 + 0.34 * Math.sin(a)]; }).filter(Boolean);
const RED_PHASE = Math.PI / 2 - 6 * 0.9; // the angle at which pin 6 stands at the top, under the comb
const WISH = Object.freeze({ id: 'wish', kind: 'text', text: 'I wish my wish would not be granted', pos: [0, 2.6, 0], height: 0.26, font: 'serif', material: 'chalk', channel: 3 });

// ---- the record and its groove ---------------------------------------------------------------------------------------------
const REC = Object.freeze({ id: 'record', kind: 'disc', material: 'stone', channel: 1, tint: '#1e1c22', pos: [0, 0.2, -0.2], radius: 3.0, thick: 0.12 });
const spiral = (r0, r1, turns, z = 0.0, n = 260) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; const r = r0 + (r1 - r0) * u; const a = -u * turns * Math.PI * 2 + Math.PI / 2; return [r * Math.cos(a), 0.2 + r * Math.sin(a), z]; });
const GROOVE = Object.freeze({ id: 'groove', kind: 'band', material: 'wax', channel: 2, tint: '#9a90ac', path: spiral(2.8, 0.9, 4.5, 0.0), width: 0.16, twist: 0 });
const LABEL = Object.freeze({ id: 'label', kind: 'disc', material: 'wax', channel: 3, tint: '#a8452e', pos: [0, 0.2, -0.08], radius: 0.7, thick: 0.08 });
const walkersAt = (u) => { const p = spiral(2.8, 0.9, 4.5, 0.12, 200); const k = Math.round(u * 200); return [p[Math.max(0, k - 3)], p[k]]; };
const HOME = 0; const AWAY = 7; // C and G

// ---- forms --------------------------------------------------------------------------------------------------------------------
const SETS = {
  'lamps:god': (b) => { SETS.lamps(b); b.text(GOD(3), 90); },
  lamps: (b) => {
    b.prop(CAFE, 700, { k: 0.5 }); for (const l of LAMPS) b.prop(l, 220, { k: 0.8 }); for (const s of SPOUTS) b.prop(s, 80, { k: 0.8 });
    b.prop(DIAL, 600, { k: 0.5 }); b.prop(COVER, 300, { k: 0.3 });
    b.grains(smokeColumn(900), 'smoke', { k: 0.8 });
    [1, 2, 3].forEach((k) => b.grains(figure([LAMP_X, LAMP_Y[k - 1] + 0.35 * LAMP_S[k - 1], 0], 1.35 * LAMP_S[k - 1], 700, k * 50), 'smoke', { k: 1.8 }));
    b.grains(Array.from({ length: 160 }, (_, j) => [LAMP_X + (grain(j, 104) - 0.5) * 0.08, LAMP_Y[3] + 0.4 + grain(j, 105) * 0.5, 0]), 'starlight', { k: 1.6 });
  },
  ...Object.fromEntries(['box', 'tumbolia', 'restart'].map((k) => [k, (b) => {
    if (k === 'tumbolia') { b.grains(Array.from({ length: 4200 }, (_, j) => [(grain(j, 106) - 0.5) * 9, -2 + grain(j, 107) * 5, (grain(j, 108) - 0.5) * 3]), 'smoke', { k: 0.7 }); b.grains(Array.from({ length: 500 }, (_, j) => [(grain(j, 109) - 0.5) * 8, -1.5 + grain(j, 110) * 4, (grain(j, 111) - 0.5) * 2]), 'ember', { k: 1.4 }); return; }
    b.prop(BOX, 900, { k: 0.5 }); b.prop(DRUM, 400, { k: 0.7 }); b.prop(COMB, 400, { k: 0.7 });
    b.prop({ id: 'pins', kind: 'spheres', material: 'gold', channel: 3, radius: 0.06, points: pins(0, false) }, 300, { k: 1 });
    b.text(WISH, 60);
  }])),
  ...Object.fromEntries([0, 1, 2].map((k) => [`groove:${k}`, (b) => {
    b.prop(REC, 1600, { k: 0.3 }); b.prop(GROOVE, 2400, { k: 0.5 }); b.prop(LABEL, 300, { k: 0.6 });
    const [a, c] = k < 2 ? walkersAt([0.15, 0.85][k]) : [[3.4, -2.0, 0.2], [3.7, -2.0, 0.2]];
    b.grains(figure(a, 0.4, 300), 'salt', { k: 1.3 }); b.grains(figure(c, 0.36, 300, 9), 'sand', { k: 1.3 });
    if (k === 1) b.grains(Array.from({ length: 900 }, (_, j) => { const p = spiral(2.8, 0.9, 4.5, 0.15, 200)[Math.floor(grain(j, 112) * 170)]; return [p[0] + (grain(j, 113) - 0.5) * 0.3, p[1] + (grain(j, 114) - 0.5) * 0.3, 0.15 + grain(j, 115) * 0.4]; }), 'light', { k: 1.2 });
  }])),
};

// ---- the screenplay ---------------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(phoned({
  id: 'ep05d5',
  title: 'Djinns, the crash and the groove',
  scenes: [
    {
      id: 'lamps', dur: 32, title: 'A tower of djinns',
      beats: [
        { at: 0.4, say: 'A wish for more wishes is a wish about wishes: a meta-wish.' },
        { at: 4.4, say: 'The Genie may not grant it, so he asks a Meta-Genie, higher up.' },
        { at: 8.8, say: 'Each djinn calls the next, twice as fast, with a smaller lamp.' },
        { at: 13.2, say: 'The permission comes back down, and the dial stops at one moment.' },
        { at: 17.8, say: 'GOD stands for GOD Over Djinn: it expands, and never bottoms out.', concept: 'bottoming out' },
        { at: 22.8, say: 'In endless links, a slip is near certain somewhere, if slips are independent.' },
        { at: 27.6, say: 'Most slips are harmless, and many cancel out.' },
      ],
      camera: [{ at: 0, ...cam(0.6, 0.8, 11.6, 0.6, 0.4, 8.6) }, { at: 9, ...cam(0.0, 1.6, 10.8, 0.5, 1.0, 8.6) }, { at: 18, ...cam(0.4, 1.4, 11.0, 0.6, 0.8, 8.6) }, { at: 32, ...cam(0.8, 0.8, 11.4, 0.6, 0.5, 8.6) }],
      phone: [[0, [0.3, 0.6, 0], 7.4]],
      shots: [{ at: 0.4, key: 'lamps', dur: 3.2, stagger: 0.6, lift: 0.6 }, { at: 16.6, key: 'lamps:god', dur: 1.6, stagger: 0.3 }],
    },
    {
      id: 'jam', dur: 28, title: 'The System crashes',
      beats: [
        { at: 0.4, say: 'With types lifted, a wish: that this very wish not be granted.' },
        { at: 4.6, say: 'Grant it, and it is denied; deny it, and it is granted.' },
        { at: 9.0, say: 'No answer fits, so the machine stops: the System crashes.' },
        { at: 13.4, say: 'Tumbolia: where dormant programs wait, for no time they can feel.' },
        { at: 18.0, say: 'It restarts, but restores the context wrongly: bars repeat, the print changes.' },
        { at: 23.0, say: 'A typed wish cannot mention itself, so every one has an answer.' },
      ],
      camera: [{ at: 4, ...cam(0, 0.6, 9.4, 0, 0.3, 6.4) }, { at: 12, ...cam(0.4, 0.8, 11.0, 0, 0.3, 7.4) }, { at: 28, ...cam(0.2, 0.8, 9.8, 0, 0.4, 6.6) }],
      phone: [[0, [0.2, 0.3, 0], 6.2]],
      shots: [{ at: 0.4, key: 'box', dur: 2.8, stagger: 0.5, lift: 0.5 }, { at: 10.0, key: 'tumbolia', dur: 2.4, stagger: 0.6, lift: 0.8 }, { at: 17.6, key: 'restart', dur: 2.6, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'groove', dur: 28, title: 'The groove',
      beats: [
        { at: 0.4, say: 'Two tiny walkers in a spiral corridor: the groove of a record.' },
        { at: 4.8, say: 'A stick dragged on the walls plays the music, like a needle.' },
        { at: 9.4, say: 'The piece is in C; it moves to G, a goal inside the goal.', concept: 'stack' },
        { at: 14.2, say: 'A grand cadence in G sounds final, and the corridor opens out.' },
        { at: 19.0, say: 'But C still waits below: a false ending, a record cut short.' },
        { at: 23.6, say: 'No running back: the groove runs one way, like time.' },
      ],
      camera: [{ at: 4, ...cam(0, 0.6, 10.4, 0, 0.2, 7.2) }, { at: 28, ...cam(0.6, 0.4, 9.8, 0.4, 0.0, 7.4) }],
      phone: [[0, [0, 0.2, 0], 6.6]],
      shots: [{ at: 0.4, key: 'groove:0', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 5.2, key: 'groove:1', dur: 4.0, stagger: 0.3 }, { at: 14.6, key: 'groove:2', dur: 3.0, stagger: 0.3 }],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Recursive acronym, Liar paradox and Cadence, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Recursive_acronym',
  note: 'A deep dive of episode 5. The dialogue is summarised in our own words; every time on the dial, chance, grant and cadence is computed.',
});

// ---- the cast and its proofs ------------------------------------------------------------------------------------------------
const N30 = Array.from({ length: 30 }, (_, i) => i + 1);
export const PROOFS = Object.freeze({
  'recursion.djinns': P('djinn n errand lasts 1/2^n of a moment, half its own; up and down each take 1/2 - 1/2^(N+1) for N djinns, so the tower ends at exactly one moment', () => every(N30, (N) => {
    const up = upTime(N); const errand = (n) => foldOf(n)[1] - fetchOf(n)[0];
    return (Math.abs(up - (0.5 - 0.5 ** (N + 1))) < 1e-15 && Math.abs(errand(N - 1) - 0.5 ** (N - 1)) < 1e-15 && djinnAt((fetchOf(N - 1)[0] + fetchOf(N - 1)[1]) / 2).djinn === N - 1 && djinnAt((foldOf(N - 1)[0] + foldOf(N - 1)[1]) / 2).djinn === N - 1) || `N = ${N}`;
  })),
  'recursion.god': P('GOD expanded k times still begins with GOD for every k up to 24: the acronym never reaches a word that is not itself', () => every(Array.from({ length: 24 }, (_, k) => k), (k) => (expandGod(k).startsWith('GOD') && expandGod(k + 1).length > expandGod(k).length) || `k = ${k}`)),
  'recursion.typeless': P('the typeless wish has no consistent answer, while each of 24 typed wishes, mentioning only lower types, gets one', () => {
    if (typelessFixed().length !== 0) return { ok: false, cases: 26, fault: 'a fixed point' };
    const r = every(TYPED, (w) => typeof grantTyped(w.j) === 'boolean' || `wish ${w.j}`);
    return r.ok ? { ok: true, cases: 26 } : r;
  }, { cases: 26, domain: 'both truth values of the typeless wish and all 24 wishes of the typed toy language' }),
  'recursion.cadence': P('a V-I cadence in each of 12 keys and two voicings ends on its own tonic, and rests for a listener at home in C only when its key is C', () => every(Array.from({ length: 24 }, (_, i) => [i % 12, i >> 4 ? 1 : i >= 12 ? 1 : 0]), ([k, v]) => { const [V, I] = cadence(k, v); return (I[0] === k && V.includes((k + 7) % 12) && V.includes((k + 11) % 12) && restsAt(k, HOME) === (k === HOME)) || `${NOTE[k]}`; })),
  'recursion.garble': P('with independent slips of fixed chance p, the chance of none in n links falls toward 0 as n grows, for 24 lengths', () => every(Array.from({ length: 24 }, (_, i) => 10 ** (i / 3)), (n) => (noGarble(1e-6, n * 10) < noGarble(1e-6, n) && noGarble(1e-6, 1e9) < 1e-100) || `n = ${n}`)),
});
export const CAST = Object.freeze([
  part('djinns, each a faster copy', 'echo', 'smoke', 'lamps', 'each djinn passes the request to a higher djinn who answers twice as fast', 'an echo answers with ever fainter, quicker copies',
    'recursion.djinns', 'an echo fades into nothing; the tower of djinns is infinite and still finishes in one moment'),
  part('GOD Over Djinn', 'mirror tunnel', 'glass', 'lamps', 'the acronym expands into itself and never reaches a plain word', 'two mirrors give frames inside frames with no last frame',
    'recursion.god', 'mirrors fade after a few frames in real light; the acronym loses nothing at each step'),
  part('the saved context', 'spring', 'brass', 'jam', 'the machine keeps where it was, to restore after the crash', 'a wound spring keeps the music box\'s place',
    'recursion.typeless', 'a spring holds its tension faithfully; the System restored the wrong context'),
  part('the groove', 'labyrinth', 'stone', 'groove', 'a piece leads away from its home key and back, along one path', 'a corridor that winds inward to a centre',
    'recursion.cadence', 'a labyrinth can be walked back out; a record plays only forward'),
]);

// ---- labels and bodies ------------------------------------------------------------------------------------------------------
const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
const frac = (x) => { for (let d = 1; d <= 64; d *= 2) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `${Math.round(x * d)}/${d}`; return x.toFixed(3); };
const NAMES = ['Genie', 'Meta-Genie', 'Meta-Meta-Genie'];
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'xs', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'lamps') {
    const m = momentAt(local); const who = djinnAt(m);
    ['copper lamp', 'silver lamp', 'gold lamp'].forEach((t, k) => L(`l${k}`, t, [LAMP_X - 0.75, LAMP_Y[k] + 0.1, 0], { tone: who.djinn === k && m > 0 && m < 1 ? 'gold' : 'dim', alpha: end(2.0 + k * 0.5, 2.8 + k * 0.5) }));
    L('m', `moment ${m.toFixed(3)} · ${m <= 0 ? 'the Genie begins' : m >= 1 ? 'granted: exactly one moment' : who.phase === 'top' ? 'the top of the tower' : `${who.djinn < 3 ? NAMES[who.djinn] : `djinn ${who.djinn}`} ${who.phase === 'up' ? 'fetches' : 'folds back'}`}`, [DIAL_C[0], DIAL_C[1] + 1.65, 0], { tone: m >= 1 ? 'gold' : 'light', size: 'sm', alpha: end(3.6, 4.4) });
    L('sum', `up: ${['1/4', '1/8', '1/16'].join(' + ')} + … = 1/2 · down the same: 1/2`, [DIAL_C[0], DIAL_C[1] - 1.65, 0], { alpha: fade(local, 12.0, 12.8, 23.0, 23.4) });
    L('err', `each errand 1/2ⁿ, half its own: one moment in all, not two`, [DIAL_C[0], DIAL_C[1] + 2.05, 0], { tone: 'dim', alpha: fade(local, 14.0, 14.8, 23.0, 23.4) });
    TICKS.forEach((t, i) => L(`t${i}`, frac(t), [DIAL_C[0] + 1.5 * Math.sin(2 * Math.PI * t), DIAL_C[1] + 1.5 * Math.cos(2 * Math.PI * t), 0.1], { tone: 'dim', size: 'xs', alpha: i < 4 ? fade(local, 5, 5.8, 11.6, 12) : 0 }));
    L('p', `p = 1 in a million: none in a million links ${(noGarble(1e-6, 1e6) * 100).toFixed(0)}%, in a billion ${noGarble(1e-6, 1e9) < 1e-300 ? '0' : noGarble(1e-6, 1e9).toExponential(1)}`, [DIAL_C[0], DIAL_C[1] + 2.05, 0], { tone: 'ember', alpha: fade(local, 23.4, 24.2, 30.6, 31.2) });
  }
  if (scene.id === 'jam') {
    L('c1', 'granted → it is not granted', [0, 2.1, 0], { tone: 'ember', alpha: fade(local, 5.0, 5.8, 9.6, 10) }); L('c2', 'not granted → it is granted', [0, 1.75, 0], { tone: 'ember', alpha: fade(local, 6.2, 7.0, 9.6, 10) });
    L('lock', 'the coloured pin: no answer fits', [0, DRUM_Y + 1.4, 0.2], { tone: 'gold', alpha: fade(local, 7.4, 8.2, 9.6, 10) });
    L('tumb', 'Tumbolia: dead hiccups and burnt-out bulbs', [0, 1.6, 0], { tone: 'dim', size: 'sm', alpha: fade(local, 12.4, 13.2, 17.4, 17.8) });
    L('lid', 'lid before: Convex and Concave · after: Reptiles', [0, -2.25, 0.6], { alpha: end(19.4, 20.2) });
    L('typed', `24 typed wishes, each decided: ${TYPED.map((w) => grantTyped(w.j)).filter((g) => typeof g === 'boolean').length} of 24`, [0, 2.05, 0], { tone: 'gold', alpha: end(23.4, 24.2) });
  }
  if (scene.id === 'groove') {
    const away = local > 9.6 && local < 15.0;
    L('C', 'home key: C', [-2.6, 2.9, 0], { tone: 'gold', size: 'sm', alpha: end(9.6, 10.4) });
    L('G', away ? 'current key: G' : local >= 15 ? 'G: resolved' : '', [2.6, 2.9, 0], { tone: away ? 'ember' : 'dim', size: 'sm', alpha: end(10.0, 10.8) });
    const [V, I] = cadence(AWAY); L('cad', `in G: ${V.map((x) => NOTE[x]).join('–')} to ${I.map((x) => NOTE[x]).join('–')}, V to I`, [0, 3.3, 0.3], { alpha: fade(local, 14.6, 15.4, 19.0, 19.4) });
    L('false', restsAt(AWAY, HOME) ? 'at rest' : 'heard from C, G is only V: not home yet', [0, 3.3, 0.3], { tone: 'ember', alpha: end(19.4, 20.2) });
  }
  return out;
}
function bodiesAt(scene, local) {
  const key = current(scene, local)?.key;
  if (scene.id === 'lamps') {
    const s = solidity(local, 3.0, scene.dur + 0.05); const shown = [0.4, 5.2, 9.6]; const g = local < 18 ? 0 : local < 19.6 ? 1 : local < 21.2 ? 2 : 3;
    return [on(CAFE, s), ...LAMPS.map((l, k) => on(l, Math.min(s, solidity(local, shown[k], scene.dur + 0.05)))), ...SPOUTS.map((l, k) => on(l, Math.min(s, solidity(local, shown[k], scene.dur + 0.05)))), on(LAMP_FOOT, s), on(DIAL, s), ...DIAL_LEGS.map((x) => on(x, s)), on(HAND(momentAt(local)), s), on(COVER, s), on(GOD(g), solidity(local, 17.8, scene.dur + 0.05))];
  }
  if (scene.id === 'jam') {
    if (key === 'tumbolia') return [];
    const s = key === 'box' ? solidity(local, 2.6, 10.05) : solidity(local, 19.4, scene.dur + 0.05); const ang = key === 'box' ? drumAngle(local) + RED_PHASE - JAM_AT * 1.1 : (local - 19) * 1.1;
    return [on(BOX, s), on(DRUM, s), on(COMB, s), on({ id: 'pins', kind: 'spheres', material: 'gold', channel: 3, radius: 0.06, points: pins(ang, false) }, s), on({ id: 'red', kind: 'spheres', material: 'gold', tint: '#e0503a', channel: 3, radius: 0.08, points: pins(ang, true) }, s), on(WISH, key === 'box' ? solidity(local, 1.6, 10.05) : 0)];
  }
  if (scene.id === 'groove') { const s = solidity(local, 3.0, scene.dur + 0.05); return [on(REC, s), on(GROOVE, s), on(LABEL, s)]; }
  return [];
}

const filmOf = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  jam: { text: 'our toy language of typed wishes', up: 0.86 },
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
