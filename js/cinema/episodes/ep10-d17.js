/**
 * Episode 10, deep dive 17: "Messages, fusions and skeletons" (plan s6.dv8; Chapter XIX, "Actors, messages, enzymes and
 * symbols", "Fission, fusion and the growth of the Crab Canon", "Conceptual skeletons, multiple representations, forced
 * matching"; docs/rebuild/geb-study/phase3/ch19.md). Branches from the scene "brain".
 *   stream    pockets anchored in a running channel: a pocket closes on a match and lets it go; copies of a detector
 *             cut the average wait as 1/(n r) (simulated, 1,000 trials each); a long folded message fits no pocket.
 *   threads   two threads crossing at a knot: a 24-line exchange of our own whose order reversed, voices swapped, gives
 *             itself back; four bases pair; all 64 triples checked for reverse-complement partners. Meiosis stages in a
 *             box marked forced match.
 *   armature  an iron armature of two crossing rods: skins that share the skeleton (two parts, same act, opposite ways)
 *             slide on, others do not (20 cases by a stated rule); then the demi-doublets on a second armature.
 *   doors     a spare tire under two armatures (function fits the Vice President, shape only as a joke); a stone house of
 *             six doors, one handle per door, opening one lights one room.
 */
import { rng } from '../../core/geb/atlas-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, live, VIEW, ease, lerp3 } from './ep10-parts.js';
import { legs, strut, stood, floated, phonedPlay } from './ep10-stand-f.js';

