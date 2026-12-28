/**
 * Episode 15, deep dive 12: "Nine objections" (plan s6.dv1, the questions ep15d9 left short: ch18.A.1, A.3, B.2, C.3;
 * docs/rebuild/geb-study/phase4/audit.md gap 6). It branches from the tape scene, like ep15d9, and goes through Turing's
 * game as first posed (man, woman, judge), his forecast against Tesler's drift, the nine objections one by one with his
 * replies and where the book takes each up, the viva voce on a sonnet, the disabilities sorted by kind, Lovelace and
 * informality answered by a rule that surprises its author, and the proposed revisions of the test. Every number is
 * computed in js/core/geb/turing18-cinema.js; the replies are Turing's, paraphrased.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { halfWidth, OBJECTIONS, GROUPS, DISABILITIES, syllables, metre, SYLLABLE_CHECK, SONNET, quantize, rule30Column, periodOf, TESLER, thinkingAt } from '../../core/geb/turing18-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, textProp, part, P, L } from './ep15-kit.js';
import { withModels } from '../dive-kit.js';
import { rod, strut, floated, standing, phonedScenes, FLOOR } from './ep15-stand-m.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
const DARK = '#2c2824';

export const ANCHORS = Object.freeze({
  domain: 'Desks and halls',
  anchors: Object.freeze([
    Object.freeze({ noun: 'typewriter', shares: 'lets only typed letters through, no voice or face' }),
    Object.freeze({ noun: 'gong', shares: 'struck one at a time, each with its own sound' }),
    Object.freeze({ noun: 'metronome', shares: 'counts the beats a line must fill' }),
  ]),
});

// ---- computed ----------------------------------------------------------------------------------------------------------
const P0 = 0.3; const W400 = halfWidth(P0, 400); const W1 = halfWidth(P0, 1);
const pts = (x) => (x * 100).toFixed(1);
const SPRING = SONNET.replace('summer\'s', 'spring'); const WINTER = SONNET.replace('summer\'s', 'winter\'s');
const M_SUMMER = metre(SONNET); const M_SPRING = metre(SPRING); const M_WINTER = metre(WINTER);
const KINDS = ['bodily', 'emotional', 'moral', 'reflexive'];
const KCOUNT = Object.fromEntries(KINDS.map((k) => [k, DISABILITIES.filter((d) => d.kind === k).length]));
const COL = rule30Column(200); const PERIOD = periodOf(COL, 64); const Q20 = quantize(20);
const ROWS30 = (() => { const w = 41; const rows = []; let row = Array.from({ length: w }, (_, i) => (i === 20 ? 1 : 0)); for (let t = 0; t < 20; t += 1) { rows.push(row); const r = row; row = r.map((_, i) => (i === 0 || i === w - 1 ? 0 : (30 >> ((r[i - 1] << 2) | (r[i] << 1) | r[i + 1])) & 1)); } return rows; })();

// ---- scene 1: the game as first posed --------------------------------------------------------------------------------------
const BOOTH = [[-3.4, -0.6, -0.6], [-3.4, -0.6, 1.2]]; const DESK = [1.4, -0.9, 0.3]; const SCREEN = [-1.2, -0.3, 0.3];
const nAt = (local) => Math.round(Math.min(400, Math.max(1, 1.4 ** Math.max(0, (local - 15.0) * 1.6))));
const game = {
  id: 'game', dur: 26, title: 'Man, woman, judge',
  beats: [
    { at: 0.4, say: 'First game: man A, woman B, judge C, who knows only X and Y.' },
    { at: 4.0, say: 'A tries to make C guess wrong; B helps, though protests prove nothing.' },
    { at: 7.6, say: 'Typed slips remove voice, face and handwriting; any question at all still passes.' },
    { at: 11.2, say: 'Then a machine plays A: does C now err as often as before?' },
    { at: 14.8, say: `One game is luck; over 400 games the rate is known to ±${pts(W400)} points.` },
    { at: 18.4, say: 'In between, no threshold is given: observers must judge how close is close.' },
    { at: 22.0, say: 'A substitute for a question Turing found too vague, not its equal.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.4, -0.4, 10.4, [-0.4, 0.0, 0]) }, { at: 26, ...FRONT(10.0, 1.8, 0.4, 10.4, [-0.2, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const mach = ease((local - 11.2) / 1.0); const n = nAt(local);
    const w = Math.min(1.2, halfWidth(P0, n) * 2.0); const barX = 3.6; const y0 = -1.5; const ry = y0 + P0 * 4;
    const token = (k) => { const u = ((local * 0.5 + k * 0.33) % 1); return [lerp(BOOTH[k % 2][0] + 0.8, SCREEN[0] - 0.25, ease(u * 2)) + (u > 0.5 ? -0.6 * (u - 0.5) : 0), -0.2 + 0.3 * k, BOOTH[k % 2][2]]; };
    return [
      { id: 'floor', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [-0.6, -1.6, 0.3], size: [8.4, 0.1, 3.4], grains: 500 },
      ...BOOTH.map((b, i) => ({ id: `curtain${i}`, kind: 'slab', material: 'iron', channel: 1, solid: s, pos: X(b, 0.75, 0.3, 0), size: [0.08, 1.6, 1.2], tint: DARK, grains: 200 })),
      { id: 'man', kind: 'spheres', material: 'stone', channel: 2, solid: s * (1 - mach), radius: 0.28, points: [X(BOOTH[0], 0, 0, 0)], tint: '#d8b48c', grains: 60 },
      { id: 'mech', kind: 'gear', material: 'brass', channel: 2, solid: s * mach, pos: X(BOOTH[0], 0, 0.15, 0), radius: 0.4, teeth: 10, angle: local, thick: 0.14, grains: 0 },
      { id: 'woman', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.28, points: [X(BOOTH[1], 0, 0, 0)], tint: '#c9a27a', grains: 60 },
      { id: 'screen', kind: 'grid', material: 'iron', channel: 2, solid: s * fade(local, 7.6, 8.4), xs: [SCREEN[0] - 0.02, SCREEN[0] + 0.02], ys: [-1.5, -0.9, -0.3, 0.3, 0.9], z: 0.3, grains: 120 },
      { id: 'tokens', kind: 'spheres', material: 'glass', channel: 2, solid: s * fade(local, 7.8, 8.4, 13.0, 13.8), radius: 0.1, points: [0, 1, 2].map(token), tint: '#9fc4ff', grains: 0 },
      { id: 'typewriter', kind: 'slab', material: 'iron', channel: 2, solid: s, pos: X(DESK, 0, 0.25, 0), size: [1.1, 0.35, 0.7], grains: 200 },
      { id: 'slips', kind: 'band', material: 'chalk', channel: 1, solid: s, path: [X(BOOTH[0], 0.8, -0.3, 0), [SCREEN[0], -0.9, 0.3], X(DESK, -0.56, 0.3, 0)], width: 0.16, twist: 0, closed: false, grains: 200 },
      { id: 'slips2', kind: 'band', material: 'chalk', channel: 1, solid: s, path: [X(BOOTH[1], 0.8, -0.3, 0), [SCREEN[0], -0.9, 0.4], X(DESK, -0.56, 0.3, 0.1)], width: 0.16, twist: 0, closed: false, grains: 200 },
      { id: 'judge', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.28, points: [X(DESK, 0.9, 0.2, 0)], grains: 60 },
      { id: 'axis', kind: 'bar', material: 'brass', channel: 1, solid: s * fade(local, 14.6, 15.2), a: [barX, y0, 0], b: [barX, y0 + 4, 0], thick: 0.03, grains: 60 },
      { id: 'rate', kind: 'spheres', material: 'gold', channel: 2, solid: s * fade(local, 14.8, 15.4), radius: 0.12, points: [[barX, ry, 0.1]], grains: 0 },
      { id: 'whisker', kind: 'bar', material: 'rust', channel: 2, solid: s * fade(local, 14.8, 15.4), a: [barX + 0.2, ry - w * 2, 0.1], b: [barX + 0.2, ry + w * 2, 0.1], thick: 0.05, grains: 0 },
      { id: 'zone', kind: 'slab', material: 'glass', channel: 1, solid: s * 0.5 * fade(local, 18.4, 19.2), pos: [barX, ry + 0.4, 0], size: [0.9, 0.8, 0.04], tint: '#ffd88a', grains: 0 },
    ];
  },
  labels(local) {
    const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur); const n = nAt(local);
    return [
      L('x', 'X: A, the man (tries to mislead)', X(BOOTH[0], 0, 0.75, 0.7), { tone: 'sand', size: 'xs', alpha: a }),
      L('y', 'Y: B, the woman (tries to help)', X(BOOTH[1], 0, -0.75, 0.7), { tone: 'sand', size: 'xs', alpha: a }),
      L('c', 'C, the judge', X(DESK, 0.9, 0.8, 0), { tone: 'gold', size: 'xs', alpha: a }),
      L('ch', 'blocked: voice, face, hand · passes: any question', [SCREEN[0], 1.3, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 8.2, 8.8, this.dur - 0.8, this.dur) }),
      L('n', `${n} game${n > 1 ? 's' : ''}: error rate 30% ± ${pts(halfWidth(P0, n))} points (95%)`, [3.6, 2.85, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 15.0, 15.6, this.dur - 0.8, this.dur) }),
      L('mid', 'between pass and fail: no line drawn', [3.6, -2.05, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 18.8, 19.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: the word stretches, or shrinks --------------------------------------------------------------------------------
const stageAt = (local) => Math.max(0, Math.min(5, Math.floor((local - 12.0) / 1.2)));
const stoneAt = (i, out) => { const a = 0.4 + i * 1.2; const r = out ? 3.2 : 1.3; return [r * Math.cos(a), -1.3, r * Math.sin(a) * 0.6]; };
const word = {
  id: 'word', dur: 24, title: 'The word stretches, or shrinks', model: 'our toy of Tesler\'s drift',
  beats: [
    { at: 0.4, say: 'Turing called \'can machines think?\' too meaningless, yet foretold how we\'d use it.' },
    { at: 4.2, say: 'By 2000, he said, talk of thinking machines would raise no contradiction.' },
    { at: 8.0, say: 'A forecast about words and opinion, not directly about machines.' },
    { at: 11.8, say: 'Tesler\'s theorem: once a machine does a task, it stops counting as thinking.' },
    { at: 15.6, say: 'The test survives if questions stay open, humans set the baseline, judges try.' },
    { at: 19.4, say: 'Casual talk of thinking machines came; whether they earned it is still argued.' },
  ],
  camera: [{ at: 3, pos: [0, 5.6, 8.4], look: [0, -0.8, 0], span: 10.4 }, { at: 24, pos: [1.6, 4.4, 8.8], look: [0, -0.6, 0], span: 10.4 }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const st = stageAt(local); const grow = ease((local - 4.2) / 2.0) * (1 - ease((local - 11.8) / 1.0));
    const ring = (r, y) => Array.from({ length: 33 }, (_, k) => { const a = (k / 32) * Math.PI * 2; return [r * Math.cos(a), y, r * Math.sin(a) * 0.6]; });
    const rNow = 2.0 - 0.25 * st;
    return [
      { id: 'ground', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [0, -1.6, 0], size: [8.6, 0.1, 4.6], grains: 500 },
      { id: 'fence', kind: 'tubes', material: 'thread', channel: 2, solid: s, paths: [ring(rNow, -1.25)], thick: 0.05, grains: 300 },
      { id: 'hope', kind: 'band', material: 'glass', channel: 1, solid: s * 0.6 * grow, path: ring(2.0 + 1.6 * grow, -1.2), width: 0.08, twist: 0, closed: true, grains: 0 },
      { id: 'stones', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.22, points: TESLER.map((t, i) => stoneAt(i, t.when <= st)), tint: '#b8a48a', grains: 150 },
      { id: 'machine', kind: 'gear', material: 'brass', channel: 2, solid: s * fade(local, 4.0, 4.8), pos: [3.4, -0.6, -1.2], radius: 0.5, teeth: 12, angle: local, thick: 0.16, grains: 0 },
    ];
  },
  labels(local) {
    const st = stageAt(local); const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    return [
      ...TESLER.map((t, i) => L(`t${i}`, t.task, X(stoneAt(i, t.when <= st), 0, 0.45, 0), { tone: t.when <= st ? 'dim' : 'sand', size: 'xs', alpha: a })),
      L('in', `inside "thinking": ${thinkingAt(st).length} of ${TESLER.length}`, [0, 0.5, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 12.4, 13.0, this.dur - 0.8, this.dur) }),
      L('hope', 'Turing: the word stretches to the machines', [0, 1.2, 0], { tone: 'light', size: 'xs', alpha: fade(local, 4.8, 5.4, 11.4, 12.0) }),
      L('fix', 'fixed: open questions · a human baseline · a judge who tries', [0, 1.2, 0], { tone: 'light', size: 'xs', alpha: fade(local, 15.8, 16.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: nine gongs -------------------------------------------------------------------------------------------------
const GONG = (i) => [-4.0 + i * 1.0, 0.6, 0];
const TINT = { source: '#d8a050', consequence: '#a0a0a0', limits: '#6fa8dc', medium: '#9fe6c0', regularity: '#c9a0dc', outlier: '#e08060' };
const strikeAt = (i) => 3.2 + i * 2.8;
/** Every other gong hangs a hand's breadth forward, so a struck gong swings past its neighbour instead of through it. */
const GZ = (i) => (i % 2 ? 0.1 : 0);
const nine = {
  id: 'nine', dur: 31.5, title: 'Nine objections, nine replies',
  beats: [
    { at: 0.4, say: 'Nine objections, grouped: source, consequences, formal limits, medium, regularity, outliers.' },
    { at: 3.2, say: 'Theological: only souls think. Reply: that limits God; such arguments failed before.' },
    { at: 6.0, say: 'Heads in the sand: too dreadful. Reply: a fear needs consolation, not refutation.' },
    { at: 8.8, say: 'Mathematical: Gödel limits machines. Reply: nothing shows people escape such limits.' },
    { at: 11.6, say: 'Consciousness: machines feel nothing. Reply: by that test, only I could think.' },
    { at: 14.4, say: 'Disabilities: never kind, never wrong, never self-aware. Reply: induction from few machines.' },
    { at: 17.2, say: 'Lady Lovelace: it originates nothing. Reply: machines surprise their makers often.' },
    { at: 20.0, say: 'Continuity: neurons are not discrete. Reply: fine enough steps cannot be told apart.' },
    { at: 22.8, say: 'Informality: no rules of conduct. Reply: those are not laws of behaviour.' },
    { at: 25.6, say: 'Telepathy: a mind reader would win. Reply: use a telepathy-proof room.' },
    { at: 28.4, say: 'The book takes most of them up later, at more length than Turing.' },
  ],
  camera: [{ at: 3, ...FRONT(10.6, 0.9, 0, 10.6, [0, 0.3, 0]) }, { at: 31.5, ...FRONT(10.2, 1.2, 0.5, 10.6, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    const swing = (i) => { const d = local - strikeAt(i); return d > 0 && d < 2.8 ? 0.35 * Math.sin(d * 7) * Math.exp(-d * 1.2) : 0; };
    return [
      { id: 'beam', kind: 'bar', material: 'iron', channel: 1, solid: s, a: [-4.6, 1.9, -0.1], b: [4.6, 1.9, -0.1], thick: 0.08, grains: 300 },
      ...OBJECTIONS.map((o, i) => ({ id: `cord${i}`, kind: 'bar', material: 'brass', channel: 1, solid: s, a: [GONG(i)[0], 1.9, 0], b: [GONG(i)[0] + Math.sin(swing(i)) * 0.9, 1.9 - Math.cos(swing(i)) * 0.9, GZ(i)], thick: 0.015, grains: 30 })),
      ...OBJECTIONS.map((o, i) => ({ id: `gong${i}`, kind: 'disc', material: 'brass', channel: 2, solid: s, pos: [GONG(i)[0] + Math.sin(swing(i)) * 1.3, 1.9 - Math.cos(swing(i)) * 1.3, GZ(i)], radius: 0.42, thick: 0.06, rot: [0, 0, swing(i)], tint: TINT[o.group], grains: 120 })),
      ...OBJECTIONS.map((o, i) => textProp(`num${i}`, String(o.n), [GONG(i)[0], 0.0, 0.2], { height: 0.32, material: 'gold', channel: 3, solid: s * fade(local, strikeAt(i), strikeAt(i) + 0.5) })),
      { id: 'mallet', kind: 'spheres', material: 'stone', channel: 2, solid: s * fade(local, 3.0, 3.4), radius: 0.12, points: [[GONG(Math.max(0, Math.min(8, Math.floor((local - 3.2) / 2.8))))[0] - 0.5, 0.6, 0.4]], grains: 0 },
    ];
  },
  labels(local) {
    const k = Math.max(-1, Math.min(8, Math.floor((local - 3.2) / 2.8))); const o = OBJECTIONS[k];
    return [
      ...Object.entries(GROUPS).map(([g, t], j) => L(`g${j}`, t, [-4.0 + j * 1.6, 2.55, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 0.8, 1.4, 3.0, 3.4) })),
      ...(o ? [
        L('name', `${o.n}. ${o.name} (${GROUPS[o.group]})`, [0, -0.5, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, strikeAt(k) + 0.2, strikeAt(k) + 0.6, strikeAt(k) + 2.5, strikeAt(k) + 2.8) }),
        L('reply', `Turing: ${o.reply}`, [0, -1.55, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, strikeAt(k) + 0.4, strikeAt(k) + 0.8, strikeAt(k) + 2.5, strikeAt(k) + 2.8) }),
        L('book', `taken up: ${o.book}`, [0, -1.3, 0.3], { tone: 'sand', size: 'xs', alpha: fade(local, strikeAt(k) + 0.6, strikeAt(k) + 1.0, strikeAt(k) + 2.5, strikeAt(k) + 2.8) }),
      ] : []),
    ];
  },
};

