// Settings (critic round 3, change 12): each place is a drawn room at low contrast round the page,
// so a frame is a still life in a place and not objects on bare paper. A bench top with tools and a
// tiled wall for the engine, a cell's interior for reactions, a desk with papers and books for
// statistics and arguments, a workbench with racks for circuits and networks, a market square, a
// landscape. Pale wash tones, no hull, quiet lines: nothing here may out-contrast an actor.
//
//   buildSetting(name, stage, rng) -> { floor: Part[], wall: Part[], wallY: number } | null   pure
//     stage { w, d, h }   the page (x by y) and the tallest actor; the setting keeps off the page
//                         except for what the page lies on, and stands behind its back edge
//   Parts are the part records of js/scene/props/model.js; the place merges them into one model
//   for the floor and one for the wall (two draw calls and two line sets for the whole setting).
//
// Frame: the page is centred on the origin, z up, the viewer at -y.

import { box, cylinder, sphere, lathe, extrude, tube, torus, decal, roundRect, oval, smoothProfile, join, TAU } from '../kit/index.js';

const PI = Math.PI;
const P = (id, material, tone, ...solids) => { const s = join(...solids); return { id, solid: s.geometry, strokes: s.strokes, silhouette: false, material, tone, outline: 0 }; };

/** A plain panel standing at y, facing the viewer: what every wall is made on. */
const panel = (w, h, y, t = 0.04) => box(w, t, h, { over: 0 }).at(0, y + t / 2, 0);
/** Lines on a wall face (drawn in x, z), a hair in front of it. */
const onWall = (y, painter) => decal(painter).upright().at(0, y - 0.004, 0);

function books(x0, x1, z, y, h, rng) {
  const out = [];
  for (let x = x0; x < x1;) {
    const w = rng.range(0.05, 0.09);
    const hh = h * rng.range(0.7, 1);
    const lean = rng.range(0, 1) < 0.12 ? rng.range(-0.25, 0.25) : 0;
    out.push(box(w, h * 0.7, hh, { over: 0 }).rot(0, lean, 0).at(x + w / 2, y, z));
    x += w + 0.006;
  }
  return out;
}

const jar = (r, h) => lathe(smoothProfile([[0, 0], [r, 0], [r, h * 0.8], [r * 0.6, h * 0.92], [r * 0.6, h], [0, h]], 2), { seg: 12 });
const bottle = (r, h) => lathe(smoothProfile([[0, 0], [r, 0], [r, h * 0.55], [r * 0.35, h * 0.75], [r * 0.3, h], [0, h]], 2), { seg: 12 });
const spanner = (L) => extrude([[-L / 2, -0.02], [L / 2 - 0.05, -0.02], [L / 2, -0.05], [L / 2 + 0.05, -0.03], [L / 2 + 0.03, 0], [L / 2 + 0.05, 0.03], [L / 2, 0.05], [L / 2 - 0.05, 0.02], [-L / 2, 0.02]], 0.012, 0, { corner: 9 });
const hammer = () => join(box(0.035, 0.02, 0.3, { over: 0 }), box(0.12, 0.03, 0.05, { over: 0 }).at(0, 0, 0.3));
const papers = (n, w, d, rng) => Array.from({ length: n }, (_, i) => box(w, d, 0.006, { over: 0 }).rot(0, 0, rng.range(-0.2, 0.2)).at(rng.range(-0.02, 0.02), rng.range(-0.02, 0.02), i * 0.007));
const lampDesk = (h) => join(cylinder(0.09, 0.025, { seg: 12 }), tube([[0, 0, 0.02], [0.05, 0, h * 0.55], [0.18, 0, h * 0.8]], 0.024, { radial: 6 }), lathe([[0.02, 0], [0.1, -0.08], [0.11, -0.1], [0, -0.1]], { seg: 12 }).rot(0, -0.6, 0).at(0.2, 0, h * 0.82));

