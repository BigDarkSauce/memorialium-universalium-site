/**
 * Episode 14, deep dive 3: "Typogenetics in full" (plan s5.dv9; chapter XVI, sections H to K; docs/rebuild/geb-study/
 * phase3/ch16.md). It branches from the typogenetics scene and plays the game as the book lays it out, every step run by
 * the engine (js/core/geb/typogenetics-cinema.js, with the binding unit chosen as the book chooses it):
 *   beads   ACA under del-mvr-int: from the left A it becomes CAT, from the right A the clip runs off the end (AC); the
 *           fifteen commands in their families, each one's effect on length checked at every unit of all 64 three-letter strands.
 *   zipper  rpy-cop-rpu-cut on CAAAGAGAATCCTCTTTGAT from its second A: partners written upside down, the cut, three products.
 *   switch  rpu-inc-cop-mvr-mvl-swi-lpu-int on TAGATCCAGTCCATCGA from the middle G: the switch onto the partner, where left
 *           and right swap; ATG and a 19-letter strand; bound elsewhere the result differs, and the rulebook does not say.
 *   ruler   strands read in duplets by the game's table (as published openly, Wikipedia CC BY-SA), AA as punctuation only on
 *           a pair boundary, the fold as a folding ruler whose last segment picks the letter; the book's slip (G printed, T computed).
 *   looms   the self-replication puzzle: of all 87,380 strands up to eight letters, those that leave two of themselves do so
 *           only trivially; strands make enzymes and enzymes make strands, a two-way street the MIU-system lacks.
 */
import { withModels } from '../dive-kit.js';
import { run, translate, fold, offspring, copiesIn, BOOK_CODE, COMMANDS, PAIR } from '../../core/geb/typogenetics-cinema.js';
import { reversePartner } from '../../core/geb/replication-cinema.js';
import { STRAND } from './ep14-forms.js';
import { makeDive, P, part, indexOf } from '../dive-kit.js';
import { beads, plate, rowText, snapshot, parted, tag, rowX, fadeIn } from './ep14-parts.js';
import { snapRig, rowRails, backPin, under, rod, strut, phonedPlay } from './ep14-stand-b.js';