// ---- scene 4: the viva voce ------------------------------------------------------------------------------------------------
const WORDS = SONNET.split(' ');
const beadsOf = (line) => line.split(' ').flatMap((w) => Array.from({ length: syllables(w) }, () => w));
const viva = {
  id: 'viva', dur: 20, title: 'A viva voce on a sonnet',
  beats: [
    { at: 0.4, say: 'Against consciousness, Turing imagines a viva voce on a sonnet\'s first line.' },
    { at: 4.0, say: `Why not 'a spring day'? It would not scan: ${M_SPRING} syllables, not ${M_SUMMER}.` },
    { at: 7.6, say: 'Why not winter\'s? It scans, but no one wants that comparison.' },
    { at: 11.2, say: 'Christmas is a winter\'s day, but a special one, not a typical one.' },
    { at: 14.8, say: 'Evidence by talk: what more could a doubter demand of a poet?' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 10.0, [0, 0.3, 0]) }, { at: 20, ...FRONT(9.8, 1.1, 0.5, 10.0, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    const line = local < 4.0 ? SONNET : local < 7.6 ? SPRING : local < 11.2 ? WINTER : SONNET;
    const beads = beadsOf(line); const tick = Math.floor(local * 2) % 10;
    return [
      textProp('line', line, [0, 1.6, 0], { height: 0.36, font: 'serif', material: 'chalk', channel: 3, solid: s }),
      { id: 'rail', kind: 'bar', material: 'brass', channel: 1, solid: s, a: [-3.8, -0.6, 0], b: [3.8, -0.6, 0], thick: 0.04, grains: 120 },
      { id: 'beads', kind: 'spheres', material: 'brass', channel: 2, solid: s, radius: 0.2, points: beads.map((_, i) => [-3.4 + i * 0.75, -0.6 + (i % 2 ? 0.12 : 0), 0]), tint: local >= 7.6 && local < 11.2 ? '#bcd6f0' : '#e8c070', grains: 160 },
      { id: 'slots', kind: 'spheres', material: 'glass', channel: 1, solid: s * 0.5, radius: 0.26, points: Array.from({ length: 10 }, (_, i) => [-3.4 + i * 0.75, -1.25, 0]), grains: 0 },
      { id: 'metronome', kind: 'bar', material: 'iron', channel: 2, solid: s, a: [4.2, -1.6, 0], b: [4.2 + 0.6 * Math.sin(local * 6.28), -0.2, 0], thick: 0.04, grains: 40 },
      { id: 'tickball', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.1, points: [[-3.4 + tick * 0.75, -1.25, 0.2]], grains: 0 },
    ];
  },
  labels(local) {
    const line = local < 4.0 ? SONNET : local < 7.6 ? SPRING : local < 11.2 ? WINTER : SONNET;
    return [
      L('count', `${metre(line)} syllables · iambic pentameter wants 10`, [0, 0.6, 0], { tone: metre(line) === 10 ? 'gold' : 'ember', size: 'xs', alpha: fade(local, 3.0, 3.6, this.dur - 0.8, this.dur) }),
      L('xmas', 'Mr Pickwick\'s Christmas: a winter\'s day, but not a typical one', [0, -2.1, 0], { tone: 'light', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 5: the disabilities, sorted ----------------------------------------------------------------------------------------
const BOWL = (k) => [-3.0 + k * 2.0, -1.2, 0];
/** How high above a bowl's centre a pebble rests at dx from it: on the bowl's curved floor (radius 0.8, depth 0.25; the kit's bowl). */
const rest = (dx) => -0.25 * Math.cos(Math.asin(Math.min(1, Math.abs(dx) / 0.8))) + 0.17;
const kinds = {
  id: 'kinds', dur: 16, title: 'Abilities said to be beyond machines', model: 'our sorting',
  beats: [
    { at: 0.4, say: 'The disabilities: be kind, enjoy strawberries and cream, err, think of itself...' },
    { at: 4.2, say: `Sorted: ${KCOUNT.bodily} bodily, ${KCOUNT.emotional} emotional, ${KCOUNT.moral} moral, ${KCOUNT.reflexive} reflexive.` },
    { at: 8.0, say: 'The reflexive ones, self-reference and self-models, are the book\'s own theme.' },
    { at: 11.8, say: 'Errors of working differ from errors of conclusion: machines can make both.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 10.0, [0, 0.2, 0]) }, { at: 16, ...FRONT(9.8, 1.4, 0.5, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const u = ease((local - 4.2) / 2.4);
    const seen = {}; const where = DISABILITIES.map((d, i) => { const k = KINDS.indexOf(d.kind); seen[k] = (seen[k] ?? 0) + 1; const end = X(BOWL(k), (seen[k] - 2.5) * 0.3, rest((seen[k] - 2.5) * 0.3), 0); const start = [-4.0 + i * 0.9, 1.6, 0]; return start.map((x, d2) => lerp(x, end[d2], u)); });
    return [
      { id: 'bench', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [0, -1.55, 0], size: [8.6, 0.14, 1.8], grains: 400 },
      { id: 'back', kind: 'slab', material: 'iron', channel: 1, solid: s, pos: [0, 0.4, -0.9], size: [8.6, 3.6, 0.08], tint: '#2c2824', grains: 300 },
      ...KINDS.map((k, i) => textProp(`kn${i}`, k, X(BOWL(i), 0, 1.0, 0), { height: 0.3, font: 'serif', material: k === 'reflexive' ? 'gold' : 'chalk', channel: 3, solid: s * fade(local, 4.2, 4.8) })),
      ...KINDS.map((k, i) => ({ id: `bowl${i}`, kind: 'bowl', material: 'brass', channel: 2, solid: s, pos: BOWL(i), radius: 0.8, depth: 0.25, grains: 200 })),
      { id: 'pebbles', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.17, points: where, tint: '#d8c8a8', grains: 200 },
    ];
  },
  labels(local) {
    const a = fade(local, 6.6, 7.2, this.dur - 0.8, this.dur);
    return [
      ...KINDS.map((k, i) => L(`k${i}`, `${k}: ${KCOUNT[k]}`, X(BOWL(i), 0, -0.6, 0.4), { tone: k === 'reflexive' ? 'gold' : 'sand', size: 'xs', alpha: a })),
      L('list', DISABILITIES.slice(0, 5).map((d) => d.what).join(' · '), [0, 2.4, 0], { tone: 'light', size: 'xs', alpha: fade(local, 3.0, 3.6, 6.0, 6.6) }),
      L('list2', DISABILITIES.slice(5).map((d) => d.what).join(' · '), [0, 2.0, 0], { tone: 'light', size: 'xs', alpha: fade(local, 3.0, 3.6, 6.0, 6.6) }),
      L('err', 'a slipped wheel is an error of working; a wrong inference, of conclusion', [0, 2.2, 0], { tone: 'light', size: 'xs', alpha: fade(local, 12.0, 12.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 6: a rule that surprises its author ----------------------------------------------------------------------------------
const CELL = 0.18; const cellAt = (t, i) => [(i - 20) * CELL, 1.7 - t * CELL, 0];
const surprise = {
  id: 'surprise', dur: 25, title: 'Lovelace, informality, continuity', model: 'our rule-30 loom',
  beats: [
    { at: 0.4, say: 'Lovelace: the Engine does only what we order. Samuel\'s argument says the same.' },
    { at: 4.2, say: 'Here eight fixed entries are all we order; the woven column has no period.' },
    { at: 8.0, say: 'Checked to 200 rows: no repeat of any length up to 64.' },
    { at: 11.8, say: 'Ch XX: a program\'s behaviour outruns its author; will can arise above rules.' },
    { at: 15.6, say: 'Informality confuses rules of conduct with the lowest rules: here, rigid below, none above.' },
    { at: 19.6, say: `Continuity: 20 discrete levels already draw a smooth curve within ${(Q20 * 100).toFixed(1)}%.` },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.6, 0, 9.8, [0, 0.0, 0]) }, { at: 25, ...FRONT(9.8, 0.9, 0.5, 9.8, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const rows = Math.max(1, Math.min(20, Math.floor((local - 3.0) * 2.2)));
    const live = []; for (let t = 0; t < rows; t += 1) ROWS30[t].forEach((c, i) => { if (c && i > 1 && i < 39) live.push(cellAt(t, i)); });
    const curve = Array.from({ length: 41 }, (_, k) => { const v = Math.exp(-k / 10); return [-4.2 + k * 0.1, -1.9 + Math.round(v * 20) / 20 * 1.2, 0.3]; });
    return [
      { id: 'warp', kind: 'tubes', material: 'thread', channel: 1, solid: s, paths: Array.from({ length: 11 }, (_, k) => [[-3.6 + k * 0.72, 1.8, -0.1], [-3.6 + k * 0.72, -1.9, -0.1]]), thick: 0.02, grains: 300 },
      { id: 'woven', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.085, points: live.length ? live : [[0, 1.7, 0]], tint: '#e8b04a', grains: 300 },
      { id: 'column', kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, 4.4, 5.0), a: [0, 1.85, 0.1], b: [0, 1.85 - rows * CELL, 0.1], thick: 0.03, grains: 0 },
      ...Array.from({ length: 8 }, (_, r) => textProp(`rule${r}`, `${(r >> 2) & 1}${(r >> 1) & 1}${r & 1}→${(30 >> r) & 1}`, [-4.1 + (r % 2) * 0.0, 1.5 - r * 0.42, 0.2], { height: 0.2, material: 'chalk', channel: 3, solid: s * fade(local, 4.2, 4.8) })),
      { id: 'steps', kind: 'tubes', material: 'brass', channel: 2, solid: s * fade(local, 19.6, 20.4), paths: [curve], thick: 0.03, grains: 0 },
    ];
  },
  labels(local) {
    return [
      L('per', `centre column, 200 rows: period ≤ 64? ${PERIOD ? PERIOD : 'none'}`, [2.6, -0.4, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 8.2, 8.8, this.dur - 0.8, this.dur) }),
      L('lv', 'above: no rule of conduct · below: eight rules, never broken', [0, 2.35, 0], { tone: 'light', size: 'xs', alpha: fade(local, 15.8, 16.4, this.dur - 0.8, this.dur) }),
      L('q', `e^(−t) in 20 levels: largest error ${Q20.toFixed(3)}`, [-2.6, -2.2, 0.3], { tone: 'sand', size: 'xs', alpha: fade(local, 19.8, 20.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 7: revisions -------------------------------------------------------------------------------------------------------
const SEAT = (i) => [-3.0 + i * 3.0, -0.6, 0];
const revisions = {
  id: 'revisions', dur: 24, title: 'Revisions, and why to keep the test',
  beats: [
    { at: 0.4, say: 'Revisions: a Nobel judge, a computer judge, or two judges for one witness.' },
    { at: 4.2, say: 'A laureate is harder to bluff, but has no skill at spotting programs.' },
    { at: 8.0, say: 'A computer judge tests whether one program models another: who certifies the judge?' },
    { at: 11.4, say: 'Two judges pool strengths, and blur who decides.' },
    { at: 14.8, say: 'Keep Turing\'s test: a judge told to use all their wits is the safeguard.' },
    { at: 18.6, say: 'The Ricercar ends with Babbage and Turing each questioning the other\'s screen.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 10.0, [0, 0.2, 0]) }, { at: 24, ...FRONT(9.8, 1.3, 0.5, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const back = ease((local - 14.8) / 1.2); const keep = s * (1 - back);
    return [
      ...[0, 1, 2].map((i) => ({ id: `desk${i}`, kind: 'slab', material: 'stone', channel: 1, solid: keep, pos: X(SEAT(i), 0, -0.7, 0), size: [2.2, 0.2, 1.0], grains: 200 })),
      { id: 'laureate', kind: 'spheres', material: 'gold', channel: 2, solid: keep, radius: 0.3, points: [X(SEAT(0), 0, 0, 0)], grains: 60 },
      { id: 'medal', kind: 'disc', material: 'gold', channel: 2, solid: keep, pos: X(SEAT(0), 0, -0.25, 0.32), radius: 0.12, thick: 0.03, grains: 0 },
      { id: 'cjudge', kind: 'gear', material: 'brass', channel: 2, solid: keep, pos: X(SEAT(1), 0, 0.1, 0), radius: 0.4, teeth: 10, angle: local, thick: 0.14, grains: 0 },
      { id: 'pair', kind: 'spheres', material: 'stone', channel: 2, solid: keep, radius: 0.26, points: [X(SEAT(2), -0.4, 0, 0), X(SEAT(2), 0.4, 0, 0)], tint: '#d8b48c', grains: 60 },
      { id: 'desk', kind: 'slab', material: 'stone', channel: 1, solid: s * back, pos: [0, -1.3, 0], size: [2.6, 0.2, 1.1], grains: 0 },
      { id: 'judge', kind: 'spheres', material: 'gold', channel: 2, solid: s * back, radius: 0.3, points: [[0, -0.6, 0]], grains: 0 },
      { id: 'lantern', kind: 'lens', material: 'glass', channel: 2, solid: s * back, pos: [0, 0.4, 0], radius: 0.3, thick: 0.3, tint: '#ffd88a', grains: 0 },
      ...[-1, 1].map((d) => ({ id: `screen${d}`, kind: 'slab', material: 'glass', channel: 1, solid: s * fade(local, 18.6, 19.4), pos: [d * 2.8, 0.2, 0], size: [1.6, 1.1, 0.06], tint: '#9fc4ff', grains: 0 })),
    ];
  },
  labels(local) {
    const a = fade(local, 3.0, 3.6, 14.4, 14.8);
    return [
      L('l0', 'fixes: bluffing · adds: no skill with programs', X(SEAT(0), 0, 1.0, 0), { tone: 'sand', size: 'xs', alpha: a * fade(local, 4.4, 5.0) }),
      L('l1', 'fixes: gullibility · adds: who judges the judge?', X(SEAT(1), 0, 1.5, 0), { tone: 'sand', size: 'xs', alpha: a * fade(local, 8.2, 8.8) }),
      L('l2', 'fixes: one blind spot · adds: who decides?', X(SEAT(2), 0, 1.0, 0), { tone: 'sand', size: 'xs', alpha: a * fade(local, 11.6, 12.2) }),
      L('wits', 'the original, with a judge using all their wits', [0, 1.3, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 15.6, 16.2, this.dur - 0.8, this.dur) }),
      L('bt', 'Babbage ⇄ Turing: each suspects the other\'s screen', [0, -2.0, 0], { tone: 'light', size: 'xs', alpha: fade(local, 19.0, 19.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- rigor -----------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d12.width': P('the 95% band of a 30% error rate narrows as the games grow, from wider than the whole scale at one game to ±4.5 points at 400', () => {
    let cases = 0; let prev = Infinity;
    for (let n = 1; n <= 400; n += 1) { cases += 1; const w = halfWidth(P0, n); if (!(w < prev)) return { ok: false, cases, fault: `n=${n}` }; prev = w; }
    return W1 > 0.5 && Math.abs(W400 - 0.0449) < 0.001 ? { ok: true, cases } : { ok: false, cases, fault: 'ends' };
  }),
  'halting.d12.nine': P('nine objections, each with a claim, a reply and where the book takes it up; together they fill all six groups', () => {
    const ok = OBJECTIONS.length === 9 && OBJECTIONS.every((o, i) => o.n === i + 1 && o.claim && o.reply && o.book && GROUPS[o.group]) && Object.keys(GROUPS).every((g) => OBJECTIONS.some((o) => o.group === g));
    return ok ? { ok: true, cases: 9 } : { ok: false, cases: 9, fault: 'an objection' };
  }, { cases: 9, domain: 'Turing\'s nine objections' }),
  'halting.d12.metre': P('the syllable counter agrees with every word of its check list, and counts the line 10, with spring 9 and winter\'s 10', () => {
    let cases = 0; for (const [w, n] of SYLLABLE_CHECK) { cases += 1; if (syllables(w) !== n) return { ok: false, cases, fault: w }; }
    return M_SUMMER === 10 && M_SPRING === 9 && M_WINTER === 10 ? { ok: true, cases } : { ok: false, cases, fault: 'the line' };
  }),
  'halting.d12.rule30': P('rule 30\'s centre column over 200 rows repeats with no period from 1 to 64, though every cell obeys the same eight entries', () => {
    let cases = 0; const h = 100;
    for (let p = 1; p <= 64; p += 1) { cases += 1; let rep = true; for (let i = h; i + p < COL.length; i += 1) if (COL[i] !== COL[i + p]) { rep = false; break; } if (rep) return { ok: false, cases, fault: `period ${p}` }; }
    return { ok: true, cases };
  }),
  'halting.d12.levels': P('a curve drawn in n discrete levels is never off by more than half a level, for n = 1 to 20', () => {
    let cases = 0; for (let n = 1; n <= 20; n += 1) { cases += 1; if (quantize(n) > 1 / (2 * n) + 1e-12) return { ok: false, cases, fault: `n=${n}` }; }
    return { ok: true, cases };
  }),
};

const CAST = [
  part('the channel of the game', 'typewriter', 'iron', 'game', 'only typed strings reach the judge', 'a typewriter at the judge\'s desk, slips running to it from behind curtains', 'halting.d12.width',
    'a typewriter suggests the channel is the test; the test is the unbounded range of questions sent through it'),
  part('an objection', 'gong', 'brass', 'nine', 'each objection struck in turn, with its reply heard after', 'nine gongs on one beam, coloured by group', 'halting.d12.nine',
    'a gong rings by itself; an objection is answered only by an argument, and some groups overlap'),
  part('the metre of the line', 'metronome', 'chalk', 'viva', 'a line of verse has ten syllables to fill', 'a metronome ticking ten beats under the written line', 'halting.d12.metre',
    'syllables are counted by a heuristic; stress, which the metre really needs, is not computed'),
  part('a rule that surprises', 'loom', 'thread', 'surprise', 'eight fixed entries weave a column with no repeat', 'threads woven row by row by one rule card', 'halting.d12.rule30',
    'a loom only repeats its card; a program\'s surprise is about what its author can foresee, which no cloth shows'),
];

// ---- what holds each scene up (ep15-stand-m.js): thin rods on the channel and solidity of what they hold ----------------------
const byId = (ps) => Object.fromEntries(ps.filter((p) => p.id).map((p) => [p.id, p]));
const top = (p) => p.pos[1] + p.size[1] / 2; const bottom = (p) => p.pos[1] - p.size[1] / 2 + 0.004;
/** Four legs under a slab, inset from its corners, down to floorY. */
const legs4 = (p, { inset = 0.2, floorY = FLOOR } = {}) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], k) => rod(`${p.id}-leg${k}`, [p.pos[0] + sx * (p.size[0] / 2 - inset), bottom(p), p.pos[2] + sz * (p.size[2] / 2 - inset)], p, { floorY }));
/** One rod under each ball of a spheres prop, down to floorY. */
const under = (p, floorY, name = p.id) => p.points.map((q, k) => rod(`${name}-post${p.points.length > 1 ? k : ''}`, X(q, 0, -p.radius + 0.004, 0), p, { floorY }));
/** An axle post from a gear's hub down to floorY. */
const axle = (p, floorY) => rod(`${p.id}-post`, [p.pos[0], p.pos[1], p.pos[2]], p, { floorY });
/** A small foot plate where a post meets a wide top (so the post stands on it, not on a point). */
const foot = (r, floorY, radius = 0.08) => ({ id: `${r.id.replace(/-post$/, '')}-foot`, kind: 'disc', material: 'iron', tint: '#4a4440', grains: false, channel: r.channel, solid: r.solid,
  pos: [r.b[0], floorY + 0.01, r.b[2]], radius, thick: 0.02, rot: [Math.PI / 2, 0, 0] });
/** A lashing round the beam where a cord is tied (a thin ring about the beam's axis). */
const knot = (id, x, beam, p) => ({ id, kind: 'ring', material: 'brass', grains: false, channel: p.channel, solid: p.solid, pos: [x, beam.a[1], beam.a[2]], radius: beam.thick + 0.015, thick: 0.012, rot: [0, Math.PI / 2, 0] });
const FENCE_POSTS = [5, 11, 17, 23, 30]; // ring points between the stones' bearings, so no post runs through a stone
const STAND = {
  game: (ps) => { const q = byId(ps); const f = top(q.floor);
    return [...ps.map((p) => (p.id === 'whisker' ? floated(p, 'the 95% band beside the rate: a range drawn as a bar, a diagram')
      : p.id === 'tokens' ? floated(p, 'typed messages in flight from the booths to the screen') : p)),
    ...legs4(q.floor),
    ...[q.curtain0, q.curtain1].flatMap((c) => [-1, 1].map((sz, k) => rod(`${c.id}-post${k}`, [c.pos[0], bottom(c), c.pos[2] + sz * (c.size[2] / 2 - 0.15)], c, { floorY: f }))),
    ...under({ ...q.woman, solid: q.woman.solid }, f, 'booth1'), ...under({ ...q.woman, points: q.man.points }, f, 'booth0'),
    ...[-1, 1].map((sx, k) => rod(`typewriter-leg${k}`, [q.typewriter.pos[0] + sx * 0.35, bottom(q.typewriter), q.typewriter.pos[2]], q.typewriter, { floorY: f })),
    ...under(q.judge, f)]; },
  word: (ps) => { const q = byId(ps); const g = top(q.ground); const ring = q.fence.paths[0];
    const post = axle(q.machine, g);
    return [...ps, ...legs4(q.ground), ...FENCE_POSTS.map((i, k) => rod(`fence-post${k}`, X(ring[i], 0, -q.fence.thick + 0.004, 0), q.fence, { floorY: g })), post, foot(post, g)]; },
  nine: (ps) => { const { beam, mallet } = byId(ps); const m = mallet.points[0];
    return [...ps, ...[beam.a[0] + 0.05, beam.b[0] - 0.05].map((x, k) => rod(`beam-post${k}`, [x, beam.a[1] - beam.thick + 0.004, beam.a[2]], beam)),
      strut('mallet-cord', [m[0], beam.a[1], beam.a[2] + 0.09], X(m, 0, mallet.radius - 0.004, 0), mallet, { thick: 0.015 }), knot('mallet-knot', m[0], beam, mallet),
      ...ps.filter((p) => /^cord\d$/.test(p.id)).map((p) => knot(`${p.id}-knot`, p.a[0], beam, p))]; },
  viva: (ps) => { const { rail, metronome } = byId(ps);
    return [...ps.map((p) => (p.id === 'tickball' ? floated(p, 'the beat marker over the ten slots: a diagram of the metre') : p)),
      ...[rail.a[0] + 0.05, rail.b[0] - 0.05].map((x, k) => rod(`rail-post${k}`, [x, rail.a[1] - rail.thick + 0.004, rail.a[2]], rail)),
      rod('metronome-post', X(metronome.a, 0, -metronome.thick + 0.004, 0), metronome)]; },
  kinds: (ps, local) => { const q = byId(ps); const sorting = ease((local - 4.2) / 2.4) < 1;
    return [...ps.map((p) => (p.id === 'pebbles' && sorting ? floated(p, 'the ten disabilities laid out in a row to be read, then carried to their bowls: a diagram of the list') : p)), ...legs4(q.bench)]; },
  revisions: (ps) => { const q = byId(ps); const d = top(q.desk1);
    return [...ps, ...['desk0', 'desk1', 'desk2', 'desk'].flatMap((k) => legs4(q[k])),
      ...under(q.laureate, d), axle(q.cjudge, d), ...under(q.pair, d), ...under(q.judge, d), foot(under(q.judge, d)[0], d),
      rod('lantern-post', [q.lantern.pos[0], q.lantern.pos[1] - q.lantern.radius + 0.004, q.lantern.pos[2]], q.lantern, { floorY: q.judge.points[0][1] + q.judge.radius - 0.004 }),
      ...['screen-1', 'screen1'].flatMap((k) => [-1, 1].map((sx, j) => rod(`${k}-leg${j}`, [q[k].pos[0] + sx * 0.6, bottom(q[k]), q[k].pos[2]], q[k])))]; },
};
/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  game: [[0,[-0.37,1.37,-0.21],10.4], [4.8,[-0.36,-0.77,0.08],10.4], [15.6,[-0.36,0.03,-0.01],10.4]],
  word: [[0,[-0.03,0.29,-0.77],10.4], [5,[0.06,-1.21,0.3],10.4]],
  nine: [[0,[-0.08,1.5,-0.2],10.57], [4,[-0.05,0.18,-0.02],10.4]],
  viva: [[0,[-0.04,1.62,-0.05],10.03], [4.8,[-0.04,-0.13,0.04],10]],
  kinds: [[0,[0,1,-0.13],8.5], [5,[0,0.03,-0.01],8.5], [8.8,[0.01,0.04,0],9.75]],
  surprise: [[0,[0.02,1.3,-0.07],9.81], [5,[-1.65,0.03,0.03],6.5], [8.8,[1,0.03,0.03],7], [16.4,[-1.65,-0.01,0.07],6.5]],
  revisions: [[0,[-0.05,1.49,-0.12],9.99], [5,[-0.02,-1.12,0.09],10], [15.6,[0.03,-0.67,0.08],10]],
});
const SCENES = phonedScenes([game, word, nine, viva, kinds, surprise, revisions].map((s) => (STAND[s.id] ? standing(s, STAND[s.id]) : s)), FRAMES);

const DIVE = makeDive({
  id: 'ep15d12', title: 'Nine objections',
  scenes: SCENES,
  credit: { text: 'Computing Machinery and Intelligence; Turing test; AI effect, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Computing_Machinery_and_Intelligence', note: 'A deep dive of episode 15. Captions are original; Turing\'s objections and replies are paraphrased; the sonnet line is Shakespeare\'s (public domain); every count is computed (js/core/geb/turing18-cinema.js).' },
  cast: CAST, proofs: PROOFS,
});
const MODELS = Object.freeze(Object.fromEntries([word, kinds, surprise].map((s) => [s.id, s.model])));
export const { PLAY, INDEX, CREDIT } = DIVE;
export const makeEpisode = (o) => withModels(DIVE.makeEpisode(o), MODELS);
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS, MODELS };