const BUILDERS = {
  lab({ w, d, h }, rng) {
    const W = w * 1.3;
    const top = box(w * 1.16, d * 1.2, 0.06, { over: 0 }).at(0, 0.02 * d, -0.056);
    const edge = box(w * 1.16, 0.04, 0.12, { over: 0 }).at(0, -d * 0.58, -0.18);
    const Y = d / 2 + 0.12 * w;
    const H = Math.max(1.2, h * 1.7);
    const shelfZ = H * 0.62;
    const shelf = box(W * 0.42, 0.22, 0.03, { over: 0 }).at(-W * 0.2, Y - 0.11, shelfZ);
    const brackets = [-0.36, -0.04].map((k) => box(0.03, 0.18, 0.12, { over: 0 }).at(W * k, Y - 0.09, shelfZ - 0.12));
    const glass = [jar(0.07, 0.2).at(-W * 0.36, Y - 0.1, shelfZ + 0.03), bottle(0.06, 0.26).at(-W * 0.3, Y - 0.1, shelfZ + 0.03), jar(0.05, 0.14).at(-W * 0.25, Y - 0.12, shelfZ + 0.03), bottle(0.05, 0.22).at(-W * 0.12, Y - 0.1, shelfZ + 0.03), jar(0.08, 0.17).at(-W * 0.06, Y - 0.1, shelfZ + 0.03)];
    const peg = box(W * 0.3, 0.02, H * 0.36, { over: 0 }).at(W * 0.28, Y - 0.01, H * 0.36);
    const holes = onWall(Y - 0.02, (pen) => { for (let x = W * 0.15; x < W * 0.43; x += 0.06) for (let z = H * 0.4; z < H * 0.7; z += 0.06) pen.line([[x - 0.006, z], [x + 0.006, z]]); });
    const tools = [spanner(0.26).upright().rot(0, PI / 2, 0).at(W * 0.2, Y - 0.03, H * 0.5), spanner(0.2).upright().rot(0, PI / 2, 0).at(W * 0.25, Y - 0.03, H * 0.52), hammer().at(W * 0.33, Y - 0.03, H * 0.42), torus(0.06, 0.01, { radial: 4, seg: 16 }).rot(PI / 2, 0, 0).at(W * 0.39, Y - 0.03, H * 0.58)];
    const tiles = onWall(Y - 0.002, (pen) => { for (let z = 0.25; z < H * 0.3; z += 0.2) pen.line([[-W / 2, z], [W / 2, z]]); for (let x = -W / 2; x <= W / 2; x += 0.2) pen.line([[x, 0], [x, H * 0.3]]); });
    // a squat tool case where a retort stand stood: a thin rod with a ring read as a leftover sketch line (critic r5, 11)
    const stand = [box(0.34, 0.2, 0.12, { over: 0 }), box(0.36, 0.22, 0.03, { over: 0 }).at(0, 0, 0.12), box(0.12, 0.03, 0.04, { over: 0 }).at(0, 0, 0.15), jar(0.045, 0.12).at(0.24, 0.02, 0)].map((s) => s.rot(0, 0, -0.25).at(w * 0.62, d * 0.34, 0));
    const pad = [extrude(roundRect(0.34, 0.26, 0.02, 3), 0.012, 0), box(0.012, 0.22, 0.008, { over: 0 }).at(0.1, 0, 0.012)].map((s) => s.rot(0, 0, 0.3).at(-w * 0.62, -d * 0.3, 0));
    return {
      floor: [P('bench', 'card', 'c-wash-2', top), P('edge', 'stone', null, edge), P('stand', 'stone', null, ...stand), P('pad', 'paper', null, ...pad)],
      wall: [P('wall', 'paper', 'b-wash', panel(W, H, Y)), P('tiles', 'paper', null, tiles), P('shelf', 'card', 'c-wash-2', shelf, ...brackets), P('glass', 'card', 'b-wash-2', ...glass), P('peg', 'card', 'c-wash-2', peg, holes), P('tools', 'stone', null, ...tools)],
      wallY: Y,
    };
  },
  desk({ w, d, h }, rng) {
    const W = w * 1.3;
    const top = box(w * 1.18, d * 1.22, 0.06, { over: 0 }).at(0, 0.02 * d, -0.056);
    const grain = decal((pen) => { for (let y = -d * 0.55; y < d * 0.6; y += 0.18) pen.line([[-w * 0.58, y], [w * 0.58, y + rng.range(-0.02, 0.02)]]); }).at(0, 0, 0.006);
    const Y = d / 2 + 0.1 * w;
    const H = Math.max(1.2, h * 1.8);
    const caseL = [box(W * 0.36, 0.3, 0.03, { over: 0 }).at(-W * 0.28, Y - 0.15, H * 0.42), box(W * 0.36, 0.3, 0.03, { over: 0 }).at(-W * 0.28, Y - 0.15, H * 0.75)];
    const rows = [...books(-W * 0.46, -W * 0.12, H * 0.42 + 0.03, Y - 0.14, H * 0.28, rng), ...books(-W * 0.46, -W * 0.2, H * 0.75 + 0.03, Y - 0.14, H * 0.22, rng)];
    const frame = box(W * 0.26, 0.03, H * 0.34, { over: 0 }).at(W * 0.26, Y - 0.015, H * 0.48);
    const sheet = onWall(Y - 0.035, (pen) => { const [x0, z0] = [W * 0.15, H * 0.52]; pen.line([[x0, z0], [x0 + W * 0.22, z0]]).line([[x0, z0], [x0, z0 + H * 0.24]]); for (let i = 0; i < 6; i += 1) pen.rect(x0 + 0.03 + i * W * 0.034, z0 + (0.03 + 0.03 * ((i * 5) % 4)) / 2, W * 0.02, 0.03 + 0.03 * ((i * 5) % 4)); });
    const stack = papers(6, 0.42, 0.3, rng).map((s) => s.rot(0, 0, 0.15).at(-w * 0.64, d * 0.3, 0));
    const pen_ = cylinder(0.012, 0.3, { seg: 6 }).alongX().rot(0, 0, 0.5).at(w * 0.58, -d * 0.4, 0.012);
    const ruler = box(0.6, 0.06, 0.008, { over: 0 }).rot(0, 0, -0.2).at(w * 0.62, -d * 0.2, 0);
    const marks = decal((pen) => { for (let i = 0; i <= 12; i += 1) pen.line([[-0.28 + i * 0.047, -0.03], [-0.28 + i * 0.047, i % 4 ? -0.015 : 0]]); }).rot(0, 0, -0.2).at(w * 0.62, -d * 0.2, 0.009);
    const ink = [lathe([[0, 0], [0.07, 0], [0.07, 0.05], [0.03, 0.08], [0, 0.08]], { seg: 10 }).at(w * 0.6, d * 0.1, 0), cylinder(0.005, 0.18, { seg: 4 }).rot(0.3, 0, 0).at(w * 0.6, d * 0.1, 0.06)];
    const lamp = lampDesk(Math.max(0.6, h * 0.9)).rot(0, 0, PI).at(w * 0.62, d * 0.42, 0);
    const mug = lathe([[0, 0], [0.06, 0], [0.065, 0.12], [0.058, 0.12], [0.054, 0.01], [0, 0.01]], { seg: 12 }).at(-w * 0.6, -d * 0.36, 0);
    return {
      floor: [P('desk', 'card', 'c-wash-2', top), P('grain', 'card', 'c-wash-2', grain), P('papers', 'paper', null, ...stack), P('things', 'card', 'd-wash-2', pen_, ruler, marks, ...ink, mug), P('lamp', 'stone', null, lamp)],
      wall: [P('wall', 'paper', 'c-wash', panel(W, H, Y)), P('cases', 'card', 'c-wash-2', ...caseL), P('books', 'card', 'a-wash-2', ...rows), P('frame', 'card', null, frame, sheet)],
      wallY: Y,
    };
  },
  micro({ w, d, h }, rng) {
    // the inside of a cell: a membrane curving round behind, folds of reticulum and vesicles in the cytoplasm
    const R = Math.max(w, d) * 0.72;
    const H = Math.max(0.6, h * 0.9);
    const Y = d / 2 + 0.06 * w;
    const membrane = [0, 1].map((k) => { const rr = R + k * 0.08; const pts = Array.from({ length: 33 }, (_, i) => { const a = 0.08 * PI + (0.84 * PI * i) / 32; return [rr * Math.cos(a), Y - R * 0.5 + rr * 0.55 * Math.sin(a)]; }); return extrude([...pts, ...pts.map(([x, y]) => [x * 0.985, y - 0.03]).reverse()], H * (1 - 0.15 * k), 0, { corner: 2 }); });
    const heads = decal((pen) => { for (let i = 0; i < 60; i += 1) { const a = 0.1 * PI + (0.8 * PI * i) / 59; pen.ring(R * 1.04 * Math.cos(a), Y - R * 0.5 + R * 1.04 * 0.55 * Math.sin(a) - 0.04, 0.02, 6); } }).at(0, 0, H * 0.98);
    const er = [-1, 1].flatMap((s) => [0, 1, 2].map((k) => torus(0.3 + k * 0.08, 0.025, { arc: 2.2, radial: 5, seg: 22 }).rot(0, 0, s > 0 ? -0.6 : PI - 1.6).at(s * (w * 0.62 + 0.1), d * 0.05, 0.03)));
    const organelles = [[-w * 0.66, d * 0.42, 0.6], [w * 0.7, -d * 0.35, 2.2]].map(([x, y, a]) => join(sphere(0.18, { seg: 12, rows: 8, squash: [1.8, 1, 0.6] }), torus(0.12, 0.012, { radial: 4, seg: 14 }).scale(1.6, 0.6, 1).at(0, 0, 0.07)).rot(0, 0, a).at(x, y, 0.08));
    const vesicles = Array.from({ length: 10 }, () => { const s = rng.range(0, 1) < 0.5 ? -1 : 1; return sphere(rng.range(0.03, 0.06), { seg: 8, rows: 6, bare: true }).at(s * rng.range(w * 0.55, w * 0.75), rng.range(-d * 0.55, d * 0.5), rng.range(0.04, 0.3)); });
    return {
      floor: [P('er', 'paper', 'e-wash-2', ...er), P('organelles', 'card', 'a-wash-2', ...organelles), P('vesicles', 'paper', 'c-wash-2', ...vesicles)],
      wall: [P('membrane', 'card', 'e-wash', ...membrane), P('heads', 'paper', 'e-wash-2', heads)],
      wallY: Y,
    };
  },
  board({ w, d, h }, rng) {
    // a workbench under racks: what circuits and networks are built and tested on
    const W = w * 1.3;
    const top = box(w * 1.16, d * 1.2, 0.06, { over: 0 }).at(0, 0.02 * d, -0.056);
    const Y = d / 2 + 0.12 * w;
    const H = Math.max(1.3, h * 2);
    const rack = (x) => {
      const body = box(W * 0.2, 0.3, H * 0.92, { over: 0 }).at(x, Y - 0.16, 0);
      const units = onWall(Y - 0.315, (pen) => { for (let z = 0.1; z < H * 0.88; z += 0.11) { pen.line([[x - W * 0.09, z], [x + W * 0.09, z]]); for (let k = 0; k < 3; k += 1) pen.ring(x + W * 0.05 + k * 0.025, z + 0.05, 0.007, 5); } });
      return [body, units];
    };
    const scope = [box(0.7, 0.36, 0.03, { over: 0 }).at(0, Y - 0.18, H * 0.35 - 0.03), box(0.42, 0.26, 0.26, { over: 0 }).at(0, Y - 0.2, H * 0.35), box(0.24, 0.01, 0.16, { over: 0 }).at(-0.06, Y - 0.335, H * 0.35 + 0.05)];
    const trace = onWall(Y - 0.34, (pen) => pen.line(Array.from({ length: 13 }, (_, i) => [-0.17 + i * 0.019, H * 0.35 + 0.13 + 0.04 * Math.sin(i * 0.9)])));
    const tray = box(W * 0.9, 0.12, 0.05, { over: 0 }).at(0, Y - 0.06, H * 0.95);
    const spool = [lathe([[0.02, 0], [0.12, 0], [0.12, 0.02], [0.05, 0.02], [0.05, 0.1], [0.12, 0.1], [0.12, 0.12], [0.02, 0.12]], { seg: 14 }).alongY().at(w * 0.62, d * 0.3, 0.12)];
    const box2 = [box(0.3, 0.22, 0.14, { over: 0 }).at(-w * 0.62, d * 0.3, 0), cylinder(0.025, 0.03, { seg: 8 }).alongY().at(-w * 0.66, d * 0.3 - 0.13, 0.08), cylinder(0.025, 0.03, { seg: 8 }).alongY().at(-w * 0.58, d * 0.3 - 0.13, 0.08)];
    const leads = tube([[-w * 0.62, d * 0.18, 0.04], [-w * 0.6, -d * 0.1, 0.01], [-w * 0.66, -d * 0.4, 0.01]], 0.01, { radial: 4 });
    return {
      floor: [P('bench', 'card', 'd-wash-2', top), P('kit', 'stone', null, ...spool, ...box2), P('leads', 'card', 'a-wash-2', leads)],
      wall: [P('wall', 'paper', 'd-wash', panel(W, H, Y)), P('racks', 'card', 'd-wash-2', ...rack(-W * 0.38), ...rack(W * 0.38)), P('scope', 'stone', null, ...scope), P('trace', 'paper', 'b-wash-2', trace), P('tray', 'card', null, tray)],
      wallY: Y,
    };
  },
  forum({ w, d, h }, rng) {
    // a hall where things are weighed and argued (critic r5, 12): a boarded floor in the page's own tone, so the
    // page runs into it with no sheet edge and no pattern; benches and a lectern at the sides; behind, a panelled
    // wall with two tall windows and a notice board. Round 5's market stalls stood on thin posts that read as stray
    // poles, and their hexagonal cobbles covered half of every statistics frame.
    const W = w * 1.4;
    const Y = d / 2 + 0.14 * w;
    const H = Math.max(1.2, h * 1.6);
    const boards = decal((pen) => { for (let y = -d * 0.64; y < d * 0.62; y += 0.42) pen.line([[-w * 0.72, y], [w * 0.72, y + rng.range(-0.01, 0.01)]]); }).at(0, 0, 0.003);
    const bench = (x, y, a) => [box(0.86, 0.3, 0.05, { over: 0 }).at(0, 0, 0.34), box(0.05, 0.28, 0.34, { over: 0 }).at(-0.36, 0, 0), box(0.05, 0.28, 0.34, { over: 0 }).at(0.36, 0, 0), box(0.74, 0.03, 0.08, { over: 0 }).at(0, 0.1, 0.14)].map((s) => s.rot(0, 0, a).at(x, y, 0));
    const lectern = [box(0.3, 0.26, 0.05, { over: 0 }), box(0.18, 0.16, 0.78, { over: 0 }).at(0, 0, 0.05), box(0.4, 0.32, 0.04, { over: 0 }).rot(0.42, 0, 0).at(0, 0, 0.86)].map((s) => s.rot(0, 0, 0.3).at(w * 0.66, d * 0.28, 0));
    const files = [0, 1, 2].map((k) => box(0.34, 0.26, 0.2, { over: 0 }).rot(0, 0, rng.range(-0.15, 0.15)).at(-w * 0.66 + k * 0.04, d * 0.32, k * 0.2));
    const wainscot = box(W, 0.03, H * 0.26, { over: 0 }).at(0, Y - 0.03, 0);
    const windows = [-1, 1].map((s) => box(W * 0.15, 0.02, H * 0.46, { over: 0 }).at(s * W * 0.3, Y - 0.025, H * 0.36));
    const panes = onWall(Y - 0.04, (pen) => { for (const s of [-1, 1]) { const [x0, z0, ww, hh] = [s * W * 0.3, H * 0.36, W * 0.15, H * 0.46]; pen.line([[x0, z0], [x0, z0 + hh]]); for (let k = 1; k < 4; k += 1) pen.line([[x0 - ww / 2, z0 + (hh * k) / 4], [x0 + ww / 2, z0 + (hh * k) / 4]]); } });
    const board = box(W * 0.22, 0.03, H * 0.3, { over: 0 }).at(0, Y - 0.03, H * 0.42);
    const notes = [[-0.07, 0.62, -0.06], [0.05, 0.5, 0.05], [-0.02, 0.48, 0.02], [0.08, 0.66, -0.04]].map(([x, z, a]) => box(W * 0.05, 0.01, H * 0.08, { over: 0 }).rot(0, a, 0).at(x * W, Y - 0.05, H * z));
    return {
      floor: [P('boards', 'card', 'c-wash-2', boards), P('benches', 'wood', 'c-wash', ...bench(-w * 0.64, -d * 0.18, 1.45), ...bench(w * 0.64, -d * 0.3, -1.4)), P('lectern', 'wood', 'c-wash', ...lectern), P('files', 'card', 'c', ...files)],
      wall: [P('backwall', 'paper', 'c-wash', panel(W, H, Y)), P('wainscot', 'card', 'c-wash-2', wainscot), P('windows', 'paper', 'b-wash', ...windows), P('panes', 'paper', null, panes), P('board', 'card', 'a-wash-2', board), P('notes', 'paper', null, ...notes)],
      wallY: Y,
    };
  },
  field({ w, d, h }, rng) {
    // a landscape: trees on the rise behind, a fence along the back, a path coming in
    const Y = d / 2 + 0.1 * w;
    const tree = (x, y, s) => join(cylinder(0.03 * s, 0.25 * s, { seg: 6 }), cylinder(0.16 * s, 0.4 * s, { seg: 9, r2: 0 }).at(0, 0, 0.18 * s), cylinder(0.12 * s, 0.32 * s, { seg: 9, r2: 0 }).at(0, 0, 0.42 * s)).at(x, y, 0);
    const trees = Array.from({ length: 9 }, (_, i) => tree(-w * 0.75 + (w * 1.5 * i) / 8 + rng.range(-0.1, 0.1), Y + rng.range(0.1, 0.5), rng.range(0.9, 1.6) * Math.max(1, h * 0.6)));
    const fence = [...Array.from({ length: 12 }, (_, i) => box(0.03, 0.03, 0.26, { over: 0 }).at(-w * 0.66 + (w * 1.32 * i) / 11, Y - 0.05, 0)), box(w * 1.34, 0.02, 0.03, { over: 0 }).at(0, Y - 0.05, 0.18), box(w * 1.34, 0.02, 0.03, { over: 0 }).at(0, Y - 0.05, 0.08)];
    const path = decal((pen) => { pen.line(Array.from({ length: 9 }, (_, i) => [-w * 0.7 + 0.08 * Math.sin(i), -d * 0.7 + (d * 0.5 * i) / 8])); pen.line(Array.from({ length: 9 }, (_, i) => [-w * 0.55 + 0.08 * Math.sin(i), -d * 0.7 + (d * 0.5 * i) / 8])); }).at(0, 0, 0.002);
    const stones = [[w * 0.66, -d * 0.3], [-w * 0.62, d * 0.1], [w * 0.7, d * 0.2]].map(([x, y]) => sphere(0.1, { seg: 8, rows: 5, squash: [1.3, 1, 0.6], bare: true }).at(x, y, 0.02));
    return {
      floor: [P('path', 'paper', null, path), P('stones', 'stone', null, ...stones)],
      wall: [P('trees', 'clay', 'e-wash-2', ...trees), P('fence', 'card', 'c-wash-2', ...fence)],
      wallY: Y,
    };
  },
};

/** @param {string} name a place name @param {{ w: number, d: number, h: number }} stage @param {{ range: Function }} rng */
export function buildSetting(name, stage, rng) {
  const make = Object.hasOwn(BUILDERS, name) ? BUILDERS[name] : null;
  if (!make || !(stage?.w > 0) || !(stage?.d > 0)) return null;
  return make({ w: stage.w, d: stage.d, h: Math.max(0.5, stage.h ?? 1) }, rng);
}

export const settingNames = Object.freeze(Object.keys(BUILDERS));
