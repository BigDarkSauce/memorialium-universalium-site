// Round 3 rebuilds of props the example scenes lean on (critic round 2, items 7 and 10, and the
// props scored 2): the sun hangs with no stand, the leaf lies on the ground, the membrane is two
// leaflets of lipids round a channel (no slab), the wire is a test lead with clips, the queue lane
// holds what waits in it (people in a line, parcels on a belt, packets in a buffer), and the
// block packet is a datagram: header, payload, checksum.

import { part, box, cylinder, sphere, capsule, lathe, extrude, tube, torus, decal, roundRect, TAU, glow, heat, count, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
const word = (text, max) => String(text ?? '').replace(/[^A-Za-z0-9 .+-]/g, '').trim().toUpperCase().slice(0, max);

// ---------------------------------------------------------------- sun

/** The sun hangs in the air: a disc with a bright heart, a corona of points, and darts of light leaving it toward the ground in front. */
export const sun = {
  family: 'heat',
  build() {
    const C = [0, 0.1, 1.0];
    const S = [0.1, -0.55, 0];
    const R = 0.25;
    const disc = sphere(R, { seg: 24, rows: 14, squash: [1, 0.42, 1] }).at(...C);
    const heart = sphere(R * 0.6, { seg: 16, rows: 8, squash: [1, 0.3, 1], bare: true }).at(C[0] - 0.045, C[1] - 0.072, C[2] + 0.05);
    const points = 12;
    const star = Array.from({ length: points * 2 }, (_, i) => { const a = (TAU * i) / (points * 2) + PI / 2; const r = i % 2 ? R * 1.14 : R * (i % 4 ? 1.62 : 1.86); return [r * Math.cos(a), r * Math.sin(a)]; });
    const corona = extrude(star, 0.03, 0, { corner: 9 }).upright().at(C[0], C[1] + 0.05, C[2]);
    // light on its way: short darts in three lanes, none of them reaching the ground (nothing here can be read as a leg)
    const from = [C[0], C[1] - 0.1, C[2] - R * 0.5];
    const darts = [-0.16, 0, 0.16].flatMap((dx, lane) => [0.3, 0.52].map((t, k) => {
      const to = [S[0] + dx * 1.6, S[1], 0.5];
      const d = to.map((c, i) => c - from[i]);
      const u = t + (lane === 1 ? 0.08 : 0);
      return cylinder(0.022, 0.11 - 0.02 * k, { r2: 0.004, seg: 6 }).aim(d).at(from[0] + dx * 0.6 + d[0] * u, from[1] + d[1] * u, from[2] + d[2] * u);
    }));
    return {
      parts: [part('corona', 'ember', null, corona), part('disc', 'ember', 'c', disc), with_(part('heart', 'wax', 'c', heart), { outline: 0 }), with_(part('beams', 'wax', 'c', ...darts), { outline: 0.35 })],
      anchors: { centre: C, top: [0, C[1], C[2] + R * 1.9] },
      sockets: { out: { at: [C[0], C[1] - 0.12, C[2] - R * 0.4], dir: [0, -0.6, -0.8] } },
      channels: {
        // glow: how far the light reaches out of the disc
        glow: (m, v) => {
          const k = clamp01(v);
          m.pose('beams', scaleAbout(from, k < 0.04 ? 0 : 0.45 + 0.55 * k));
          m.tint('disc', 'wax', 'c', (1 - k) * 0.7);
          m.glow(['disc', 'heart', 'beams'], k * 0.3);
        },
        // heat: the corona reddens and swells
        heat: (m, v) => { const k = clamp01(v); m.tint('corona', 'cloth', 'a', k * 0.8); m.pose('corona', scaleAbout(C, 0.9 + 0.22 * k, 1, 0.9 + 0.22 * k)); },
      },
      ranges: { glow: [0, 1, 1], heat: [0, 1, 0.4] },
      paths: { beam: [from, [from[0] + (S[0] - from[0]) * 0.55, from[1] + (S[1] - from[1]) * 0.55, from[2] + (0.5 - from[2]) * 0.55]] },
      footprint: { w: 0.94, d: 0.7 }, eye: [C[0], C[1] - 0.12, C[2]],
    };
  },
};

// ---------------------------------------------------------------- leaf

/** A broad leaf lying on the ground, nearly flat: two halves that meet in a shallow fold at the midrib, a low arch, a curled tip and a stalk. */
export const leaf = {
  family: 'life',
  build(p) {
    const [L, Wd, N] = [1.1, 0.36, 14];
    const half = (t) => Wd * Math.sin(PI * Math.min(1, t) ** 0.62) ** 0.85 * (1 - 0.3 * t);
    const edge = Array.from({ length: N + 1 }, (_, i) => [L * (i / N), half(i / N)]);
    const fold = 0.13;
    const side = (s) => {
      const outline = s > 0 ? [[0, 0], ...edge.slice(1, -1), [L, 0]] : [[0, 0], [L, 0], ...edge.slice(1, -1).reverse().map(([x, y]) => [x, -y])];
      const sheet = extrude(outline, 0.012, 0, { corner: 9 });
      sheet.strokes = sheet.strokes.slice(1, 2);
      const veins = [0.14, 0.27, 0.4, 0.53, 0.66, 0.79].map((t) => tube([[L * t, 0, 0.014], [L * (t + 0.07), s * half(t + 0.07) * 0.5, 0.014], [L * (t + 0.13), s * half(t + 0.13) * 0.9, 0.013]], 0.007, { radial: 4, seg: 4, taper: (u) => 1 - 0.6 * u, caps: false }));
      return { sheet: sheet.rot(s * fold, 0, 0), veins: veins.map((v) => v.rot(s * fold, 0, 0)) };
    };
    // it rests on its stalk end and its edges; the middle rises a little and the tip curls up
    const arch = (q) => { const t = q[0] / L; return [q[0], q[1], q[2] + 0.07 * Math.sin(PI * Math.min(1, t)) + 0.05 * t ** 4 + 0.015 * Math.sin(t * 9) * Math.abs(q[1]) / Wd]; };
    const place = (s) => s.warp(arch, 70).rot(0, 0, 0.1).at(-0.5, 0, 0.02);
    const [a, b] = [side(1), side(-1)];
    const rib = place(tube([[0, 0, 0.012], [L * 0.5, 0, 0.012], [L * 0.98, 0, 0.012]], 0.016, { radial: 5, seg: 10, taper: (t) => 1 - 0.75 * t, caps: false }));
    const stalk = tube([[-0.5, 0, 0.032], [-0.6, -0.012, 0.03], [-0.7, -0.03, 0.014]], 0.018, { radial: 6 });
    const S = [-0.5, 0, 0.02];
    const blade = ['lit', 'shade', 'veins', 'rib'];
    return {
      parts: [part('shade', 'wood', p.tone ?? 'e', place(b.sheet)), part('lit', 'leaf', p.tone ?? 'e', place(a.sheet)), with_(part('veins', 'clay', 'e', ...a.veins.map(place), ...b.veins.map(place)), { outline: 0 }), with_(part('rib', 'clay', 'e', rib), { outline: 0.4 }), part('stalk', 'leaf', 'c', stalk)],
      anchors: { tip: [0.58, 0.11, 0.08], stalk: [-0.7, -0.03, 0.01], top: [0.05, 0, 0.14], centre: [0, 0, 0.08] },
      sockets: { stalk: { at: [-0.7, -0.03, 0.01], dir: [-1, 0, 0] }, light: { at: [0.05, 0, 0.2], dir: [0, 0, 1] }, top: { at: [0.02, 0, 0.1], dir: [0, 0, 1] } },
      channels: {
        glow: glow(['lit'], 'brass', null, 0.35),
        // level: the water in the leaf. A dry leaf yellows on its shaded half and curls up from the ground
        level: (m, v) => { const dry = 1 - clamp01(v); m.tint('shade', 'wood', 'c', dry); m.pose(blade, rotAbout(S, [0, 1, 0], -dry * 0.25)); },
      },
      ranges: { glow: [0, 1, 0], level: [0, 1, 1] },
      footprint: { w: 1.34, d: 0.76 }, eye: [0, 0, 0.2],
    };
  },
};

// ---------------------------------------------------------------- membrane

/**
 * A patch of bilayer seen in section: an outer leaflet of lipids in one colour and an inner leaflet in another, heads
 * out and two tails each toward the middle, with a channel protein of six staves through it. `width` opens the channel,
 * `count` is how many solutes there are (they stand outside, in the pore and inside).
 */
export const membrane = {
  family: 'matter',
  build(p) {
    const [W, D, M, GAP] = [1.4, 0.44, 0.5, 0.2];
    const [NX, NY] = [11, 3];
    const heads = { out: [], in: [] };
    const tails = { out: [], in: [] };
    for (let i = 0; i < NX; i += 1) {
      const x = -W / 2 + 0.06 + ((W - 0.12) * i) / (NX - 1);
      if (Math.abs(x) < 0.19) continue;
      for (let j = 0; j < NY; j += 1) {
        const y = -D / 2 + 0.07 + ((D - 0.14) * j) / (NY - 1);
        const bob = 0.012 * Math.sin(i * 1.7 + j * 2.3);
        for (const [key, s] of [['out', 1], ['in', -1]]) {
          const z = M + s * (GAP + bob);
          heads[key].push(sphere(0.058, { seg: 8, rows: 5, bare: !(j === 0 && i === 0) }).at(x, y, z));
          // tails are drawn on the rows the reader sees: the front row whole, the others as one stroke
          const two = j === 0 ? [-0.022, 0.022] : [0];
          for (const dx of two) tails[key].push(tube([[x + dx, y, z - s * 0.05], [x + dx * 1.5 + 0.012 * Math.sin(i + j), y, M + s * 0.09], [x + dx, y, M + s * 0.015]], j === 0 ? 0.011 : 0.009, { radial: 4, seg: 3, caps: false }));
        }
      }
    }
    const stave = (k) => { const a = (TAU * k) / 6; return capsule(0.05, 0.56, { seg: 8, cap: 3 }).at(0.115 * Math.cos(a), 0.115 * Math.sin(a) * 1.2, M); };
    const staves = Array.from({ length: 6 }, (_, k) => part(`gate${k}`, 'leaf', p.tone ?? 'e', stave(k)));
    const solutes = [[0, 0, M + 0.56], [-0.26, 0.06, M + 0.5], [0.3, -0.08, M + 0.54], [-0.5, -0.06, M + 0.46], [0.54, 0.08, M + 0.48], [0, 0, M + 0.04], [0.03, 0, M - 0.42], [-0.24, -0.06, M - 0.46]];
    const dots = solutes.map(([x, y, z], i) => with_(part(`solute${i}`, 'brass', null, sphere(0.04, { seg: 8, rows: 5, bare: true }).at(x, y, z)), { outline: 0.6 }));
    return {
      parts: [
        with_(part('tailsOut', 'wax', 'c', ...tails.out), { outline: 0.3 }), with_(part('tailsIn', 'wax', 'c', ...tails.in), { outline: 0.3 }),
        with_(part('outer', 'cloth', 'a', ...heads.out), { outline: 0.7 }), with_(part('inner', 'cloth', 'd', ...heads.in), { outline: 0.7 }),
        ...staves, ...dots,
      ],
      anchors: { pore: [0, 0, M + 0.32], outside: [0, 0, M + 0.56], inside: [0, 0, M - 0.42], sheet: [0.45, -D / 2, M], top: [0, 0, M + 0.6] },
      sockets: { outside: { at: [0, 0, M + 0.58], dir: [0, 0, 1] }, inside: { at: [0, 0, 0.03], dir: [0, 0, -1] } },
      channels: {
        count: count('solute'),
        // width: the staves of the channel stand apart and the pore opens
        width: (m, v) => { const k = clamp01(v); staves.forEach((q, i) => { const a = (TAU * i) / 6; m.pose(q.id, shift((k - 0.6) * 0.07 * Math.cos(a), (k - 0.6) * 0.07 * Math.sin(a) * 1.2, 0)); }); },
      },
      ranges: { count: [0, 8, 8], width: [0, 1, 0.8] },
      paths: { through: [[0, 0, M + 0.56], [0, 0, M - 0.42]] },
      footprint: { w: W + 0.06, d: D + 0.06 }, eye: [0, 0, M],
    };
  },
};

// ---------------------------------------------------------------- wire

/** A test lead: an insulated wire with a loop in it and a crocodile clip at each end. `width` is how heavy the conductor is. */
export const wire = {
  family: 'electricity',
  build(p) {
    const Z = 0.05;
    const loop = Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + (TAU * i) / 8; return [0.15 * Math.cos(a), 0.14 + 0.15 * Math.sin(a), Z + 0.012 * i]; });
    const run = [[-0.62, 0, Z], [-0.42, -0.02, Z], [-0.2, -0.04, Z], ...loop, [0.2, 0.03, Z + 0.1], [0.42, 0.02, Z], [0.62, 0, Z]];
    const sheath = tube(run, 0.04, { radial: 8, seg: 64, caps: false });
    const clip = (s) => {
      const x = (d) => s * (0.62 + d);
      const jaw = (up) => extrude([[0, 0], [0.24, 0.012 * up], [0.24, 0.034 * up], [0.2, 0.05 * up], [0, 0.05 * up]], 0.07, 0, { corner: 9 }).upright().rot(0, s > 0 ? 0 : PI, 0).at(x(0.04), 0.035, Z + 0.006 * up);
      const teeth = Array.from({ length: 4 }, (_, i) => [[x(0.16 + 0.03 * i), -0.037, Z + 0.016], [x(0.175 + 0.03 * i), -0.037, Z - 0.012], [x(0.19 + 0.03 * i), -0.037, Z + 0.016]]);
      const boot = lathe([[0.04, 0], [0.058, 0.02], [0.058, 0.12], [0.045, 0.14]], { seg: 10 }).rot(0, s * PI / 2, 0).at(s * 0.6, 0, Z);
      const spring = cylinder(0.022, 0.09, { seg: 8 }).alongY().at(x(0.07), -0.045, Z + 0.004);
      return { jaws: [jaw(1), jaw(-1), spring], teeth, boot };
    };
    const [a, b] = [clip(-1), clip(1)];
    const jaws = part('clips', 'steel', null, ...a.jaws, ...b.jaws);
    jaws.strokes.push(...a.teeth, ...b.teeth);
    return {
      parts: [part('sheath', 'cloth', p.tone ?? 'a', sheath), part('boots', 'cloth', 'ink', a.boot, b.boot), jaws],
      anchors: { a: [-0.9, 0, Z], b: [0.9, 0, Z], mid: [0, 0.14, Z * 2], top: [0, 0.14, Z * 3] },
      sockets: { a: { at: [-0.9, 0, Z], dir: [-1, 0, 0] }, b: { at: [0.9, 0, Z], dir: [1, 0, 0] } },
      channels: {
        width: (m, v) => m.pose('sheath', scaleAbout([0, 0, Z], 1, 1, 0.6 + 0.9 * clamp01(v))),
        glow: glow(['sheath'], 'ember', 'c', 0.5),
      },
      ranges: { width: [0, 1, 0.5], glow: [0, 1, 0] },
      paths: { run: [[-0.9, 0, Z], ...run, [0.9, 0, Z]] },
      footprint: { w: 1.84, d: 0.62 }, eye: [0, 0, 0.12],
    };
  },
};