export const ANCHORS = Object.freeze({
  domain: 'Channels, knots and armatures',
  anchors: Object.freeze([
    Object.freeze({ noun: 'brook', shares: 'carries things past whatever waits on its banks' }),
    Object.freeze({ noun: 'knot', shares: 'holds two threads at the point where they cross' }),
    Object.freeze({ noun: 'clay', shares: 'takes many skins over one fixed frame' }),
    Object.freeze({ noun: 'door', shares: 'one way in, which opens one room and not the rest' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const RATE = 0.5;
export const meanWait = (n, r = RATE) => 1 / (n * r);
const SIM = Array.from({ length: 8 }, (_, k) => { const n = k + 1; const g = rng(70 + n); let s = 0; for (let t = 0; t < 1000; t += 1) { let m = Infinity; for (let c = 0; c < n; c += 1) m = Math.min(m, -Math.log(1 - g()) / RATE); s += m; } return s / 1000; });
// Our own two-voice exchange: 24 lines, F and G; line k mirrors line 25 - k with the voice swapped.
const HALF = Array.from({ length: 12 }, (_, k) => ({ voice: k % 3 === 2 ? 'G' : k % 2 ? 'G' : 'F', idea: `i${(k * 7) % 12}` }));
export const LINES = Object.freeze([...HALF, ...[...HALF].reverse().map((l) => ({ voice: l.voice === 'F' ? 'G' : 'F', idea: l.idea }))]);
const crabOk = (lines) => lines.every((l, k) => { const m = lines[lines.length - 1 - k]; return m.idea === l.idea && m.voice !== l.voice; });
const COMP = { A: 'T', T: 'A', C: 'G', G: 'C' };
const TRIPLES = []; for (const a of 'ATCG') for (const b of 'ATCG') for (const c of 'ATCG') TRIPLES.push(a + b + c);
const rc = (s) => [...s].reverse().map((x) => COMP[x]).join('');
const SELF_RC = TRIPLES.filter((t) => rc(t) === t).length;
// The skeleton: two parts, the same act, opposite directions (our rule), on 20 cases.
export const CASES = Object.freeze([
  ['crab canon', 2, true, true], ['Day and Night (Escher)', 2, true, true], ['DNA palindrome strands', 2, true, true], ['two escalators', 2, true, true], ['tug of war', 2, true, true],
  ['saw by two sawyers', 2, true, true], ['revolving door', 2, true, true], ['two-way street', 2, true, true], ['mirror twins waving', 2, true, true], ['scissors', 2, true, true],
  ['round (canon at the unison)', 2, true, false], ['a single sprinter', 1, true, false], ['relay baton pass', 2, false, false], ['teacher and pupil', 2, false, false], ['a ladder', 2, false, false],
  ['a duet in unison', 2, true, false], ['one hand clapping', 1, true, false], ['a fugue in four voices', 4, true, false], ['a lock and key', 2, false, true], ['a seesaw', 2, false, true],
]);
const fits = ([, parts, same, opposite]) => parts === 2 && same && opposite;
export const DEMI = Object.freeze(['tandem unicycle', 'Bicyclops', 'ping-ping', 'teeter-teeter', 'one-way tie', 'two-sided Möbius strip', 'Bach twins', 'concerto for two left hands', 'single-voice fugue', 'one hand clapping', 'two-channel monaural player', 'pair of eighth-backs']);
// Forced matching: 20 car parts against the Vice President, by function and by shape.
const VP_FN = new Set(['replaces a disabled part', 'kept in reserve', 'idle most of the time']);
const VP_SHAPE = new Set(['portly', 'inflated']);
export const PARTS = Object.freeze([
  ['spare tire', ['replaces a disabled part', 'kept in reserve', 'idle most of the time'], ['round', 'inflated', 'portly']],
  ['steering wheel', ['directs the whole'], ['round']], ['engine', ['drives the whole'], ['heavy']], ['seat belt', ['restrains'], ['flat']],
  ['brake', ['stops the whole'], ['flat']], ['horn', ['announces'], ['round']], ['jack', ['kept in reserve', 'lifts'], ['thin']],
  ['fuse', ['replaces a disabled part'], ['thin']], ['glovebox', ['kept in reserve', 'stores'], ['boxy']], ['airbag', ['idle most of the time', 'protects'], ['inflated']],
  ['radio', ['entertains'], ['boxy']], ['mirror', ['shows behind'], ['flat']], ['headlight', ['shows ahead'], ['round']], ['tank', ['stores'], ['portly']],
  ['bumper', ['protects'], ['long']], ['door', ['admits'], ['flat']], ['roof', ['shelters'], ['flat']], ['wiper', ['clears'], ['thin']],
  ['muffler', ['quiets'], ['long']], ['tire pump', ['inflates'], ['portly']],
]);
const score = (feats, target) => feats.filter((f) => target.has(f)).length / target.size;
const FN = PARTS.map(([n, f]) => [n, score(f, VP_FN)]); const SH = PARTS.map(([n, , s]) => [n, score(s, VP_SHAPE)]);
export const HANDLES = Object.freeze([['music producer', 'reach for the switch'], ['boredom reliever', 'long drive'], ['overheating problem', 'repair shop'], ['thing to lie under', 'dashboard repair'], ['buzz maker', 'a noise on the road'], ['slipping dial', 'tuning']]);

// ---- scene 1: the stream -------------------------------------------------------------------------------------------------
const POCKETS = [-2.4, -0.8, 0.8, 2.4];
const copies = (local) => Math.max(1, Math.min(8, 1 + Math.floor((local - 12.0) / 1.2)));
const streamSet = {
  layout: (local) => {
    const n = local < 12 ? 1 : copies(local);
    const subs = Array.from({ length: 7 }, (_, k) => { const x = -3.6 + ((local * 0.55 + k * 1.1) % 7.2); return [x, -0.85, 0.05 * Math.sin(k)]; });
    const msg = Array.from({ length: 14 }, (_, k) => { const x0 = -4.6 + ease((local - 22.0) / 7.0) * 9.0; return [x0 + 0.12 * k, -0.6 + 0.18 * Math.sin(k * 1.3), 0.25 * Math.cos(k * 0.9)]; });
    return [
      { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.4, 0], size: [7.6, 0.3, 1.8], g: 260 },
      { id: 'channel', kind: 'slab', material: 'glass', tint: '#5d8fc8', channel: 2, pos: [0, -1.05, 0], size: [7.4, 0.35, 0.7], g: 260 },
      { id: 'flow', kind: 'cloud', material: 'light', body: false, g: 500, points: (j) => [-3.6 + 7.2 * ((j * 0.618) % 1), -0.92 + 0.1 * ((j * 0.31) % 1), -0.28 + 0.56 * ((j * 0.43) % 1)] },
      ...POCKETS.map((x, k) => ({ id: `pk${k}`, kind: 'gear', material: k % 2 ? 'brass' : 'gold', channel: 2, pos: [x, -0.35, -0.2], radius: 0.32, teeth: 5, angle: subs.some((s) => Math.abs(s[0] - x) < 0.18) ? 0.8 : 0, thick: 0.14, g: 120 })),
      { id: 'subs', kind: 'spheres', material: 'glass', tint: '#e8c060', channel: 3, radius: 0.09, points: subs, grains: false },
      { id: 'dial', kind: 'disc', material: 'brass', channel: 2, pos: [3.0, 1.0, 0], radius: 0.55, thick: 0.08, g: 120, from: 1 },
      { id: 'hand', kind: 'bar', material: 'iron', channel: 2, a: [3.0, 1.0, 0.08], b: [3.0 + 0.45 * Math.sin(meanWait(n) * 2.4), 1.0 + 0.45 * Math.cos(meanWait(n) * 2.4), 0.08], thick: 0.03, grains: false, from: 1 },
      { id: 'copies', kind: 'spheres', material: 'brass', channel: 3, radius: 0.12, points: Array.from({ length: n }, (_, c) => [-3.2 + c * 0.32, 1.1, 0]), grains: false, from: 1 },
      { id: 'long', kind: 'tubes', material: 'thread', tint: '#d06a4a', channel: 2, thick: 0.03, paths: [msg], grains: false, from: 2, alpha: local > 22 ? 1 : 0 },
    ];
  },
  labels: (local, end) => {
    const L = live(local); const n = copies(local);
    return [
      { id: 'a', text: 'an actor: a small computer with its own reader; a message: any length', at: [0, 1.9, 0], tone: 'light', alpha: L(1.0, 11.4) },
      { id: 'e', text: 'an enzyme: its pocket is the address, its fold the program; it waits, then snaps', at: [0, 1.45, 0], tone: 'gold', alpha: L(5.0, 11.4) },
      { id: 'w', text: `${n} cop${n === 1 ? 'y' : 'ies'}: mean wait 1/(n r) = ${meanWait(n).toFixed(2)}, simulated ${SIM[n - 1].toFixed(2)} (1,000 trials)`, at: [0, 1.9, 0], tone: 'gold', alpha: L(12.4, 21.6) },
      { id: 'm', text: 'a long folded message fits no pocket; actors read programs, enzymes read none', at: [0, 1.9, 0], tone: 'ember', alpha: end(22.4) },
    ];
  },
};

// ---- scene 2: two threads -------------------------------------------------------------------------------------------------
const STAGES = ['prophase', 'metaphase', 'anaphase', 'telophase'];
const TX = (k) => -3.3 + (k * 6.6) / 23;
const threadPath = (sign) => Array.from({ length: 25 }, (_, i) => { const x = -3.4 + (i * 6.8) / 24; return [x, -0.3 + sign * 0.55 * Math.tanh(x * 0.9), sign * 0.1]; });
const threadsSet = {
  layout: (local) => {
    const shown = Math.max(0, Math.min(24, Math.floor((local - 5.0) / 0.25)));
    const beadY = (k) => -0.3 + (LINES[k].voice === 'F' ? 1 : -1) * 0.55 * Math.tanh(TX(k) * 0.9) * (k < 12 ? 1 : 1);
    const pts = (v) => LINES.slice(0, shown).map((l, k) => (l.voice === v ? [TX(k), beadY(k), v === 'F' ? 0.12 : -0.08] : null)).filter(Boolean);
    const pair = ease((local - 19.0) / 2.0);
    return [
      { id: 'cloth', kind: 'slab', material: 'wax', tint: '#1d1820', channel: 1, pos: [0, -0.3, -0.3], size: [7.6, 2.6, 0.1], g: 300 },
      { id: 'ember', kind: 'tubes', material: 'thread', tint: '#e0703a', channel: 2, thick: 0.03, paths: [threadPath(1)], g: 160 },
      { id: 'ice', kind: 'tubes', material: 'thread', tint: '#9fd0f0', channel: 2, thick: 0.03, paths: [threadPath(-1)], g: 160 },
      { id: 'knot', kind: 'spheres', material: 'gold', channel: 3, radius: 0.17, points: [[0, -0.3, 0.1]], g: 60 },
      { id: 'bf', kind: 'spheres', material: 'glass', tint: '#e0703a', channel: 3, radius: 0.08, points: pts('F').length ? pts('F') : [[-3.3, -0.3, 0]], grains: false, alpha: pts('F').length ? 1 : 0, to: 2 },
      { id: 'bg', kind: 'spheres', material: 'glass', tint: '#9fd0f0', channel: 3, radius: 0.08, points: pts('G').length ? pts('G') : [[-3.3, -0.3, 0]], grains: false, alpha: pts('G').length ? 1 : 0, to: 2 },
      ...STAGES.map((s, k) => ({ id: `st${k}`, kind: 'text', text: s, pos: [-2.55 + k * 1.7, 1.55, 0], height: 0.22, font: 'mono', material: 'chalk', channel: 3 })),
      { id: 'box', kind: 'tubes', material: 'chalk', channel: 2, straight: true, thick: 0.012, paths: Array.from({ length: 16 }, (_, i) => { const t0 = i / 16; const t1 = (i + 0.55) / 16; const P4 = (t) => { const u = t * 4; return u < 1 ? [-3.5 + 7 * u, 1.85, 0] : u < 2 ? [3.5, 1.85 - 0.6 * (u - 1), 0] : u < 3 ? [3.5 - 7 * (u - 2), 1.25, 0] : [-3.5, 1.25 + 0.6 * (u - 3), 0]; }; return [P4(t0), P4(t1)]; }), g: 120 },
      ...['A', 'T', 'C', 'G'].map((b, k) => ({ id: `base${k}`, kind: 'text', text: b, pos: [-0.9 + k * 0.6 + (k % 2 ? -0.3 : 0.3) * pair * 0, -1.25 - (k % 2) * 0.0, 0.2].map((x, d) => (d === 0 ? (k < 2 ? -0.6 + k * 0.45 : 0.6 + (k - 2) * 0.45) : x)), height: 0.32, font: 'mono', material: 'gold', channel: 3, from: 2 })),
      { id: 'pairs', kind: 'tubes', material: 'brass', channel: 2, straight: true, thick: 0.02, paths: [[[-0.45, -1.2, 0.2], [-0.25, -1.2, 0.2]], [[0.75, -1.2, 0.2], [0.95, -1.2, 0.2]]], grains: false, from: 2, alpha: pair },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'f', text: 'fission: a copy drifts from its parent; fusion: two symbols bound as one', at: [0, 2.35, 0], tone: 'light', alpha: L(1.0, 5.6) },
      { id: 'c', text: `24 lines of our own, Figure (ember) and Ground (ice): reversed, voices swapped, the same exchange: ${crabOk(LINES) ? 'yes' : 'no'}`, at: [0, 2.35, 0], tone: 'gold', alpha: L(6.4, 18.0) },
      { id: 'x', text: 'the Crab\'s line is the knot where the voices cross', at: [0, -1.65, 0.4], tone: 'light', alpha: L(9.0, 18.0) },
      { id: 'd', text: `A·T·C·G ~ Achilles, Tortoise, Crab, Gene; of 64 base triples, ${64 - SELF_RC} form 32 reverse-complement pairs, ${SELF_RC} are their own`, at: [0, 2.35, 0], tone: 'gold', alpha: end(19.0) },
      { id: 'b', text: 'the four stages are a forced match, the author\'s own term: meiosis has no planner', at: [0, -1.75, 0.4], tone: 'dim', alpha: end(22.4) },
    ];
  },
};

// ---- scene 3: the armature ------------------------------------------------------------------------------------------------
const SHOWN = [0, 1, 2, 3, 11, 12, 18];
const armSet = {
  layout: (local) => {
    const k = Math.max(0, Math.min(SHOWN.length - 1, Math.floor((local - 4.0) / 1.6)));
    const c = CASES[SHOWN[k]]; const ok = fits(c); const slide = ease(((local - 4.0) % 1.6) / 0.9);
    const demiK = Math.max(0, Math.min(DEMI.length - 1, Math.floor((local - 17.0) / 0.9)));
    return [
      { id: 'plinth', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.25, 0], size: [3.2, 0.4, 1.6], g: 280 },
      { id: 'rodA', kind: 'bar', material: 'iron', channel: 2, a: [-1.1, -1.05, 0.08], b: [1.1, 0.9, 0.08], thick: 0.07, g: 100, to: 1 },
      { id: 'rodB', kind: 'bar', material: 'iron', channel: 2, a: [1.1, -1.05, -0.08], b: [-1.1, 0.9, -0.08], thick: 0.07, g: 100, to: 1 },
      { id: 'knot', kind: 'spheres', material: 'brass', channel: 3, radius: 0.14, points: [[0, -0.07, 0]], g: 50, to: 1 },
      { id: 'skin', kind: 'slab', material: 'wax', tint: ok ? '#c47a4a' : '#6a5a50', channel: 2, pos: [0, ok ? -0.07 : -0.07 + 1.4 * (1 - slide) * 0 + 0.0, ok ? 0.2 : 0.2 + 1.6 * (1 - slide)], size: [1.6, 1.3, 0.06], grains: false, to: 1, alpha: ok ? slide : 0.6 * (1 - slide) },
      { id: 'name', kind: 'text', text: c[0], pos: [0, 1.4, 0.3], height: 0.26, font: 'mono', material: ok ? 'gold' : 'chalk', channel: 3, grains: false, to: 1 },
      { id: 'rodC', kind: 'bar', material: 'iron', channel: 2, a: [-1.2, -0.6, 0], b: [1.2, -0.6, 0], thick: 0.07, g: 80, from: 1 },
      { id: 'one', kind: 'spheres', material: 'brass', channel: 3, radius: 0.22, points: [[0, -0.6, 0]], g: 60, from: 1 },
      { id: 'two', kind: 'spheres', material: 'brass', channel: 3, radius: 0.15, points: [[-0.9, -0.6, 0], [0.9, -0.6, 0]], g: 60, from: 1 },
      { id: 'demi', kind: 'text', text: DEMI[demiK], pos: [0, 0.5, 0.3], height: 0.26, font: 'mono', material: 'gold', channel: 3, grains: false, from: 1 },
    ];
  },
  labels: (local, end) => {
    const L = live(local); const right = CASES.filter((c) => fits(c) === (CASES.indexOf(c) < 10)).length;
    return [
      { id: 's', text: 'skeleton: two parts doing the same act in opposite directions', at: [0, 2.2, 0], tone: 'light', alpha: L(1.0, 15.6) },
      { id: 'r', text: `the rule sorts 20 cases: ${right} of 20 as expected (skins that fit stay on)`, at: [0, 1.85, 0], tone: 'gold', alpha: L(6.0, 15.6) },
      { id: 'd', text: `demi-doublets: a plural made singular, then pluralised again, wrongly (${DEMI.length} in Contrafactus' list)`, at: [0, 2.2, 0], tone: 'gold', alpha: end(16.6) },
      { id: 'h', text: 'also HE inside HE, and one triangle seen as two (pons asinorum)', at: [0, 1.85, 0], tone: 'light', alpha: end(19.0) },
    ];
  },
};

// ---- scene 4: the spare tire and the house of doors ------------------------------------------------------------------------
const DOOR_X = (k) => -1.75 + k * 0.7;
const doorsSet = {
  layout: (local) => {
    const open = Math.max(0, Math.min(5, Math.floor((local - 14.0) / 2.2)));
    return [
      { id: 'tire', kind: 'disc', material: 'stone', tint: '#2a2622', channel: 2, pos: [-2.4, 0.2, 0], radius: 0.6, thick: 0.3, g: 200, to: 1 },
      { id: 'hub', kind: 'disc', material: 'iron', channel: 2, pos: [-2.4, 0.2, 0.16], radius: 0.25, thick: 0.05, g: 60, to: 1 },
      ...plate('fn', `function: spare tire ${FN[0][1].toFixed(2)}`, [1.4, 0.7, 0], { height: 0.24, to: 1 }),
      ...plate('sh', `shape: spare tire ${SH[0][1].toFixed(2)} (a joke)`, [1.4, -0.2, 0], { height: 0.24, slab: 'stone', to: 1 }),
      { id: 'house', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.4, -0.2], size: [4.6, 1.8, 0.6], g: 400, from: 1 },
      { id: 'roof', kind: 'bar', material: 'stone', channel: 2, a: [-2.4, 0.62, -0.2], b: [2.4, 0.62, -0.2], thick: 0.12, g: 60, from: 1 },
      ...HANDLES.map((_, k) => ({ id: `door${k}`, kind: 'slab', material: 'wax', tint: k === open && local > 14 ? '#f0c060' : '#4a3020', channel: 2, pos: [DOOR_X(k), -0.75, 0.12], size: [0.46, 0.9, 0.06], grains: false, from: 1 })),
      ...HANDLES.map((h, k) => ({ id: `hl${k}`, kind: 'text', text: `${k + 1}`, pos: [DOOR_X(k), 0.05, 0.3], height: 0.28, font: 'mono', material: 'gold', channel: 3, from: 1 })),
    ];
  },
  labels: (local, end) => {
    const L = live(local); const best = [...FN].sort((a, b) => b[1] - a[1]); const open = Math.max(0, Math.min(5, Math.floor((local - 14.0) / 2.2)));
    return [
      { id: 'v', text: 'the Vice President is the spare tire on the car of government', at: [0, 1.9, 0], tone: 'light', alpha: L(1.0, 10.6) },
      { id: 'f', text: `20 car parts scored by function: best ${best[0][0]} ${best[0][1].toFixed(2)}, next ${best[1][0]} ${best[1][1].toFixed(2)}`, at: [0, 1.5, 0], tone: 'gold', alpha: L(4.6, 10.6) },
      { id: 'j', text: 'retrieve the wrong dimension, shape, and it fits only as a joke', at: [0, -1.55, 0.4], tone: 'light', alpha: L(6.6, 10.6) },
      { id: 'd', text: `door ${open + 1}: ${HANDLES[open][0]} (opened by ${HANDLES[open][1]})`, at: [0, 1.5, 0], tone: 'gold', alpha: L(14.0, 26) },
      { id: 'p', text: 'six handles, one radio: each door opens one room and not the others', at: [0, 1.95, 0], tone: 'light', alpha: L(12.0, 26) },
      { id: 'b', text: 'one armature per object is a simplification: ideas carry many skeletons', at: [0, 2.4, 0], tone: 'dim', alpha: end(18.0) },
    ];
  },
};

// What holds it all up (ep10-stand-f.js): thin iron legs, struts and pins on the channel of what they hold.
const byId = (ps) => Object.fromEntries(ps.map((p) => [p.id, p]));
const CH_TOP = -1.05 + 0.175; const BENCH_TOP = -1.25;
const streamStood = stood(streamSet, (ps) => { const q = byId(ps); return [
  ...ps.map((p) => (p.id === 'long' ? floated(p, 'the long folded message drifting along the stream, carried by the flow') : p)),
  ...legs('stream-bench', q.bench),
  ...POCKETS.map((x, k) => strut(`stream-pk${k}-stem`, [x, -0.35 - 0.33, -0.2], [x, CH_TOP, -0.2], q[`pk${k}`])),
  strut('stream-dial-strut', [3.0, BENCH_TOP, -0.62], [3.0, 0.75, -0.062], q.dial),
  ...(q.copies ? [strut('stream-copies-rail', [-3.4, 0.958, 0], [-0.85, 0.958, 0], q.copies, { channel: 2 }),
    strut('stream-copies-strutL', [-3.4, 0.94, -0.022], [-3.4, BENCH_TOP, -0.62], q.copies, { channel: 2 }),
    strut('stream-copies-strutR', [-0.85, 0.94, -0.022], [-0.85, BENCH_TOP, -0.62], q.copies, { channel: 2 })] : []),
]; });
const PIN_Z = -0.25;
const threadsStood = stood(threadsSet, (ps) => { const q = byId(ps); const ends = (path, p, name) => [path[0], path.at(-1)].map((e, k) => strut(`threads-${name}-pin${k}`, [e[0], e[1], e[2]], [e[0], e[1], PIN_Z], p));
  return [
    ...ps.map((p) => (p.id === 'box' ? floated(p, 'a chalk outline drawn round the four stage names: a diagram of the forced match')
      : p.id === 'pairs' ? floated(p, 'pairing marks drawn between the base letters, a diagram') : p)),
    ...legs('threads-cloth', q.cloth),
    ...ends(threadPath(1), q.ember, 'ember'), ...ends(threadPath(-1), q.ice, 'ice'),
  ]; });
const armStood = stood(armSet, (ps) => { const q = byId(ps); return [
  ...ps.map((p) => (p.id === 'skin' && p.material === 'wax' && p.tint === '#6a5a50' ? floated(p, 'a clay skin that does not fit, sliding off the armature as it fades') : p)),
  ...legs('armature-plinth', q.plinth),
  ...[-1.0, 1.0].map((x, k) => strut(`armature-rodC-leg${k}`, [x, -0.6 - 0.07, 0], [x, -1.05, 0], q.rodC)),
]; });
const doorsStood = stood(doorsSet, (ps) => { const q = byId(ps); return [
  ...ps, ...legs('doors-tire', q.tire, { spread: 0.12 }),
  ...legs('doors-fn', q['fn-plate'], { back: true }), ...legs('doors-sh', q['sh-plate'], { back: true }),
  ...legs('doors-house', q.house),
]; });
const SETS = { stream: streamStood, threads: threadsStood, armature: armStood, doors: doorsStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  stream: [[0, [0, 0.3, 0], 8.2], [5.0, [0, -0.3, 0], 8.2], [13.0, [0.1, 0.3, 0], 8.2]],
  threads: [[0, [0, 0.2, 0], 7.8]],
  armature: [[0, [0, 0.1, 0], 5.0]],
  doors: [[0, [0.42, 0.2, 0], 7.4], [11.4, [0, 0, 0], 5.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d17',
  title: 'Messages, fusions and skeletons',
  scenes: [
    { id: 'stream', dur: 30, title: 'Pockets in a stream',
      beats: [
        { at: 0.4, say: 'Actors: small computers trading messages of any length.' },
        { at: 5.0, say: 'An enzyme recognises its match, acts on it, lets it go.' },
        { at: 9.6, say: 'Many kinds of such demons lie in wait.' },
        { at: 13.0, say: 'Add copies of a detector: the wait shrinks as one over n.' },
        { at: 18.0, say: 'Frame plus actor: the author calls it a symbol.' },
        { at: 22.6, say: 'But a long message fits no enzyme\'s pocket.' },
      ],
      camera: [VIEW(0, [0, 1.0, 7.6], [0, 0.0, 0], 7.6), VIEW(30, [0.3, 0.8, 7.4], [0, 0.2, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 11.4, dur: 1.0, lift: 0.3, stagger: 0.3 }, { at: 21.4, dur: 0.8, lift: 0.2, stagger: 0.2 }] },
    { id: 'threads', dur: 28, title: 'Two threads and a knot',
      beats: [
        { at: 0.4, say: 'Fission: a copy drifts away. Fusion: two symbols become one.' },
        { at: 5.6, say: 'The Crab Canon grew by fusing canon and dialogue.' },
        { at: 10.2, say: 'Voices cross at the middle; one new voice ties the knot.' },
        { at: 14.6, say: 'Escher\'s crabs, DNA palindromes, then the initials A, T, C.' },
        { at: 19.6, say: 'Much of the creating was noticing correspondences already there.' },
        { at: 24.0, say: 'He tells it as meiosis: a forced match, he admits.' },
      ],
      camera: [VIEW(0, [0.3, 0.8, 7.4], [0, 0.2, 0], 7.6), VIEW(28, [0, 0.5, 7.6], [0, 0.3, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 4.6, dur: 0.6, lift: 0.2, stagger: 0.2 }, { at: 18.4, dur: 1.2, lift: 0.3, stagger: 0.3 }] },
    { id: 'armature', dur: 28, title: 'One frame, many skins',
      beats: [
        { at: 0.4, say: 'A conceptual skeleton: the fixed core several ideas share.' },
        { at: 5.0, say: 'Two parts, the same act, opposite ways: crab canon, Day and Night.' },
        { at: 10.4, say: 'Skins that lack it will not stay on.' },
        { at: 16.6, say: 'Another skeleton: a plural made singular, then plural again.' },
        { at: 21.6, say: 'Seeing ideas abstractly makes their analogous parts emerge.' },
      ],
      camera: [VIEW(0, [0, 0.5, 7.6], [0, 0.3, 0], 7.0), VIEW(28, [0.4, 0.4, 7.0], [0, 0.3, 0], 6.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 15.8, dur: 1.2, lift: 0.4, stagger: 0.3 }] },
    { id: 'doors', dur: 28, title: 'A tire and six doors',
      beats: [
        { at: 0.4, say: 'The Vice President is the spare tire of government.' },
        { at: 5.0, say: 'Map by function, not by shape: a replacement for a disabled part.' },
        { at: 11.4, say: 'One car radio, six handles: music, boredom, repairs, a buzz.' },
        { at: 16.4, say: 'Each door opens one room; the others stay dark.' },
        { at: 21.0, say: 'Such partitions keep thought from spilling into free association.' },
      ],
      camera: [VIEW(0, [0.4, 0.4, 7.0], [0, 0.3, 0], 6.8), VIEW(10, [0, 0.4, 7.4], [0, 0.2, 0], 7.0), VIEW(28, [0.3, 0.6, 7.0], [0, 0.0, 0], 6.6)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 11.0, dur: 2.0, lift: 0.5, stagger: 0.4 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('actors and enzymes', 'brook', 'brass', 'stream', 'symbols as actors waiting for messages', 'brass pockets anchored in a running channel', 'msg.wait',
    'actor messages can be as long and complex as programs, which no enzyme reads'),
  part('fusion by crossing', 'knot', 'gold', 'threads', 'two symbols fused where they cross', 'two threads tied at a knot, beads mirrored along them', 'msg.crab',
    'the meiosis stages are a forced match, the author\'s own term: a chosen frame, not a mechanism'),
  part('a conceptual skeleton', 'clay', 'iron', 'armature', 'the fixed core several ideas share', 'an iron armature taking clay skins that fit it', 'msg.skeleton',
    'ideas carry many skeletons; one armature per object is a simplification'),
  part('handles on one symbol', 'door', 'wax', 'doors', 'separate ways into one concept that do not open each other', 'a stone house of six doors, one room lit at a time', 'msg.handles',
    'the six handles are the chapter\'s list; the partition into rooms is our picture of its claim'),
]);

export const PROOFS = Object.freeze({
  'msg.wait': P('for 1 to 8 copies, 1,000 seeded trials each (8,000 in all), the simulated mean wait lies within 10% of 1/(n r)', () => {
    let cases = 0; for (let n = 1; n <= 8; n += 1) { cases += 1000; if (Math.abs(SIM[n - 1] - meanWait(n)) / meanWait(n) > 0.1) return fail(cases, `${n}`); }
    return { ok: true, cases };
  }),
  'msg.crab': P('the 24-line exchange read backwards with voices swapped is itself (all 24 lines checked), and of all 64 base triples none is its own reverse complement, so they form 32 pairs', () => {
    let cases = 0; for (let k = 0; k < 24; k += 1) { cases += 1; const l = LINES[k]; const m = LINES[23 - k]; if (m.idea !== l.idea || m.voice === l.voice) return fail(cases, `${k}`); }
    for (const t of TRIPLES) { cases += 1; if (rc(rc(t)) !== t || rc(t) === t) return fail(cases, t); }
    return { ok: true, cases };
  }, { cases: 88, domain: 'the 24 lines and all 64 base triples' }),
  'msg.skeleton': P('the stated rule (two parts, same act, opposite directions) accepts the 10 examples and rejects the 10 non-examples', () => {
    let cases = 0; for (const [i, c] of CASES.entries()) { cases += 1; if (fits(c) !== (i < 10)) return fail(cases, c[0]); }
    return { ok: true, cases };
  }, { cases: 20, domain: 'the 20 listed cases' }),
  'msg.handles': P('scored over 20 car parts, the spare tire alone matches the Vice President fully by function; by shape it scores only through portly and inflated; the six handles name six different ways in', () => {
    let cases = 0; for (const [n, s] of FN) { cases += 1; if ((n === 'spare tire') !== (s === 1)) return fail(cases, n); }
    return new Set(HANDLES.map((h) => h[1])).size === 6 && SH[0][1] === 1 ? { ok: true, cases } : fail(cases, 'handles');
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Actor model, Enzyme and Palindromic sequence, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Actor_model',
  note: 'Captions are original. The waiting times are simulated; the 24-line exchange is our own skeleton, not the book\'s dialogue; the skeleton rule, the case list and the car-part scores are our models; the demi-doublets and the radio\'s handles are named from the chapter\'s lists.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
