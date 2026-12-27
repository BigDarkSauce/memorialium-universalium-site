/**
 * Episode 9, deep dive 11: "What slips" (plan s6.dv5; docs/rebuild/geb-study/phase3/dl-contrafactus.md). The plan was made
 * for an analogy station that has no episode; it is hosted here, branching from "All levels at once", because the
 * dialogue's replays slip features layer by layer, from loose variables down to constants that never move.
 *   recast   wax objects pass a furnace and come out with their number slipped between one and two while the name stays
 *            (ten demi-doublets, one impossible: a two-sided Möbius strip); a glass globe on which every one of 36
 *            great circles reaches the antipode after exactly half a turn.
 *   lake     a frozen lake cut in section: each turn of a brass dial sends an ember glow one layer deeper, through the
 *            replays of the dialogue, to bedrock where nothing melts (addition stays commutative); the Moon kick (64 m to
 *            386 m) and four downs against three outs, all 64 settings of a six-feature world checked.
 *   rulers   a brass number ruler and a gold-studded ruler of powers of two: 129 rests a hair from 128 on one and falls off
 *            the other, where 256 sits on the next stud; a third, logarithmic, ruler puts 129 nearer again; then the frames
 *            of the afternoon close round everything.
 *   lantern  a brass magic lantern and its glass slides: reverses flip the play, odd counts end backward (1 to 24); a card
 *            in front of the lens fogs the picture; the second lens stays dashed on its shelf, an open question.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 9's piece helpers.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { DEMI, walk, antipodeOf, REPLAYS, range, G_EARTH, G_MOON, WORLD, derive, METRICS, rankAround, isPow2, direction } from '../../core/geb/analogy-cinema.js';
import { plate, words, window, fadeIn, VIEW } from './ep09-parts.js';
import { lab, set, cloud, trail, flame, every } from './ep01-parts.js';
import { stood, legs, rod, pin, floated } from './ep09-stand-f.js';
import { phonedPlay } from './ep07-stand.js';

const FLOOR = -1.9;
const r1 = (x) => Math.round(x);
// ---- scene 1: the furnace and the globe -----------------------------------------------------------------------------------
const PASS = (k) => 2.5 + k * 1.3;
const FURNACE = [0, -1.3, 0];
function recast(l) {
  const shown = DEMI.slice(0, 8);
  return [
    { kind: 'slab', material: 'wax', channel: 1, pos: [0, FLOOR - 0.12, 0], size: [8.6, 0.24, 2.4], tint: '#6b4a2c', g: 240 },
    { kind: 'bowl', material: 'iron', channel: 1, pos: FURNACE, radius: 0.55, depth: 0.4, g: 120, to: 1 },
    flame([FURNACE[0], FURNACE[1] - 0.1, 0], { g: 400, h: 0.9, w: 0.3, to: 1 }),
    ...shown.flatMap((d, k) => {
      const t = (l - PASS(k)) / 3; const x = Math.max(-3.8, Math.min(3.8, -3.6 + (t + 0.95) * 3.7)); const after = x > 0; const n = after ? d.slipped : d.real;
      return [0, 1].map((u) => ({ id: `w${k}-${u}`, kind: 'slab', material: 'wax', channel: 2, pos: [x + (u - 0.5) * 0.3, -1.6 + Math.floor(k / 4) * 0 , 0.72 + (k % 4) * 0.0], size: [0.24, 0.42, 0.24], tint: after ? '#d9a64a' : '#c48a3a', alpha: (u < n ? 1 : 0) * (Math.abs(x) < 3.7 ? 1 : 0), grains: false, g: 20, to: 1 }));
    }),
    // the plated Möbius strip, cracked; the globe and its great circles
    { kind: 'band', material: 'brass', channel: 2, path: Array.from({ length: 33 }, (_, q) => { const a = (q / 32) * Math.PI * 2; return [-2.2 + 0.8 * Math.cos(a), 0.3 + 0.5 * Math.sin(a), 0]; }), width: 0.22, twist: 1, closed: true, g: 200, from: 1 },
    { kind: 'spheres', material: 'glass', channel: 2, points: [[1.8, 0.2, 0]], radius: 1.1, g: 300, from: 1 },
    trail('light', Array.from({ length: 6 }, (_, h) => Array.from({ length: 13 }, (_, q) => { const p = walk(0.9, 0, (h / 6) * Math.PI * 2, (q / 12) * Math.PI); return [1.8 + 1.13 * p[1], 0.2 + 1.13 * p[2], 1.13 * p[0]]; })).flat(), { g: 900, from: 1, jitter: 0.01 }),
  ];
}

// ---- scene 2: the lake in section ---------------------------------------------------------------------------------------
const LAYER_Y = (d) => 0.9 - d * 0.42;
const depthAt = (l) => Math.max(0, Math.min(7, Math.floor((l - 2) / 2.6)));
function lake(l) {
  const d = depthAt(l);
  return [
    ...[1, 2, 3, 4, 5, 6].map((k) => ({ kind: 'slab', material: 'ice', channel: 1, pos: [-0.6, LAYER_Y(k), 0], size: [5.4, 0.38, 1.4], alpha: k === d ? 0.55 : 1, g: 80 })),
    { kind: 'slab', material: 'stone', channel: 1, pos: [-0.6, LAYER_Y(7) - 0.1, 0], size: [5.4, 0.55, 1.4], g: 160 },
    cloud('snow', [-0.6, LAYER_Y(1) + 0.24, 0], [4.8, 0.06, 1.2], { g: 400, k: 1.0 }),
    cloud('ember', [-0.6, LAYER_Y(1) + 0.4, 0.3], [4.6, 0.12, 0.6], { g: 300, k: 1.4 }),
    { id: 'glow', kind: 'slab', material: 'gold', channel: 3, pos: [-0.6, LAYER_Y(Math.max(1, Math.min(6.4, (l - 2) / 2.6))), 0.74], size: [5.2, 0.06, 0.04], alpha: d >= 7 ? 0.25 : 1, grains: false },
    { kind: 'bar', material: 'brass', channel: 2, a: [3.0, FLOOR, 0], b: [3.0, 0.8, 0], thick: 0.06, g: 40 },
    { kind: 'gear', material: 'brass', channel: 2, pos: [3.0, 1.1, 0.1], radius: 0.45, teeth: 10, angle: -d * (Math.PI / 4), thick: 0.12, g: 160 },
    // the second, small lake: the ball's shape lies shallow there
    { kind: 'slab', material: 'ice', channel: 1, pos: [3.0, -1.3, 0.6], size: [1.4, 0.3, 0.8], g: 60, from: 1 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [3.0, -1.65, 0.6], size: [1.4, 0.4, 0.8], g: 60, from: 1 },
  ];
}

// ---- scene 3: the rulers -----------------------------------------------------------------------------------------------------
const NX = (n) => (n - 128) * 0.26; const SX = (n) => (Math.log2(n) - 7) * 1.7;
function rulers(l) {
  const fall = Math.min(1, Math.max(0, (l - 8) / 1.2)); const logIn = Math.min(1, Math.max(0, (l - 13) / 2));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.25, 0], size: [8.4, 0.25, 2.6], g: 240 },
    { kind: 'slab', material: 'brass', channel: 1, pos: [0, -1.05, 0.7], size: [6.2, 0.12, 0.4], g: 120 },
    ...[120, 124, 128, 132, 136].map((n) => words(`n${n}`, String(n), [NX(n), -0.92, 0.95], 0.2, 'iron', { rot: [-Math.PI / 2.6, 0, 0] })),
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.05, -0.3], size: [6.2, 0.12, 0.4], g: 120 },
    { kind: 'spheres', material: 'gold', channel: 2, points: [64, 128, 256].map((n) => [SX(n), -0.92, -0.3]), radius: 0.09, g: 60 },
    // tokens: 128 and 129 on the number ruler; 129 falls from the studs; 256 on the next stud
    { kind: 'disc', material: 'gold', channel: 2, pos: [NX(128), -0.75, 0.75], radius: 0.16, thick: 0.05, g: 40 },
    { kind: 'disc', material: 'brass', channel: 2, pos: [NX(129), -0.75, 0.81], radius: 0.16, thick: 0.05, g: 40 },
    { id: 'fall', kind: 'disc', material: 'brass', channel: 2, pos: [SX(129) + 0.2 * fall, -0.75 - 1.0 * fall * fall, -0.3 + 0.6 * fall], radius: 0.16, thick: 0.05, g: 40 },
    { kind: 'disc', material: 'iron', channel: 2, pos: [SX(256), -0.75, -0.3], radius: 0.16, thick: 0.05, g: 40 },
    { id: 'logruler', kind: 'slab', material: 'glass', channel: 2, pos: [-6 + 6 * logIn, -1.05, -1.0], size: [6.2, 0.1, 0.35], g: 120 },
    // the frames of the afternoon, closing outward
    ...[1.4, 2.2, 3.1, 4.2].map((s, k) => trail('light', [[-s * 1.4, -s * 0.7, -0.2], [s * 1.4, -s * 0.7, -0.2], [s * 1.4, s * 0.7, -0.2], [-s * 1.4, s * 0.7, -0.2], [-s * 1.4, -s * 0.7, -0.2]], { g: 160 + 60 * k, from: 1, jitter: 0.01 })),
  ];
}

// ---- scene 4: the magic lantern -------------------------------------------------------------------------------------------------
const revAt = (l) => Math.max(0, Math.min(3, Math.floor((l - 3) / 2.4)));
function lantern(l) {
  const k = revAt(l); const back = direction(k) === 'backward'; const fog = Math.min(1, Math.max(0, (l - 17) / 2));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 200 },
    { kind: 'slab', material: 'brass', channel: 2, pos: [-2.8, -0.9, 0], size: [1.0, 0.9, 0.8], g: 160 },
    { kind: 'bar', material: 'brass', channel: 2, a: [-2.8, -0.45, 0], b: [-2.8, 0.1, 0], thick: 0.12, g: 30 },
    { kind: 'lens', material: 'glass', channel: 2, pos: [-2.2, -0.9, 0], radius: 0.28, thick: 0.1, rot: [0, Math.PI / 2, 0], g: 80 },
    trail('light', [[-2.1, -0.9, 0], [1.4, 0.2, 0]], { g: 160, jitter: 0.6 }),
    { kind: 'slab', material: 'chalk', channel: 1, pos: [2.2, 0.2, -0.2], size: [2.8, 2.2, 0.06], g: 260 },
    { id: 'arrow', kind: 'text', text: back ? '<- play' : 'play ->', pos: [2.2, 0.2, -0.05], height: 0.5, material: 'iron', channel: 3, grains: false },
    // the rack of glass slides
    ...[0, 1, 2, 3].map((q) => ({ kind: 'slab', material: 'glass', channel: 2, pos: [-1.2 + q * 0.32, -1.6, 0.6], size: [0.06, 0.5, 0.5], g: 30 })),
    // the card before the lens, the fog, the second lens on a shelf (never solid)
    { kind: 'slab', material: 'chalk', channel: 2, pos: [-2.0, -0.9 + 1.2 * (1 - fog), 0], size: [0.05, 0.6, 0.6], g: 40, from: 1 },
    cloud('smoke', [2.2, 0.2, 0.1], [2.6, 2.0, 0.2], { g: 500, k: 0.8, from: 1 }),
    { kind: 'cloud', material: 'light', body: false, g: 200, k: 0.6, from: 1, points: (j, n) => { const a = (j / n) * Math.PI * 2; return [-0.8 + 0.28 * Math.cos(a), 1.2 + 0.28 * Math.sin(a), 0]; } },
  ];
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({recast: [[0, [0.03, -1.1, 0.03], 8.2], [7.4, [0.04, -1.51, 0.09], 8.2], [17.5, [-0.02, -0.43, 0.01], 8.17]], lake: [[0, [0.24, 0.18, -0.04], 8], [5.8, [0.23, -0.46, -0.01], 8], [26.9, [0.6, -0.46, -0.05], 8]], rulers: [[0, [-0.2, -0.36, -0.33], 6.66], [5.8, [-0.01, -1.1, 0.1], 5.25], [23.0, [0, -1.0, 0.2], 3.8], [27.4, [0, -1.0, 0.2], 3.3]], lantern: [[0, [-0.25, 0.55, -0.11], 8], [5.6, [-0.25, -0.53, -0.01], 8]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d11',
  title: 'What slips',
  scenes: [
    {
      id: 'recast', dur: 30, title: 'Demi-doublets',
      beats: [
        { at: 0.5, say: 'A tandem unicycle, a teeter-teeter, ping-ping: one joke, many costumes.' },
        { at: 5.4, say: 'A number slips between one and two; the name it defined stays.' },
        { at: 10.4, say: 'Some can be welded, some only said; one cannot exist at all.' },
        { at: 15.6, say: 'A Möbius strip has one side; plating two is a contradiction.' },
        { at: 20.4, say: 'The antipodes: half a world away along every road you take.' },
        { at: 25.2, say: 'Walk, and the point opposite you walks too.' },
      ],
      camera: [VIEW(1, [0, 0.4, 8.6], [0, -0.8, 0], 8.2), VIEW(15, [0, 0.4, 8.6], [0, -0.3, 0], 8.2), VIEW(30, [0.4, 0.5, 8.4], [0.2, 0.0, 0], 8.0)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 14.8, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'lake', dur: 30, title: 'Down through the layers',
      beats: [
        { at: 0.5, say: 'Each replay slips something deeper: a lake cut open, layer by layer.' },
        { at: 5.0, say: 'In bounds, then no rain: a variable, then a parameter.' },
        { at: 10.2, say: 'A round ball, then baseball: four downs must become three outs.' },
        { at: 15.4, say: `On the Moon a kick flies ${r1(range(25, G_MOON))} m, not ${r1(range(25, G_EARTH))} m. Then four dimensions.` },
        { at: 20.6, say: 'At bedrock nothing melts: addition stays commutative, 13 stays prime.' },
        { at: 25.4, say: 'In a backyard, the ball\'s shape lies near the surface.' },
      ],
      camera: [VIEW(1, [0, 0.0, 8.6], [0.2, -0.6, 0], 8.0), VIEW(16, [0, -0.2, 8.4], [0.2, -0.9, 0], 8.0), VIEW(30, [0.6, 0, 8.4], [0.6, -0.8, 0], 8.0)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 24.8, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'rulers', dur: 30, title: 'Nearly won',
      beats: [
        { at: 0.5, say: 'The winning ticket was 128. One friend held 129, another 256.' },
        { at: 5.0, say: 'On the number ruler 129 lies a hair away, 256 far off.' },
        { at: 9.4, say: 'On a ruler of powers of two, 129 has no place; 256 is next.' },
        { at: 13.8, say: 'A third ruler, logarithmic, puts 129 nearest again.' },
        { at: 18.4, say: 'In a lottery only an exact match counts. Both missed.' },
        { at: 22.6, say: 'So whose afternoon was this? The replay was the afternoon itself.' },
        { at: 26.8, say: 'Game, broadcast, afternoon, dialogue: frames of a story, not boxes.' },
      ],
      camera: [VIEW(1, [0, 1.8, 5.4], [0, -0.9, 0], 7.0), VIEW(20, [0, 1.6, 5.8], [0, -0.8, 0], 7.0), VIEW(30, [0, 0.6, 13], [0, 0, 0], 12)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 22.2, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'lantern', dur: 28, title: 'The lantern',
      beats: [
        { at: 0.5, say: 'A replay is a slide laid over the real play, with a caption.' },
        { at: 4.8, say: 'A reverse, a double, a triple: odd counts end backward.' },
        { at: 9.8, say: 'The announcer is the frame marker: he says what was changed.' },
        { at: 14.6, say: 'Change the arithmetic? That is a card before the lens itself.' },
        { at: 19.4, say: 'The picture fogs: arithmetic is the medium the scene is counted in.' },
        { at: 24.0, say: 'Could another lens exist? Left open.' },
      ],
      camera: [VIEW(1, [0, 0.4, 8.6], [-0.2, -0.4, 0], 8.0), VIEW(14, [-1.0, 0.6, 8.2], [-0.6, -0.4, 0], 8.0), VIEW(28, [0, 0.6, 8.8], [0, -0.2, 0], 8.2)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 14.0, dur: 1.6, lift: 0.4 }],
    },
  ],
}, PHONE));

// ---- what holds it up (ep09-stand-f.js): legs under the furnace, a stand under the strip and the globe, legs under the rulers'
// table, the lantern and its screen, a guide post the card slides down
const FLOOR_TOP = -1.785;
const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
const fixRecast = (ps) => { const m = byId(ps); const out = [...ps];
  if (m.has('recast1')) out.push(...legs('recast-furnace', m.get('recast1'), { spread: 0.3, floorY: FLOOR_TOP, thick: 0.03 }));
  if (m.has('recast19')) out.push(pin('recast-strip', m.get('recast19'), { x: -2.2, z: 0, floorY: FLOOR_TOP, thick: 0.025 }));
  if (m.has('recast20')) out.push(pin('recast-globe', m.get('recast20'), { floorY: FLOOR_TOP, thick: 0.03, up: 0.03 }));
  return out; };
const fixRulers = (ps, l) => { const m = byId(ps); const fall = (l - 8) / 1.2;
  const out = ps.map((p) => (p.id === 'fall' && fall > 0 && fall < 1 ? floated(p, 'the 129 token falling off the ruler of powers of two') : p));
  if (m.has('rulers0')) out.push(...legs('rulers-table', m.get('rulers0'), { spread: 0.42, thick: 0.035 }));
  return out; };
const fixLantern = (ps) => { const m = byId(ps); const out = [...ps];
  if (m.has('lantern1')) out.push(...legs('lantern-body', m.get('lantern1'), { spread: 0.36, thick: 0.03 }));
  if (m.has('lantern5')) out.push(...legs('lantern-screen', m.get('lantern5'), { back: true, spread: 0.36 }));
  if (m.has('lantern11')) out.push(rod('lantern-card-guide', [-2.0, 0.6, -0.33], m.get('lantern11'), { thick: 0.02 }));
  return out; };

const SETS0 = {
  recast: set('recast', recast, (l, end) => {
    const k = Math.max(0, Math.min(7, Math.floor((l - PASS(0) - 1.0) / 1.3))); const d = DEMI[k];
    return [
      lab('d', `${d.name}: ${d.part} ${d.real} → ${d.slipped} · ${d.kind}`, [0, 0.4, 0.6], { tone: d.kind === 'impossible' ? 'ember' : 'gold', alpha: window(l, 3.2, 4.0, 14.2, 14.6) }),
      lab('m', 'two-sided Möbius strip: cannot be made', [-2.2, -0.6, 0.4], { tone: 'ember', size: 'sm', alpha: window(l, 16, 16.8) * end(0) }),
      lab('a', `36 headings, each reaches the antipode after half a turn (πR ≈ ${r1(Math.PI * 6371)} km)`, [1.8, 1.7, 0], { tone: 'gold', size: 'xs', alpha: window(l, 21, 21.8) * end(0) }),
      lab('brk', 'the skeleton lives in words; some members can be said but not made', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: end(26) }),
    ];
  }),
  lake: set('lake', lake, (l, end) => {
    const d = depthAt(l); const r = REPLAYS[Math.max(0, d - 1)];
    return [
      lab('r', d ? `${d}: ${r.change} · ${r.layer}${r.shown ? '' : ' · refused'}` : 'turn the dial', [-0.6, 1.6, 0], { tone: r.shown ? 'gold' : 'ember', alpha: window(l, 2, 2.8, 24.4, 24.8) }),
      lab('w', `six features, 64 settings: with the repair all coherent; carried by number, ${Array.from({ length: 64 }, (_, s) => derive(s, false)).filter((w) => !w.coherent).length} break`, [-0.6, -2.3, 1.0], { tone: 'light', size: 'xs', alpha: window(l, 10.6, 11.4, 24.4, 24.8) }),
      lab('s', 'here the half-flat ball lies shallow: layers depend on the frame', [2.0, -0.7, 0.8], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
    ];
  }),
  rulers: set('rulers', rulers, (l, end) => [
    lab('d', `difference: 129 is ${METRICS.difference(129, 128)}, 256 is ${METRICS.difference(256, 128)}`, [0, -0.2, 0.8], { tone: 'gold', size: 'sm', alpha: window(l, 5.2, 6.0, 21.6, 22.0) }),
    lab('p', `powers of two: 256 is ${METRICS.adjacency(256, 128)} stud away; 129 has no stud`, [0, -0.2, -0.3], { tone: 'gold', size: 'sm', alpha: window(l, 9.6, 10.4, 21.6, 22.0) }),
    lab('g', `log₂: 129 is ${METRICS.log2(129, 128).toFixed(3)} away, 256 is ${METRICS.log2(256, 128)}`, [0, -1.6, -1.0], { tone: 'light', size: 'sm', alpha: window(l, 14, 14.8, 21.6, 22.0) }),
    ...['the game', 'the broadcast', 'the afternoon', 'the dialogue'].map((t, k) => lab(`f${k}`, t, [0, [1.4, 2.2, 3.1, 4.2][k] * 0.7 + 0.15, -0.2], { tone: 'light', size: 'xs', alpha: window(l, 23 + k * 0.8, 23.6 + k * 0.8) * end(0) })),
    lab('brk', 'nearness is our metric projected onto worlds', [0, -3.3, -0.2], { tone: 'dim', size: 'xs', alpha: end(27) }),
  ]),
  lantern: set('lantern', lantern, (l, end) => [
    lab('rev', `reverses: ${revAt(l)} → ${direction(revAt(l))} (odd counts end backward, 1 to 24 checked)`, [1.0, 1.7, 0], { tone: 'gold', size: 'sm', alpha: window(l, 3.4, 4.2, 13.6, 14.0) }),
    lab('sj', 'a second lens? (Superjunc: left open)', [-0.8, 1.7, 0], { tone: 'dim', size: 'sm', alpha: end(24.2) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The workshop of replays', anchors: Object.freeze([
  Object.freeze({ noun: 'wax', shares: 'melted and recast with a part doubled or lost' }),
  Object.freeze({ noun: 'globe', shares: 'every road from a point meets at its opposite' }),
  Object.freeze({ noun: 'glacier', shares: 'layers laid down over layers, deepest the oldest' }),
  Object.freeze({ noun: 'ruler', shares: 'puts numbers at distances by one rule of spacing' }),
  Object.freeze({ noun: 'lantern', shares: 'throws one slide through one lens onto a screen' }),
  Object.freeze({ noun: 'pane', shares: 'a sheet of glass that tints what passes through' }),
]) });
export const CAST = Object.freeze([
  part('a demi-doublet', 'wax', 'wax', 'recast', 'a number slips between one and two while the name stays', 'wax pairs recast with a part doubled or lost', 'analogy.demi',
    'the skeleton is conceptual; some members exist only as phrases'),
  part('the receding antipodes', 'globe', 'glass', 'recast', 'the point opposite me lies half a world away by every road', 'a glass globe whose great circles all meet at one point', 'analogy.demi',
    'a globe is fixed; the opposite point of a walker moves with the walker'),
  part('layers of slippability', 'glacier', 'ice', 'lake', 'variables, parameters and constants slip in order of depth', 'a frozen lake melted layer by layer', 'analogy.layers',
    'the same feature sits deep in one lake and shallow in another; fixed strata cannot show that'),
  part('a metric of nearness', 'ruler', 'brass', 'rulers', 'which ticket was nearer depends on the ruler', 'a number ruler beside a ruler of powers of two', 'analogy.rulers',
    'the lottery recognises neither ruler; only an exact match wins'),
  part('the frame marker', 'lantern', 'brass', 'lantern', 'the announcer tags each replay as hypothetical', 'a magic lantern laying captioned slides over the play', 'analogy.reverse',
    'arithmetic is not a slide; when the lens is touched, the picture fogs'),
  part('a replay', 'pane', 'glass', 'lantern', 'one change laid over the record of the play', 'glass slides in a rack', 'analogy.reverse',
    'a slide changes one picture; a replay runs the change forward'),
]);

export const PROOFS = Object.freeze({
  'analogy.demi': P('in all ten demi-doublets the slipped part goes from one to two or two to one while the name stays, and only the Möbius strip is impossible; on a sphere 36 great circles from one point all reach its antipode after half a turn', () => {
    let cases = 0;
    for (const d of DEMI) { cases += 1; if (![1, 2].includes(d.real) || d.slipped !== 3 - d.real || (d.kind === 'impossible') !== d.name.includes('Möbius')) return fail(cases, d.name); }
    const a = antipodeOf(0.9, 0);
    for (let h = 0; h < 36; h += 1) { cases += 1; const p = walk(0.9, 0, (h / 36) * Math.PI * 2, Math.PI); if (Math.hypot(...p.map((x, k) => x - a[k])) > 1e-9) return fail(cases, `heading ${h}`); }
    return { ok: true, cases };
  }),
  'analogy.layers': P('the replays go strictly deeper and only the last is refused; all 64 settings of six features are coherent with the repair and break without it exactly when the play is baseball on a fourth down; the kick goes 64 m on Earth and 386 m on the Moon', () => {
    let cases = 0;
    for (let k = 1; k < REPLAYS.length; k += 1) { cases += 1; if (REPLAYS[k].depth <= REPLAYS[k - 1].depth || REPLAYS[k].shown !== (k < REPLAYS.length - 1)) return fail(cases, REPLAYS[k].change); }
    for (let s = 0; s < 64; s += 1) { cases += 1; const w = derive(s); const raw = derive(s, false); if (!w.coherent || raw.coherent === (w.baseball && w.fourthDown)) return fail(cases, `setting ${s}`); }
    cases += 1; if (r1(range(25, G_EARTH)) !== 64 || r1(range(25, G_MOON)) !== 386 || WORLD.length !== 6) return fail(cases, 'ranges');
    return { ok: true, cases };
  }),
  'analogy.rulers': P('for every number from 100 to 300 it has a place on the stud ruler exactly when it is a power of two; by difference and by log₂ 129 is nearer to 128 than 256, by studs 256 is the nearest', () => {
    const r = every(Array.from({ length: 201 }, (_, k) => 100 + k), (n) => (Number.isFinite(METRICS.adjacency(n, 128)) === (isPow2(n) && n !== 128) || n === 128) || 'stud');
    if (!r.ok) return r;
    const near = (m) => rankAround(128, 100, 300, m).findIndex((x) => x.n === 129) < rankAround(128, 100, 300, m).findIndex((x) => x.n === 256);
    return near('difference') && near('log2') && rankAround(128, 100, 300, 'adjacency')[0].n === 256 ? { ok: true, cases: r.cases + 3 } : fail(r.cases, 'ranks');
  }),
  'analogy.reverse': P('for 1 to 24 reversals the play ends backward exactly when the count is odd (each reverse flips the direction once)', () => every(Array.from({ length: 24 }, (_, k) => k + 1), (n) => {
    let dir = 1; for (let i = 0; i < n; i += 1) dir = -dir; return (direction(n) === (dir < 0 ? 'backward' : 'forward')) || 'parity';
  }), { cases: 24, domain: '1 to 24 reversals' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Counterfactual conditional; Antipodes; Möbius strip; Commutative property, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Counterfactual_conditional',
  note: 'A deep dive planned for an analogy station that has no episode, hosted on episode 9 and branching from "All levels at once". The dialogue is retold, not quoted; the furnace, lake, rulers and lantern are our own pictures; every count, distance, range and parity is computed.',
});

const SETS = { ...SETS0, recast: stood(SETS0.recast, fixRecast), rulers: stood(SETS0.rulers, fixRulers), lantern: stood(SETS0.lantern, fixLantern) };
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