// ---------------------------------------------------------------- packet (variant "block"): a datagram

/** A datagram as a thing: a flat cartridge with a coloured address header, a payload window of bits and a checksum tail, travelling head first. */
export const datagram = {
  family: 'computing',
  build(p) {
    const [W, D, H, Z] = [0.56, 0.3, 0.2, 0.02];
    const body = extrude(roundRect(W, D, 0.03, 2), H, 0.016).at(0, 0, Z);
    const header = box(0.14, D + 0.012, H + 0.012, { over: 0.004 }).at(W / 2 - 0.1, 0, Z - 0.006);
    const tail = box(0.06, D + 0.012, H + 0.012, { over: 0.004 }).at(-W / 2 + 0.06, 0, Z - 0.006);
    const N = 6;
    const bits = Array.from({ length: N }, (_, i) => part(`bit${i}`, 'ink', null, box(0.032, 0.008, i % 3 === 1 ? 0.05 : 0.1, { over: 0 }).at(-W / 2 + 0.13 + 0.046 * i, -D / 2 - 0.004, Z + 0.05)));
    const marks = decal((pen) => { pen.text(word(p.label, 2) || 'IP', W / 2 - 0.1, Z + H / 2, 0.06); pen.rect(-0.045, Z + H / 2, 0.3, 0.13); }).upright().at(0, -D / 2 - 0.009, 0);
    const top = decal((pen) => { pen.line([[0.1, -0.06], [0.16, 0], [0.1, 0.06]]).line([[-0.2, 0], [0.14, 0]]); }).at(0, 0, Z + H + 0.002);
    return {
      parts: [part('payload', 'paper', null, body), part('header', 'cloth', p.tone ?? 'd', header), part('trailer', 'cloth', 'c', tail), ...bits.map((q) => with_(q, { outline: 0 })), part('marks', 'ink', 'paper', marks), part('arrow', 'ink', null, top)],
      anchors: { head: [W / 2, 0, Z + H / 2], tail: [-W / 2, 0, Z + H / 2], top: [0, 0, Z + H + 0.03], payload: [-0.04, -D / 2, Z + H / 2] },
      sockets: { head: { at: [W / 2, 0, Z + H / 2], dir: [1, 0, 0] }, tail: { at: [-W / 2, 0, Z + H / 2], dir: [-1, 0, 0] } },
      // count: how many bits of payload it carries
      channels: { count: count('bit'), glow: glow(['payload'], 'wax', 'c', 0.5), heat: heat(['payload']) },
      ranges: { count: [0, N, N], glow: [0, 1, 0], heat: [0, 1, 0] },
      footprint: { w: W + 0.06, d: D + 0.04 }, eye: [0, 0, 0.2],
    };
  },
};