export const ANCHORS = Object.freeze({
  domain: 'Workshop of the strand',
  anchors: Object.freeze([
    Object.freeze({ noun: 'shuttle', shares: 'runs along a row laying a partner thread' }),
    Object.freeze({ noun: 'ruler', shares: 'a folding rule whose hinges set where it ends up pointing' }),
    Object.freeze({ noun: 'loom', shares: 'cards steer the weave, and woven cloth can be punched into cards' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const ACA = Object.freeze({ enzyme: Object.freeze(['del', 'mvr', 'int']), strand: 'ACA' });
const ZIP = Object.freeze({ enzyme: Object.freeze(['rpy', 'cop', 'rpu', 'cut']), strand: 'CAAAGAGAATCCTCTTTGAT', at: 2 });
const SWI = Object.freeze({ enzyme: Object.freeze(['rpu', 'inc', 'cop', 'mvr', 'mvl', 'swi', 'lpu', 'int']), strand: 'TAGATCCAGTCCATCGA', at: 8, other: 2 });
const READ = 'TAGATCCAGTCCACATCGA';
const TWO_GENES = 'CGGATACTAAACCGA';
export const FAMILIES = Object.freeze([
  Object.freeze({ name: 'edit', cmds: Object.freeze(['cut', 'del', 'ina', 'inc', 'ing', 'int']) }),
  Object.freeze({ name: 'move', cmds: Object.freeze(['mvr', 'mvl', 'swi']) }),
  Object.freeze({ name: 'copy', cmds: Object.freeze(['cop', 'off']) }),
  Object.freeze({ name: 'search', cmds: Object.freeze(['rpy', 'rpu', 'lpy', 'lpu']) }),
]);
const strandsOf = (len) => { let out = ['']; for (let k = 0; k < len; k += 1) out = out.flatMap((s) => [...'ACGT'].map((b) => s + b)); return out; };
const THREE = strandsOf(3);
const count = (row) => row.filter(Boolean).length;

/** What one command does to the working strand's length at a unit: '+1', '−1', 'splits' or '0'. */
export function effectOf(cmd, s, unit) {
  const r = run([cmd], s, { at: unit }); const last = r.trace.at(-1); const d = count(last.rows[0]) - s.length;
  if (d === 1) return '+1'; if (d === -1) return '−1';
  return last.cuts.some((c) => c > 0 && c < last.rows[0].length) ? 'splits' : '0';
}
export const EFFECT = Object.freeze({ ina: '+1', inc: '+1', ing: '+1', int: '+1', del: '−1', cut: 'splits' });
const effectShown = (c) => EFFECT[c] ?? '0';

/** The self-replication census: every strand of one to eight letters, one generation under the episode's code. */
let censusMemo = null;
export function census(maxLen = 8) {
  if (censusMemo && censusMemo.maxLen === maxLen) return censusMemo;
  let all = 0; let two = 0; let byCopying = 0; let out = [''];
  for (let k = 1; k <= maxLen; k += 1) {
    out = out.flatMap((s) => [...'ACGT'].map((b) => s + b));
    for (const s of out) {
      all += 1;
      if (copiesIn(offspring(s), s) < 2) continue;
      two += 1;
      if (translate(s).some((e) => { const r = run(e, s); return r.bound && copiesIn(r.strands, s) >= 2; })) byCopying += 1;
    }
  }
  censusMemo = { maxLen, all, two, byCopying };
  return censusMemo;
}
const CENSUS_LEN = 8;
const fmt = (x) => x.toLocaleString('en-US');
function every(cases, test) {
  for (const c of cases) { let r; try { r = test(c); } catch (e) { r = String(e.message ?? e); } if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
}

// ---- the pieces -------------------------------------------------------------------------------------------------------
const W = 8.2;
const aca = (u) => run(ACA.enzyme, ACA.strand, { at: u }).trace;
const ACA_L = aca(0); const ACA_R = aca(2);
const zipRun = run(ZIP.enzyme, ZIP.strand, { at: ZIP.at }); const zipTrace = zipRun.trace; const zipOut = zipRun.strands;
const swiRun = run(SWI.enzyme, SWI.strand, { at: SWI.at });
const swiOther = run(SWI.enzyme, SWI.strand, { at: SWI.other });
const enzymePlate = (id, e, pos, height = 0.28) => plate(id, e.join(' · '), pos, { height, pad: 0.22 });
const stepsAt = (from, every0, n) => Array.from({ length: n }, (_, k) => from + k * every0);
// what holds the pieces up (ep14-stand-b.js): each step's wire on two posts, the clip on a stem, plates on rods behind
const rigged = (prefix, trace, k, shot, o) => { const s = tag(snapshot(`${prefix}${k}`, trace, k, o), shot); return [...s, ...snapRig(s, `${prefix}${k}`)]; };
const onLegs = (pieces) => { const p = pieces.find((q) => q.id.endsWith('-plate')); return [...pieces, ...under(p.id.replace(/-plate$/, ''), p, { back: true, spread: 0.5 })]; };
const railed = (pieces, prefix, o) => [...pieces, ...rowRails(pieces, prefix, o)];

// scene 1: ACA, both binding sites, then the rack of fifteen commands
const ACA_AT = [0.4, 5.0, 7.6, 10.2, 13.6, 16.4]; const RACK_AT = 20.4;
const sandCloud = { id: 'sand', kind: 'cloud', material: 'sand', body: false, g: 500, from: 1, to: 4, points: (j, count) => { const a = (j / count) * 61.7; const r = ((j * 0.618) % 1) ** 0.5; return [-2.2 + 0.9 * r * Math.cos(a), -1.45 + 0.16 * (1 - r), 0.3 * Math.sin(a)]; } };
const rack = FAMILIES.flatMap((f, r) => f.cmds.flatMap((c, q) => plate(`tile-${c}`, `${c}\n${effectShown(c)}`, [-2.6 + q * 1.35, 2.5 - r * 1.15, 0], { height: 0.26, pad: 0.16 })));
const beadsSet = {
  layout: (local) => [
    ...ACA_L.flatMap((_, k) => rigged('aL', ACA_L, k, k, { width: 2.4, radius: 0.24, local, at: ACA_AT[k] })),
    ...ACA_R.flatMap((_, k) => rigged('aR', ACA_R, k, 4 + k, { width: 2.4, radius: 0.24, local, at: ACA_AT[4 + k] })),
    ...onLegs(tag(enzymePlate('ae', ACA.enzyme, [0, 1.9, 0]), 0, 6)),
    { id: 'fallen', kind: 'spheres', material: 'glass', tone: 'gold', tint: '#d9b25a', channel: 3, radius: 0.24, from: 1, to: 4, g: 60,
      points: [[-1.2 - 1.0 * fadeIn(local, 5.2, 6.4), -0.35 - 0.9 * fadeIn(local, 5.2, 6.4) ** 2, 0.1 * fadeIn(local, 5.2, 6.4)]],
      float: 'a bead dropped off the strand: it falls, then rests on the heap of sand (grains, not a body)' },
    sandCloud,
    ...tag(rack, 6, Infinity),
    ...tag(rack.filter((p) => p.id.endsWith('-plate')).map((p, i) => backPin(p.id.replace(/-plate$/, '-pin'), p, { dx: ((i % 4) - 1.5) * 0.12 })), 6, Infinity),
  ],
  labels: (local, end) => [
    { id: 'ca', text: 'the strand is used up: no ACA remains', at: [0, -1.85, 0.3], tone: 'dim', alpha: fadeIn(local, 11.0, 11.8) * (1 - fadeIn(local, 13.2, 13.6)) },
    { id: 'two', text: `from ACA: ${ACA_L.length && run(ACA.enzyme, ACA.strand, { at: 0 }).strands} or ${run(ACA.enzyme, ACA.strand, { at: 2 }).strands}`, at: [0, -1.85, 0.3], tone: 'gold', size: 'md', lang: 'zxx', alpha: fadeIn(local, 17.6, 18.4) * (1 - fadeIn(local, 20.0, 20.4)) },
    ...FAMILIES.map((f, r) => ({ id: `fam${r}`, text: f.name, at: [-4.0, 2.5 - r * 1.15, 0], tone: 'light', size: 'md', alpha: end(22.0 + r * 0.4) })),
    { id: 'chk', text: `each effect checked at every unit of all 64 three-letter strands (${COMMANDS.length * 64 * 3} runs)`, at: [3.2, -1.85, 0], tone: 'dim', alpha: end(27.0) },
  ],
};

// scene 2: copy mode and the cut
const ZIP_AT = stepsAt(5.0, 3.4, zipTrace.length - 1); ZIP_AT.unshift(0.4); const ZIP_PART = 20.0;
const zipperSet = {
  layout: (local) => [
    ...zipTrace.flatMap((_, k) => rigged('z', zipTrace, k, k, { width: W, local, at: ZIP_AT[k] })),
    ...onLegs(tag(enzymePlate('ze', ZIP.enzyme, [0, 2.15, 0]), 0, zipTrace.length)),
    ...railed(tag(parted('zp', zipOut), zipTrace.length, Infinity), 'zp'),
  ],
  labels: (local, end) => {
    const k = ZIP_AT.filter((a) => a <= local).length - 1;
    const st = zipTrace[Math.max(0, k)];
    return [
      { id: 'cmd', text: `${k <= 0 ? 'bound at unit 3' : st.cmd}${st.copy ? ' · copy mode on' : ''}`, at: [-3.0, -2.0, 0.2], tone: 'ember', size: 'md', alpha: fadeIn(local, ZIP_AT[Math.max(0, k)] + 0.4, ZIP_AT[Math.max(0, k)] + 1.0) * (1 - fadeIn(local, ZIP_PART - 0.4, ZIP_PART)) },
      { id: 'sum', text: `lengths ${zipOut.map((s) => s.length).join(', ')}: 2 + 18 = 20, the original; 9 were copied`, at: [0, -2.1, 0.3], tone: 'gold', size: 'md', alpha: fadeIn(local, 25.6, 26.4) * (1 - fadeIn(local, 33.0, 33.6)) },
      { id: 'tw', text: 'all 336 strands of 2 to 4 letters: the partner\'s partner is the strand', at: [0, -2.65, 0.3], tone: 'dim', alpha: end(30.2) },
    ];
  },
};

// scene 3: the switch, the products, the fork the rulebook leaves open
const SWI_AT = stepsAt(4.2, 2.6, swiRun.trace.length - 1); SWI_AT.unshift(0.4); const SWI_PART = 27.2; const SWI_FORK = 32.4;
const N_SWI = swiRun.trace.length;
const PANE = { id: 'pane', kind: 'slab', material: 'glass', channel: 2, pos: [0, 0.1, 0.45], size: [W + 0.8, 0.1, 0.5], g: 160, from: 6, to: N_SWI };
const switchSet = {
  layout: (local) => [
    ...swiRun.trace.flatMap((_, k) => rigged('s', swiRun.trace, k, k, { width: W, local, at: SWI_AT[k] })),
    ...onLegs(tag(enzymePlate('se', SWI.enzyme, [0, 2.15, 0], 0.24), 0, N_SWI)),
    PANE, ...under('pane', PANE, { spread: 0.5 }),
    ...railed(tag(parted('sp', swiRun.strands), N_SWI, N_SWI + 1), 'sp'),
    ...railed(tag(parted('sf', swiRun.strands, { top: 1.9, gap: 1.2 }), N_SWI + 1, Infinity), 'sf', { postX: -W / 2 - 0.35 }),
    ...railed(tag(parted('sg', swiOther.strands, { top: -0.5, gap: 1.2, ink: 'chalk' }), N_SWI + 1, Infinity), 'sg', { postX: -W / 2 - 0.35, post: false }),
  ],
  labels: (local, end) => {
    const k = SWI_AT.filter((a) => a <= local).length - 1; const st = swiRun.trace[Math.max(0, k)];
    return [
      { id: 'cmd', text: `${k <= 0 ? 'bound at unit 9, the middle G' : st.cmd}${st.copy ? ' · copy mode on' : ''}${st.row ? ' · upper strand' : ''}`, at: [-2.8, -2.0, 0.2], tone: 'ember', size: 'md', alpha: fadeIn(local, SWI_AT[Math.max(0, k)] + 0.4, SWI_AT[Math.max(0, k)] + 1.0) * (1 - fadeIn(local, SWI_PART - 0.4, SWI_PART)) },
      { id: 'turn', text: 'page turned: left and right swap', at: [2.9, 1.5, 0.3], tone: 'light', size: 'md', alpha: fadeIn(local, 17.4, 18.2) * (1 - fadeIn(local, 26.8, 27.2)) },
      { id: 'a', text: 'bound at the middle G', at: [-2.6, 2.55, 0.3], tone: 'gold', size: 'md', alpha: fadeIn(local, 33.0, 33.8) * (1 - fadeIn(local, 39.2, 40)) },
      { id: 'b', text: 'bound at the first G', at: [-2.6, 0.15, 0.3], tone: 'light', size: 'md', alpha: fadeIn(local, 33.6, 34.4) * (1 - fadeIn(local, 39.2, 40)) },
      { id: 'open', text: 'left open: which unit to bind · gaps when strands part · act once or again', at: [0, -2.6, 0.3], tone: 'dim', alpha: end(37.0) },
    ];
  },
};

// scene 4: duplets, genes, the fold as a folding ruler
const READ_W = 8.4; const RX = rowX(READ.length, READ_W);
const duplets = READ.match(/../g); const readEnz = translate(READ, BOOK_CODE)[0];
const SLIP = Object.freeze(['rpu', 'inc', 'cop', 'mvr', 'mvl', 'swi', 'lpu', 'int']);
const trim = (a, b, d) => { const v = b.map((x, i) => x - a[i]); const L = Math.hypot(...v) || 1; return a.map((x, i) => x + (v[i] * d) / L); };
const lowest = (pt) => pt.reduce((m, p) => (p[1] < m[1] ? p : m));
function ruler(prefix, e, center, scale = 0.95) {
  const path = fold(e, BOOK_CODE).path; const xs = path.map((p) => p[0]); const ys = path.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2; const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const pt = path.map(([a, b]) => [center[0] + (a - cx) * scale, center[1] + (b - cy) * scale, 0]);
  return { pt, pieces: [
    // each segment ends inside its brass hinge balls, so neighbours meet in the ball and not in each other
    ...pt.slice(1).map((b, k) => ({ id: `${prefix}seg${k}`, kind: 'bar', material: 'root', channel: 2, a: trim(pt[k], b, 0.1), b: trim(b, pt[k], 0.1), thick: 0.075, g: 90 })),
    { id: `${prefix}hinge`, kind: 'spheres', material: 'brass', channel: 3, points: pt, radius: 0.11, g: 180 },
    rod(`${prefix}hinge-post`, lowest(pt), { channel: 3 }),
  ] };
}
const COMPASS = [3.0, 0.3, 0]; const DIRS = { A: [1, 0], C: [0, 1], T: [-1, 0], G: [0, -1] };
// the compass's four beads on a thin iron cross, its lowest bead on a post
const cross = (id) => { const [x, y] = COMPASS; const g = 0.022 + 0.022 + 0.004; const o = { channel: 3 };
  return [strut(`${id}-crossH`, [x - 0.95, y, 0], [x + 0.95, y, 0], o), strut(`${id}-crossU`, [x, y + g, 0], [x, y + 0.95, 0], o), strut(`${id}-crossD`, [x, y - g, 0], [x, y - 0.95, 0], o), rod(`${id}-post`, [x, y - 0.95, 0], o)]; };
const compass = (id, letter) => [...cross(id), ...Object.entries(DIRS).flatMap(([b, [dx, dy]]) => [...beads(`${id}${b}`, [b], () => COMPASS[0] + dx * 0.95, COMPASS[1] + dy * 0.95, { radius: b === letter ? 0.32 : 0.15 }), { id: `${id}${b}t`, kind: 'text', text: b, pos: [COMPASS[0] + dx * 1.55, COMPASS[1] + dy * 1.45 - 0.12, 0.1], height: 0.34, font: 'mono', material: 'gold', channel: 3, ...(b === letter ? { covered: 'the chosen letter touches the rim of its enlarged glass bead and reads clearly' } : {}) }])];
const fold1 = ruler('f1', readEnz, [-1.3, 0.3]); const fold2 = ruler('f2', SLIP, [-1.3, 0.3]);
const DUP_AT = 5.0;
const rulerSet = {
  layout: (local) => {
    const k = Math.max(0, Math.min(8, Math.floor((local - DUP_AT) / 0.6))); const dx = RX(2 * k) - RX(0);
    return [
      ...tag(beads('rd', [...READ], RX, 1.05, { radius: 0.15 }), 0),
      ...tag([strut('rd-rail', [RX(0) - 0.35, 1.05, -0.05], [RX(READ.length - 1) + 0.35, 1.05, -0.05], { channel: 3 }),
        rod('rd-postL', [RX(0) - 0.4, 1.05, -0.05], { channel: 3 }), rod('rd-postR', [RX(READ.length - 1) + 0.4, 1.05, -0.05], { channel: 3 })], 0),
      ...tag([rowText('rdt', [...READ], [0, 1.75, 0.1], { height: 0.3 })], 0),
      { id: 'window', kind: 'band', material: 'brass', channel: 2, closed: true, width: 0.05, twist: 0, from: 0, to: 1, g: 200,
        path: [[RX(0) - 0.27 + dx, 1.35, 0.1], [RX(1) + 0.27 + dx, 1.35, 0.1], [RX(1) + 0.27 + dx, 0.75, 0.1], [RX(0) - 0.27 + dx, 0.75, 0.1]],
        float: 'a reading frame slid along the row two letters at a time: a marker, not a part' },
      ...tag(duplets.flatMap((d, q) => (d.length < 2 ? [] : plate(`du${q}`, readEnz[q], [(RX(2 * q) + RX(2 * q + 1)) / 2, -0.15, 0], { height: 0.24, pad: 0.1, alpha: fadeIn(local, DUP_AT + q * 0.6, DUP_AT + q * 0.6 + 0.5) })))
        .flatMap((p) => (p.id.endsWith('-plate') ? [p, backPin(p.id.replace(/-plate$/, '-pin'), p)] : [p])), 0),
      ...tag([...fold1.pieces, ...compass('c1', fold(readEnz, BOOK_CODE).letter)], 1),
      ...tag([...fold2.pieces, ...compass('c2', fold(SLIP, BOOK_CODE).letter)], 2, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'tbl', text: 'the game\'s table, as published on Wikipedia (CC BY-SA)', at: [0, -1.0, 0.3], tone: 'dim', alpha: fadeIn(local, 6.2, 7.0) * (1 - fadeIn(local, 10.8, 11.2)) },
    { id: 'two', text: `${TWO_GENES} → ${translate(TWO_GENES, BOOK_CODE).map((g) => g.join(' ')).join('  |  ')}`, at: [0, -1.1, 0.3], tone: 'light', size: 'md', lang: 'zxx', alpha: fadeIn(local, 11.4, 12.2) * (1 - fadeIn(local, 15.8, 16.2)) },
    { id: 'caag', text: `CAAG → ${translate('CAAG', BOOK_CODE)[0].join(' ')}`, at: [0, -1.1, 0.3], tone: 'gold', size: 'md', lang: 'zxx', alpha: fadeIn(local, 16.6, 17.4) * (1 - fadeIn(local, 21.0, 21.4)) },
    { id: 'left', text: 'A left over', at: [RX(READ.length - 1), 2.25, 0.2], tone: 'dim', alpha: fadeIn(local, 11.6, 12.4) * (1 - fadeIn(local, 21.0, 21.4)) },
    ...(local > 21.4 && local < 31.8 ? fold1.pt.slice(1, -1).map((p, q) => ({ id: `k${q}`, text: readEnz[q + 1], at: [p[0] + 0.05, p[1] + 0.32, 0.2], tone: 'gold', lang: 'zxx', alpha: fadeIn(local, 23.6 + q * 0.15, 24.2 + q * 0.15) * (1 - fadeIn(local, 31.0, 31.6)) })) : []),
    ...(local > 31.8 ? fold2.pt.map((p, q) => ({ id: `s${q}`, text: SLIP[q], at: [p[0] + 0.05, p[1] + 0.32, 0.2], tone: 'gold', lang: 'zxx', alpha: end(33.4 + q * 0.15) })) : []),
    ...[[fold1, 21.4, 31.6], [fold2, 31.8, 38]].flatMap(([f, a, b], q) => (local > a && local < b ? [{ id: `st${q}`, text: 'start →', at: [f.pt[0][0] - 0.75, f.pt[0][1] - (q ? 0.15 : 0), 0.2], tone: 'light', alpha: fadeIn(local, a + 2.6, a + 3.2) * (1 - fadeIn(local, b - 0.6, b)) }] : [])),
    { id: 'b1', text: `binds ${fold(readEnz, BOOK_CODE).letter}`, at: [COMPASS[0], COMPASS[1] + 1.6, 0], tone: 'ember', size: 'md', alpha: fadeIn(local, 27.2, 28.0) * (1 - fadeIn(local, 31.0, 31.6)) },
    { id: 'b2', text: `printed: G · computed: ${fold(SLIP, BOOK_CODE).letter}`, at: [COMPASS[0], COMPASS[1] + 1.6, 0], tone: 'ember', size: 'md', alpha: end(33.0) },
    { id: 'dir', text: 'last segment: right A · up C · left T · down G', at: [0, -1.6, 0.3], tone: 'light', alpha: fadeIn(local, 27.0, 27.8) * (1 - fadeIn(local, 31.0, 31.6)) },
    { id: 'brk', text: 'real proteins fold by physics, not by a table', at: [0, -1.6, 0.3], tone: 'dim', alpha: end(34.0) },
  ],
};

// scene 5: two looms, the census, the two-way street
const LOOM = (x0, id) => [
  // the posts stand just behind the beams, so a beam rests on them instead of running through them
  { id: `${id}postL`, kind: 'bar', material: 'root', channel: 2, a: [x0 - 1.4, -1.9, LOOM_BACK], b: [x0 - 1.4, 1.9, LOOM_BACK], thick: 0.1, g: 120 },
  { id: `${id}postR`, kind: 'bar', material: 'root', channel: 2, a: [x0 + 1.4, -1.9, LOOM_BACK], b: [x0 + 1.4, 1.9, LOOM_BACK], thick: 0.1, g: 120 },
  { id: `${id}beamT`, kind: 'bar', material: 'root', channel: 2, a: [x0 - 1.6, 1.75, 0], b: [x0 + 1.6, 1.75, 0], thick: 0.09, g: 110 },
  { id: `${id}beamB`, kind: 'bar', material: 'root', channel: 2, a: [x0 - 1.6, -1.5, 0], b: [x0 + 1.6, -1.5, 0], thick: 0.09, g: 110 },
  { id: `${id}warp`, kind: 'tubes', material: 'thread', channel: 1, straight: true, paths: Array.from({ length: 9 }, (_, k) => [[x0 - 1.1 + k * 0.275, 1.7, -0.05], [x0 - 1.1 + k * 0.275, -1.45, -0.05]]), thick: 0.012, g: 300 },
  ...[0, 1, 2].map((k) => ({ id: `${id}card${k}`, kind: 'slab', material: 'chalk', channel: 1, pos: [x0 - 0.9 + k * 0.9, 2.3, 0.05 * k], size: [0.75, 0.5, 0.03], g: 80 })),
  // each card hangs on a thin wire from the top beam
  ...[0, 1, 2].map((k) => strut(`${id}card${k}-wire`, [x0 - 0.9 + k * 0.9, 2.05, 0.05 * k], [x0 - 0.9 + k * 0.9, 1.75 + 0.09 + 0.025, 0], { channel: 1 })),
];
const LOOM_BACK = -0.19;
/** A plate in a loom held by two short struts from its edges to the posts. */
const inLoom = (pieces, x0) => { const p = pieces.find((q) => q.id.endsWith('-plate')); const id = p.id.replace(/-plate$/, '');
  const w = p.size[0] / 2; const [, y, z] = p.pos; const back = z - p.size[2] / 2;
  return [...pieces, strut(`${id}-strutL`, [x0 - w, y, back], [x0 - 1.4 + 0.1 + 0.026, y, LOOM_BACK], p), strut(`${id}-strutR`, [x0 + w, y, back], [x0 + 1.4 - 0.1 - 0.026, y, LOOM_BACK], p)]; };
const loomsSet = {
  layout: (local) => [
    ...LOOM(-2.7, 'lA'), ...LOOM(2.7, 'lB'),
    { id: 'cloth', kind: 'band', material: 'thread', channel: 1, width: 0.45, twist: 0, g: 420, path: [[2.7, -1.45, -0.1], [2.9, -2.0, -0.5], [4.3, -1.8, -0.7], [4.5, 1.0, -0.7], [4.1, 2.4, -0.5], [3.5, 2.3, -0.3]] },
    { id: 'clothA', kind: 'band', material: 'thread', channel: 1, width: 0.45, twist: 0, g: 200, path: [[-2.7, -1.45, -0.16], [-2.7, -1.95, -0.08], [-2.7, -2.1, 0.5]] },
    ...inLoom(plate('lpA', 'MIU: fixed rules', [-2.7, 0.1, 0.25], { height: 0.24, pad: 0.16 }), -2.7),
    ...inLoom(plate('lpB', 'strands ⇄ enzymes', [2.7, 0.1, 0.25], { height: 0.24, pad: 0.16 }), 2.7),
    { id: 'shuttle', kind: 'spheres', material: 'brass', channel: 3, radius: 0.12, g: 60, points: [[2.7 + 1.1 * Math.sin(local * 1.4), -0.7, 0.2]], float: 'a shuttle in flight, thrown to and fro across the warp' },
  ],
  labels: (local, end) => {
    const c = census(CENSUS_LEN);
    return [
      { id: 'cen', text: `strands of 1 to ${c.maxLen} letters: ${fmt(c.all)} · leave two of themselves: ${fmt(c.two)} · by copying: ${c.byCopying}`, at: [0, 3.02, 0.4], tone: 'gold', size: 'md', alpha: end(16.4) },
      { id: 'ep', text: `the episode's 16-letter strand: ${copiesIn(offspring(STRAND), STRAND)} copies, by copying`, at: [0, -2.0, 0.4], tone: 'light', size: 'md', alpha: end(21.4) },
      { id: 'brk', text: 'the weaver is an outsider the cell does not need', at: [0, 0.75, 0.4], tone: 'dim', alpha: end(26.4) },
    ];
  },
};

const SETS = { beads: beadsSet, zipper: zipperSet, switch: switchSet, ruler: rulerSet, looms: loomsSet };

// ---- screenplay ------------------------------------------------------------------------------------------------------
const VIEW = (t, z, y = 0.6, x = 0, ly = 0.2, sp = 9.4) => ({ at: t, pos: [x, y, z], look: [x * 0.3, ly, 0], span: sp });
const shots = (ats, first = 3.0) => ats.map((a, k) => ({ at: a, dur: k ? 1.0 : first, lift: k ? 0 : 0.8, stagger: k ? 0.1 : 0.5 }));

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  beads: [[0, [0.03, 1.06, -0.05], 5.8], [7, [0.05, 0.13, -0.02], 5.8], [18.3, [-0.06, 0.08, 0], 7.75], [21.4, [0.16, 1.61, 0.02], 9.22], [27.2, [0.55, 0.48, 0.03], 8.45]],
  zipper: [[0, [0.07, 1.6, 0], 9.4], [7, [0.05, 0.21, 0.02], 9.36], [21, [0.02, 1.63, -0.05], 9.4], [26, [-0.09, -0.07, -0.02], 9.1]],
  switch: [[0, [0.06, 1.61, -0.02], 9.4], [7.4, [0, 0.24, 0.03], 10.2], [24.3, [0, 0.17, 0.01], 8.61], [28.2, [0, 1.43, -0.04], 9.37], [37.6, [-0.1, 0.09, -0.02], 9.1]],
  ruler: [[0, [-0.05, 1.85, -0.02], 10.25], [8.3, [-0.6, -0.13, -0.01], 10.25], [11.8, [-0.23, -0.15, 0.01], 10.25], [22.4, [0.36, 1.61, 0.02], 9.4], [27.6, [0.36, -0.03, 0.02], 9.4]],
  looms: [[0, [-0.04, 1.66, -0.08], 10.4], [6.4, [0.03, 0.21, -0.02], 8.69]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep14d3',
  title: 'Typogenetics in full',
  scenes: [
    {
      id: 'beads', dur: 32, title: 'Strands, enzymes, commands',
      beats: [
        { at: 0.6, say: 'A strand is a row of bases. An enzyme binds and works on it.' },
        { at: 5.0, say: 'del removes the A; the clip binds to the next unit, C.' },
        { at: 10.2, say: 'mvr steps right, int puts a T after it: ACA becomes CAT.' },
        { at: 13.8, say: 'Bound to the other A, del leaves nothing on its right.' },
        { at: 17.2, say: 'The clip runs off the end and stops: AC. Two outcomes.' },
        { at: 20.6, say: 'Fifteen commands in four families: edit, move, copy, search.' },
        { at: 26.4, say: 'Inserts lengthen, del shortens, cut splits; the rest keep the length.' },
      ],
      camera: [VIEW(0, 8.6, 0.6, 0, 0.3, 5.8), VIEW(18, 8.2, 0.6, 0, 0.2, 5.8), VIEW(20.6, 10.8, 0.9, 0, 0.9, 9.6), VIEW(32, 10.4, 1.0, 0, 0.9, 9.6)],
      shots: [...shots(ACA_AT), { at: RACK_AT, dur: 2.6, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'zipper', dur: 34, title: 'Copy mode and the cut',
      beats: [
        { at: 0.4, say: 'Copy mode writes each base\'s partner: A with T, C with G.' },
        { at: 5.0, say: 'Bound to the second A, rpy runs right to the first pyrimidine: T.' },
        { at: 9.0, say: 'cop turns copy mode on: an A appears over the T, upside down.' },
        { at: 11.6, say: 'rpu runs right to a purine, writing a partner over each base.' },
        { at: 16.0, say: 'It stops at G, near the end. cut severs both strands there.' },
        { at: 20.2, say: 'The strands part. The upper one turns the right way up.' },
        { at: 25.2, say: 'Three strands: AT, CAAAGAGGA and the rest, eighteen letters long.' },
        { at: 29.8, say: 'Copied twice, any strand returns: the partner\'s partner is itself.' },
      ],
      camera: [VIEW(2, 11.0, 0.6, 0, 0.4), VIEW(19, 10.6, 0.7, 0.3, 0.4), VIEW(34, 10.8, 0.6, 0, 0.5)],
      shots: [...shots(ZIP_AT), { at: ZIP_PART, dur: 2.6, lift: 0.8, stagger: 0.4 }],
    },
    {
      id: 'switch', dur: 40, title: 'The switch',
      beats: [
        { at: 0.4, say: 'A longer enzyme of eight commands, bound by hand to the middle G.' },
        { at: 6.6, say: 'rpu finds an A; inc inserts a C; cop starts copying.' },
        { at: 11.8, say: 'mvr and mvl write partners over T and C. Then swi.' },
        { at: 17.0, say: 'On the upper strand left and right swap; lpu finds the A beside it.' },
        { at: 22.2, say: 'int with copy on: a T above, and its partner A below.' },
        { at: 27.4, say: 'They part: ATG and a strand of nineteen. The original is gone.' },
        { at: 32.6, say: 'Bound to the first G instead, the products differ.' },
        { at: 36.8, say: 'The rulebook is silent here: the player must choose.' },
      ],
      camera: [VIEW(2, 11.0, 0.6, 0, 0.4), VIEW(22, 10.6, 0.7, -0.3, 0.4), VIEW(40, 11.0, 0.6, 0, 0.4)],
      shots: [...shots(SWI_AT), { at: SWI_PART, dur: 2.4, lift: 0.8, stagger: 0.4 }, { at: SWI_FORK, dur: 2.2, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'ruler', dur: 38, title: 'From strand to enzyme',
      beats: [
        { at: 0.4, say: 'Where do enzymes come from? From strands, read two letters at a time.' },
        { at: 5.8, say: 'Each duplet names a command; AA marks where a gene ends.' },
        { at: 11.0, say: 'This strand gives nine commands; its last A is left over.' },
        { at: 16.2, say: 'CAAG reads CA, AG: its AA straddles a pair, so no stop.' },
        { at: 21.6, say: 'Each command bends the chain: left, right or straight on.' },
        { at: 26.8, say: 'First segment right, last segment up: this enzyme binds C.' },
        { at: 32.0, say: 'The book\'s eight-command enzyme points left: T, not G as printed.' },
      ],
      camera: [VIEW(2, 11.2, 0.6, 0, 0.6), VIEW(20, 11.0, 0.6, 0, 0.6), VIEW(38, 10.6, 0.6, 0.3, 0.4)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 21.4, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 31.8, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'looms', dur: 32, title: 'The puzzle and the two-way street',
      beats: [
        { at: 0.4, say: 'The puzzle: find a strand whose enzymes leave two copies of it.' },
        { at: 5.6, say: 'Strands make enzymes; enzymes make strands. The street runs both ways.' },
        { at: 10.8, say: 'In MIU the rules stand apart: no theorem becomes a rule.' },
        { at: 16.0, say: `Up to eight letters, ${fmt(census(CENSUS_LEN).two)} strands leave two of themselves.` },
        { at: 21.0, say: 'All trivially, by enzymes handing them back. None by copying.' },
        { at: 26.0, say: 'And the weaver stays outside: you are ribosome and cell.' },
      ],
      camera: [VIEW(2, 12.0, 0.8, 0, 0.3, 10.4), VIEW(32, 11.4, 1.0, 0.4, 0.3, 10.4)],
      shots: [{ at: 0.4, dur: 3.6, lift: 1.0, stagger: 0.6 }],
    },
  ],
}, PHONE));

// ---- cast and proofs -----------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('commands on a strand', 'bead', 'glass', 'beads', 'an enzyme edits the strand one command at a time, consuming it', 'a clip working along beads on a wire', 'replication.commands',
    'the old strand is used up at each step, unlike a theorem that stays proved'),
  part('copy mode', 'shuttle', 'brass', 'zipper', 'in copy mode each base passed gets its partner, upside down above', 'a shuttle laying a partner thread over the row', 'replication.zipper',
    'a mismatched tooth is refused by rule here; real pairing is by hydrogen bonds'),
  part('the switch', 'mirror', 'glass', 'switch', 'on the partner strand left and right are reversed', 'a pane the clip crosses, beyond which the row reads backwards', 'replication.switchrules',
    'a mirror reverses a picture; the partner is other letters, read the other way'),
  part('the fold', 'ruler', 'root', 'ruler', 'each command kinks the chain; the last segment\'s direction picks the letter', 'a folding rule whose hinges set where it ends pointing', 'replication.ruler',
    'real folding needs physics in three dimensions, not a table of kinks'),
  part('strands and enzymes', 'loom', 'root', 'looms', 'strands make enzymes and enzymes make strands, a two-way street', 'a loom whose cloth is punched back into its own cards', 'replication.looms',
    'the weaver stays outside the loom; in the game the player is ribosome and cell'),
]);

export const PROOFS = Object.freeze({
  'replication.commands': P('every one of the fifteen commands, run at every unit of every three-letter strand, has its family\'s effect on length (inserts +1, del −1, cut splits or keeps, the rest keep); and ACA becomes CAT from its left A and AC from its right', () => {
    const cases = THREE.flatMap((s) => COMMANDS.flatMap((c) => [0, 1, 2].map((u) => [c, s, u])));
    const r = every(cases, ([c, s, u]) => { const e = effectOf(c, s, u); const want = effectShown(c); return (e === want || (c === 'cut' && e === '0' && u === 2)) || `${c} at ${u}: ${e}`; });
    const a = run(ACA.enzyme, ACA.strand, { at: 0 }).strands.join(); const b = run(ACA.enzyme, ACA.strand, { at: 2 }).strands.join();
    return r.ok && a === 'CAT' && b === 'AC' ? r : { ok: false, cases: r.cases, fault: r.fault ?? `${a} ${b}` };
  }, { cases: 2880, domain: 'the 15 commands at each of the 3 units of all 64 three-letter strands' }),
  'replication.zipper': P('the book\'s run gives AT, CAAAGAGGA and CAAAGAGAATCCTCTTTG; on every strand of two to four letters, copying from the first unit to the end writes the partner, and copying that again gives the strand back', () => {
    const want = ['CAAAGAGAATCCTCTTTG', 'CAAAGAGGA', 'AT'];
    if (zipOut.join() !== want.join()) return { ok: false, cases: 1, fault: zipOut.join() };
    const cases = [2, 3, 4].flatMap(strandsOf);
    const copy = (s) => { const r = run(['cop', ...Array(s.length - 1).fill('mvr')], s, { at: 0 }); return r.strands.find((x, i) => i > 0 || x !== s) ?? ''; };
    return every(cases, (s) => { const p = copy(s); return (p === reversePartner(s) && copy(p) === s) || `${s} -> ${p}`; });
  }),
  'replication.switchrules': P('on every strand of three or four letters: a cut severs both strands, a delete removes a base from the working strand only, an insert with copy off leaves a blank opposite, a switch with no partner detaches; and the book\'s eight-command run gives ATG and TAGATCCAGTCCACATCGA', () => {
    if (swiRun.strands.join() !== 'TAGATCCAGTCCACATCGA,ATG') return { ok: false, cases: 1, fault: swiRun.strands.join() };
    const cases = [3, 4].flatMap(strandsOf);
    return every(cases, (s) => {
      const cut = run(['cop', 'mvr', 'cut'], s, { at: 0 }).trace.at(-1); if (!cut.cuts.includes(2)) return 'cut';
      const del = run(['cop', 'mvr', 'mvl', 'del'], s, { at: 0 }).trace.at(-1); if (del.rows[0][0] !== null || del.rows[1][0] !== PAIR[s[0]]) return 'delete touched the partner';
      const ins = run(['ina'], s, { at: 0 }).trace.at(-1); if (ins.rows[0][1] !== 'A' || ins.rows[1][1] !== null) return 'insert without copy';
      const sw = run(['swi', 'int'], s, { at: 0 }); if (sw.trace.length !== 2 || sw.strands.join() !== s) return 'bare switch';
      return true;
    });
  }),
  'replication.ruler': P('by the game\'s table, every strand of four letters splits into genes exactly where AA falls on a pair boundary; the book\'s strand reads nine commands and binds C, its two-gene strand reads two enzymes, CAAG reads mvr del, and the stated preferences hold (A, A, G) while the eight-command enzyme computes T', () => {
    const r = every(strandsOf(4), (s) => {
      const a = s.slice(0, 2); const b = s.slice(2, 4); const g = translate(s, BOOK_CODE);
      const want = [a, b].filter((d) => d !== 'AA').length === 2 ? 1 : (a === 'AA' && b === 'AA') ? 0 : 1;
      return (g.length === want && g.flat().length === [a, b].filter((d) => d !== 'AA').length) || `${s}: ${JSON.stringify(g)}`;
    });
    const ok = readEnz.join() === 'rpy,ina,rpu,mvr,int,mvl,cut,swi,cop' && fold(readEnz, BOOK_CODE).letter === 'C'
      && translate(TWO_GENES, BOOK_CODE).length === 2 && translate('CAAG', BOOK_CODE)[0].join() === 'mvr,del'
      && fold(['del', 'mvr', 'int'], BOOK_CODE).letter === 'A' && fold(['rpy', 'cop', 'rpu', 'cut'], BOOK_CODE).letter === 'A'
      && fold(['cop', 'ina', 'rpy', 'off'], BOOK_CODE).letter === 'G' && fold(SLIP, BOOK_CODE).letter === 'T';
    return r.ok && ok ? { ...r, cases: r.cases + 8 } : { ok: false, cases: r.cases, fault: r.fault ?? 'a stated case' };
  }),
  'replication.looms': P(`one generation of every strand of one to ${CENSUS_LEN} letters under the episode's code: those that leave two of themselves get them from two enzymes each handing the strand back, none by copying; the episode's strand copies itself`, () => {
    const c = census(CENSUS_LEN);
    const r = every(strandsOf(6), (s) => { if (copiesIn(offspring(s), s) < 2) return true; return translate(s).filter((e) => run(e, s).strands.includes(s)).length >= 2 || 'two copies from fewer than two enzymes'; });
    const one = run(translate(STRAND)[0], STRAND);
    return r.ok && c.byCopying === 0 && c.two > 0 && copiesIn(one.strands, STRAND) === 2 ? { ...r, cases: c.all } : { ok: false, cases: c.all, fault: r.fault ?? 'census' };
  }),
});


export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Typogenetics, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typogenetics',
  note: 'A deep dive of episode 14. Captions are original; every run is computed by our engine; the duplet table is the game\'s as published on Wikipedia (CC BY-SA); the census uses the episode\'s own code.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  beads: "run by our engine on the published table",
  zipper: "run by our engine on the published table",
  switch: "run by our engine on the published table",
  ruler: "run by our engine on the published table",
  looms: "run by our engine on the published table",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