// ---------------------------------------------------------------- queue-lane

function waiter(tone, x, y) {
  const legs = [-1, 1].map((s) => cylinder(0.028, 0.16, { seg: 6 }).at(x, y + s * 0.034, 0.02));
  const coat = lathe([[0, 0.16], [0.07, 0.16], [0.082, 0.22], [0.074, 0.36], [0.05, 0.42], [0, 0.43]], { seg: 12, smooth: true, rim: 9 }).scale(0.8, 1, 1).at(x, y, 0);
  const arms = [-1, 1].map((s) => tube([[x, y + s * 0.078, 0.39], [x + 0.012, y + s * 0.092, 0.3], [x + 0.03, y + s * 0.086, 0.23]], 0.02, { radial: 5, seg: 4 }));
  const head = sphere(0.055, { seg: 10, rows: 8, bare: true }).at(x, y, 0.5);
  const hair = lathe([[0.058, 0], [0.05, 0.035], [0, 0.058]], { seg: 10, smooth: true, rim: 9 }).rot(0, -0.5, 0).at(x - 0.008, y, 0.508);
  return [['coat', 'cloth', tone, [coat, ...arms]], ['legs', 'cloth', 'd', legs], ['head', 'skin', null, [head]], ['hair', 'ink', null, [hair]]];
}
/** One letter standing on its edge across the lane, as in a sorting tray. */
function letter(tone) {
  const card = extrude(roundRect(0.36, 0.24, 0.015, 2), 0.022, 0.004).upright().rot(0, 0, PI / 2).at(0, 0, 0.14);
  const strip = box(0.03, 0.05, 0.22, { over: 0 }).at(-0.002, -0.14, 0.03);
  const seal = cylinder(0.028, 0.01, { seg: 8 }).alongX().at(0.022, 0.02, 0.15);
  return [['card', 'paper', null, [card]], ['strip', 'cloth', tone, [strip]], ['seal', 'cloth', 'a', [seal]]];
}

/**
 * A waiting line with its head at the right: `line` is a roped lane to a counter with people in it; `belt` and
 * `buffer` are a roller tray to a gate, holding letters. `count` is how many wait, `length` how long the lane is.
 * `lane` tells the world where the places are, so a crowd of packets wired to a queue stands in it.
 */
export const queueLane = {
  family: 'computing',
  variants: ['line', 'belt', 'buffer'],
  build(p) {
    const tray = /belt|buffer|tray|router|packet/i.test(p.variant ?? '');
    const HEAD = 0.76; // the server's side; the line runs back toward -x
    const L = 1.6;
    const N = tray ? 12 : 6;
    const GAP = tray ? (L - 0.16) / N : 0.25;
    const first = HEAD - (tray ? 0.26 : 0.36);
    const tones = ['a', 'c', 'e', 'b', 'a', 'e', 'd', 'c', 'a', 'b', 'e', 'd'];
    const own = [];
    let waiting;
    if (tray) {
      const bed = extrude(roundRect(L, 0.5, 0.02, 2), 0.05, 0.008).at(HEAD - 0.18 - L / 2, 0, 0);
      const rails = [-1, 1].map((s) => box(L, 0.03, 0.1).at(HEAD - 0.18 - L / 2, s * 0.26, 0));
      const rollers = Array.from({ length: 13 }, (_, i) => cylinder(0.022, 0.46, { seg: 6 }).alongY().at(HEAD - 0.24 - i * (L - 0.12) / 12, -0.23, 0.055));
      const gate = [box(0.06, 0.62, 0.34).at(HEAD - 0.08, 0, 0), box(0.1, 0.7, 0.04).at(HEAD - 0.08, 0, 0.34)];
      const slot = decal((pen) => pen.rect(0, 0.17, 0.4, 0.2)).rot(PI / 2, 0, -PI / 2).at(HEAD - 0.112, 0, 0);
      const lamp = sphere(0.03, { seg: 8, rows: 5, bare: true }).at(HEAD - 0.08, -0.26, 0.4);
      own.push(part('mat', 'iron', null, bed, ...rails), with_(part('rollers', 'steel', null, ...rollers), { outline: 0.5 }), part('counter', 'wood', 'd', ...gate), part('slotmark', 'ink', null, slot), with_(part('lamp', 'leaf', null, lamp), { outline: 0.6 }));
      waiting = Array.from({ length: N }, (_, i) => letter(tones[i]).map(([id, material, tone, solids]) => with_(part(`w${i}-${id}`, material, tone, ...solids), id === 'seal' ? { outline: 0.4 } : {})));
    } else {
      const mat = extrude(roundRect(L, 0.5, 0.03, 2), 0.016, 0).at(HEAD - 0.18 - L / 2, 0, 0);
      const chevrons = decal((pen) => { for (let i = 0; i < 5; i += 1) { const x = HEAD - 0.42 - i * 0.33; pen.line([[x - 0.04, -0.2], [x, -0.16], [x - 0.04, -0.12]]); } }).at(0, 0, 0.016);
      const post = (x) => lathe([[0, 0], [0.06, 0], [0.065, 0.015], [0.02, 0.03], [0.016, 0.4], [0.03, 0.42], [0.03, 0.45], [0, 0.46]], { seg: 10 }).at(x, 0.3, 0);
      const xs = [HEAD - 0.2, HEAD - 0.2 - L / 2, HEAD - 0.2 - L + 0.05];
      const rope = xs.slice(0, 2).map((x, i) => tube([[x, 0.3, 0.42], [(x + xs[i + 1]) / 2, 0.3, 0.33], [xs[i + 1], 0.3, 0.42]], 0.016, { radial: 6, seg: 10, caps: false }));
      const counter = [box(0.3, 0.6, 0.4).at(HEAD + 0.12, 0, 0), box(0.36, 0.66, 0.035).at(HEAD + 0.12, 0, 0.4)];
      const sign = [cylinder(0.012, 0.3, { seg: 6 }).at(HEAD + 0.16, 0.22, 0.435), box(0.03, 0.2, 0.13).at(HEAD + 0.16, 0.22, 0.72)];
      const text = decal((pen) => pen.text(word(p.label, 1) || '1', 0, 0, 0.07)).rot(PI / 2, 0, -PI / 2).at(HEAD + 0.143, 0.22, 0.785);
      own.push(part('mat', 'paper', 'd', mat), part('chevrons', 'ink', null, chevrons), part('posts', 'brass', null, ...xs.map(post)), part('rope', 'cloth', 'a', ...rope), part('counter', 'wood', null, ...counter), part('sign', 'paper', null, ...sign), part('number', 'ink', null, text));
      waiting = Array.from({ length: N }, (_, i) => waiter(i === 0 ? (p.tone ?? tones[0]) : tones[i], 0, i % 2 ? 0.03 : -0.03).map(([id, material, tone, solids]) => with_(part(`w${i}-${id}`, material, tone, ...solids), id === 'head' ? { outline: 0.8 } : {})));
    }
    const lane = tray ? ['mat', 'rollers'] : ['mat', 'chevrons', 'rope', 'posts'];
    const place = (m, k) => waiting.forEach((_, i) => m.pose(m.ids(`w${i}-`), shift(first - i * GAP * k, 0, tray ? 0.075 : 0)));
    const z = tray ? 0.075 : 0.02;
    return {
      parts: [...own, ...waiting.flat()],
      anchors: { head: [first, 0, 0.56], tail: [first - (N - 1) * GAP, 0, tray ? 0.4 : 0.56], counter: [HEAD + (tray ? -0.08 : 0.12), 0, 0.46], top: [0, 0, tray ? 0.42 : 0.6] },
      sockets: { in: { at: [HEAD - 0.2 - L, 0, z], dir: [-1, 0, 0] }, out: { at: [HEAD + (tray ? 0 : 0.3), 0, tray ? 0.17 : 0.2], dir: [1, 0, 0] } },
      channels: {
        count: (m, v) => waiting.forEach((_, i) => m.show(m.ids(`w${i}-`), i < Math.round(v))),
        // length: how far back the line reaches; those waiting close up as it shortens
        length: (m, v) => { const k = 0.55 + 0.45 * clamp01(v); m.pose(lane, scaleAbout([HEAD - 0.18, 0, 0], k, 1, 1)); place(m, k); },
      },
      ranges: { length: [0, 1, 1], count: [0, N, tray ? 5 : 4] },
      paths: { line: [[HEAD - 0.2 - L, 0, z], [first, 0, z]] },
      // where what waits stands: place i (0 at the head) is head + i * step
      lane: { head: [first, 0, z], step: [-GAP, 0, 0], n: N, wide: 0.46, gate: [HEAD + (tray ? 0.02 : 0.3), 0, tray ? 0.17 : 0.2] },
      footprint: { w: 2.1, d: 0.7 }, eye: [HEAD - 0.3, 0, 0.5],
    };
  },
};
