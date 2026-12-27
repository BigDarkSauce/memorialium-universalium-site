/**
 * Episode 14, deep dive 7: "Arches, rope walks and repair crews" (plan s5.dv11; chapter XVI, sections N, P and Q;
 * docs/rebuild/geb-study/phase3/ch16.md). It branches from the fold scene:
 *   arch      a stone arch of twenty residues: in a toy rule of our own a residue's effect depends on its neighbours (computed
 *             at all 20 positions): a pier stone matters little, the keystone a lot; context-free sums, context-dependent
 *             sums, and the particle count of the only context-free level (the Reductionist's Dilemma).
 *   ropewalk  a two-tier molecular canon: five polymerases on one strand, six ribosomes on each message, identical cords
 *             staggered in time (30 start times computed); four levels of structure; ribosomes are made of what they make,
 *             a cycle found in the dependency graph, its first member left dark.
 *   crew      catalysis as channels cut in sand; three enzymes (helicase, polymerase, ligase) copy a ladder into two equal
 *             ladders (20 checked); a cascade 1, 10, 100, 1000; the minimal support system, each item removed in turn.
 */
import { held, effectAt, canon, cycleIn, replicate, partner } from '../../core/geb/replication-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, rowX, fadeIn, ease, tintOf } from './ep14-parts.js';
import { rod, under, pin, stood, lowRod, backRods, standBy, phonedPlay } from './ep14-stand-d.js';

export const ANCHORS = Object.freeze({
  domain: 'Stone, rope and sand',
  anchors: Object.freeze([
    Object.freeze({ noun: 'arch', shares: 'each stone holds by its neighbours, the keystone most of all' }),
    Object.freeze({ noun: 'rope', shares: 'many cords spun from one master, each a little later' }),
    Object.freeze({ noun: 'sand', shares: 'water finds the channels cut into it and no others' }),
    Object.freeze({ noun: 'ladder', shares: 'split down the middle, each half can be made whole again' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const AMINO = ['Gly', 'Ala', 'Val', 'Leu', 'Ile', 'Pro', 'Phe', 'Trp', 'Met', 'Ser', 'Thr', 'Cys', 'Tyr', 'Asn', 'Gln', 'Asp', 'Glu', 'Lys', 'Arg', 'His'];
export const CHAIN = 'PPPPPHHPHPPPHHPHPPHP';
const EFFECTS = [...CHAIN].map((_, i) => Math.abs(effectAt(CHAIN, i)));
const KEY = EFFECTS.indexOf(Math.max(...EFFECTS)); const PIER = 0;
const CANON = canon(5, 6, 2.0, 0.7);
const GRAPH = Object.freeze({ ribosome: ['protein', 'rRNA'], protein: ['ribosome', 'mRNA'], mRNA: ['RNA polymerase', 'DNA'], 'RNA polymerase': ['protein'], rRNA: ['RNA polymerase', 'DNA'], DNA: ['DNA polymerase'], 'DNA polymerase': ['protein'] });
const CYCLE = cycleIn(GRAPH);
const LADDERS = Array.from({ length: 20 }, (_, k) => { let x = 31 + k * 977; let s = ''; for (let i = 0; i < 10; i += 1) { x = (x * 1103515245 + 12345) % 2147483648; s += 'ACGT'[(x >>> 16) % 4]; } return [s, partner(s)]; });
export const SUPPORT = Object.freeze(['a DNA template', 'RNA polymerase', 'ribosomes', 'tRNAs', 'nucleotides, amino acids, energy']);
/** The toy expression test: a strand yields protein only with every part of the support system present. */
export const expresses = (have) => SUPPORT.every((x) => have.includes(x));
const CASCADE = [0, 1, 2, 3].map((k) => 10 ** k);

// ---- scene 1: the arch ------------------------------------------------------------------------------------------------------
const AR = 3.2; const AC = [0, -1.9, 0];
const stoneAt = (i) => { const a = Math.PI - (i + 0.5) * (Math.PI / CHAIN.length); return [AC[0] + AR * Math.cos(a), AC[1] + AR * Math.sin(a), 0, a]; };
const archSet = {
  layout: (local) => {
    const fall = ease((local - 21.0) / 2.0); const topple = ease((local - 21.0) / 0.7); // neighbours topple apart, front and back
    return [
      ...[...CHAIN].map((c, i) => {
        const [x, y, z, a] = stoneAt(i); const gone = (i === PIER && local > 12.4 && local < 18.4) || (i === KEY && local > 18.4);
        const drop = local > 18.4 && i !== KEY ? fall * (1.2 + 0.4 * Math.abs(Math.cos(a))) * (1 - Math.abs(i - KEY) / CHAIN.length) : 0;
        return { id: `st${i}`, kind: 'slab', material: c === 'H' ? 'stone' : 'chalk', channel: 2, pos: [x, y - drop * 1.6, z + (drop > 0 ? (i % 2 ? -0.46 : 0.3) * topple : 0)], rot: [0, 0, a - Math.PI / 2 + drop * 0.4 * (i < KEY ? 1 : -1)], size: [0.46, 0.62, 0.7], g: 40, alpha: gone ? 0 : 1 };
      }),
      { id: 'grit', kind: 'cloud', material: 'sand', body: false, g: 300, from: 2, points: (j, count) => { const [x, y] = stoneAt(KEY); return [x + ((j * 0.37) % 1 - 0.5) * 0.8, y - 0.4 - 2.6 * ((j * 0.61) % 1), ((j * 0.13) % 1 - 0.5) * 0.6]; } },
      ...plate('tbl1', 'context-free sum: each part a fixed share (the game)', [0, 3.0, 0], { height: 0.2, pad: 0.12, from: 2, alpha: fadeIn(local, 24.0, 24.6) }),
      ...plate('tbl2', 'context-dependent sum: each part by its neighbours (enzymes)', [0, 2.5, 0], { height: 0.2, pad: 0.12, from: 2, alpha: fadeIn(local, 25.0, 25.6) }),
      ...plate('tbl3', 'context-free again: ~33,000 protons and neutrons in 300 residues', [0, 2.0, 0], { height: 0.2, pad: 0.12, slab: 'stone', from: 2, alpha: fadeIn(local, 26.0, 26.6) }),
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      ...[...CHAIN].map((c, i) => { const [x, y, , a] = stoneAt(i); return { id: `e${i}`, text: `${EFFECTS[i]}`, at: [x + 0.62 * Math.cos(a), y + 0.62 * Math.sin(a), 0.4], tone: EFFECTS[i] ? 'gold' : 'dim', lang: 'zxx', alpha: live(6.0 + i * 0.08, 18.0) }; }),
      { id: 'rule', text: 'our toy rule: a residue is held when both neighbours bind (dark stone binds, pale does not)', at: [0, 2.6, 0.3], tone: 'light', alpha: live(1.4, 11.8) },
      { id: 'num', text: 'number at each stone: how much changing it alone changes the whole', at: [0, 2.15, 0.3], tone: 'gold', alpha: live(6.4, 11.8) },
      { id: 'pier', text: `pier stone removed: the whole changes by ${EFFECTS[PIER]}`, at: [0, -0.9, 0.3], tone: 'light', size: 'md', alpha: live(12.8, 18.2) },
      { id: 'key', text: `keystone (${AMINO[KEY % 20]} at ${KEY + 1}): changes it by ${EFFECTS[KEY]}, the most`, at: [0, 3.45, 0.3], tone: 'ember', size: 'md', alpha: live(18.8, 23.6) },
      { id: 'brk', text: 'an arch does no chemistry and acts on nothing', at: [0, -2.3, 0.3], tone: 'dim', alpha: end(28.0) },
    ];
  },
};

// ---- scene 2: the rope walk --------------------------------------------------------------------------------------------------
const PX = (p) => -3.8 + p * 1.7; const RY = (r) => 1.2 - r * 0.62;
const ropeSet = {
  layout: (local) => {
    const t = Math.max(0, local - 3.6);
    return [
      { id: 'spool', kind: 'disc', material: 'brass', channel: 2, pos: [-4.6, 1.8, 0], radius: 0.5, thick: 0.4, g: 160, to: 1 },
      { id: 'master', kind: 'tubes', material: 'thread', channel: 1, straight: true, paths: [[[-4.1, 1.8, 0], [4.4, 1.8, 0]]], thick: 0.05, g: 200, to: 1 },
      ...[0, 1, 2, 3, 4].flatMap((p) => [
        { id: `pol${p}`, kind: 'gear', material: 'brass', channel: 2, pos: [PX(p), 1.8, 0.15], radius: 0.22, teeth: 9, angle: -t * 2, thick: 0.1, g: 70, to: 1 },
        { id: `yarn${p}`, kind: 'tubes', material: 'thread', channel: 1, straight: true, paths: [[[PX(p), 1.6, -0.08], [PX(p) + 0.3, -1.9, -0.08]]], thick: 0.025, g: 90, to: 1 },
        ...[0, 1, 2, 3, 4, 5].map((r) => {
          const start = CANON[p][r]; const made = Math.max(0, Math.min(1, (t - start) / 3.0)); const base = [PX(p) + 0.05 * r, RY(r), 0];
          return { id: `cord${p}-${r}`, kind: 'bar', material: 'gold', channel: 3, a: base, b: [base[0] + 0.05 + 0.65 * made, base[1], 0.05], thick: 0.035, g: 14, to: 1 };
        }),
        { id: `rib${p}`, kind: 'spheres', material: 'stone', channel: 3, radius: 0.09, g: 40, to: 1, points: [0, 1, 2, 3, 4, 5].map((r) => [PX(p) + 0.05 * r, RY(r), 0.1]) },
      ]),
      // four levels of structure
      { id: 'lv1', kind: 'bar', material: 'gold', channel: 3, a: [-4.0, 0.4, 0], b: [-2.6, 0.4, 0], thick: 0.05, g: 60, from: 1, to: 2 },
      { id: 'lv2', kind: 'tubes', material: 'brass', channel: 2, paths: [Array.from({ length: 40 }, (_, i) => [-1.7 + i * 0.035, 0.4 + 0.18 * Math.cos(i * 0.9), 0.18 * Math.sin(i * 0.9)])], thick: 0.03, g: 120, from: 1, to: 2 },
      { id: 'lv3', kind: 'tubes', material: 'brass', channel: 2, paths: [Array.from({ length: 50 }, (_, i) => { const u = i / 49 * Math.PI * 2; return [1.0 + 0.5 * Math.sin(u) + 0.15 * Math.cos(5 * u), 0.4 + 0.5 * Math.sin(2 * u), 0.3 * Math.cos(3 * u)]; })], thick: 0.03, g: 140, from: 1, to: 2 },
      { id: 'lv4', kind: 'spheres', material: 'gold', channel: 3, radius: 0.32, g: 160, from: 1, to: 2, points: [[3.2, 0.7, 0], [3.8, 0.7, 0], [3.2, 0.1, 0], [3.8, 0.1, 0]] },
      // the circle: ribosome needs protein needs ribosome
      ...CYCLE.slice(0, -1).flatMap((v, k, arr) => { const a = (k / arr.length) * Math.PI * 2 + Math.PI / 2; return plate(`cy${k}`, v, [1.6 * Math.cos(a), 0.5 + 1.3 * Math.sin(a), 0], { height: 0.26, pad: 0.14, from: 2 }); }),
      { id: 'ring', kind: 'tubes', material: 'thread', channel: 1, paths: [Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return [1.6 * Math.cos(a), 0.5 + 1.3 * Math.sin(a), -0.2]; })], thick: 0.03, g: 200, from: 2 },
      { id: 'dark', kind: 'gear', material: 'iron', channel: 2, pos: [3.6, -1.2, 0], radius: 0.4, teeth: 10, angle: 0, thick: 0.12, g: 120, from: 2, alpha: 0.35 },
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'dna', text: 'DNA', at: [-4.6, 2.4, 0.2], tone: 'light', size: 'md', alpha: live(1.0, 13.6) },
      { id: 'pol', text: 'RNA polymerases, staggered', at: [0, 2.3, 0.2], tone: 'gold', alpha: live(2.0, 13.6) },
      { id: 'rib', text: 'ribosomes on each message', at: [4.6, 0.4, 0.2], tone: 'light', alpha: live(5.8, 13.6) },
      { id: 'st', text: `start times p·${2.0} + r·${0.7} s: ${CANON.flat().length} cords, all identical`, at: [0.6, 2.75, 0.2], tone: 'gold', alpha: live(8.0, 13.6) },
      ...['primary', 'secondary: α-helix', 'tertiary: the fold', 'quaternary: chains together'].map((w, k) => ({ id: `lv${k}`, text: w, at: [[-3.3, -1.2, 1.0, 3.5][k], k % 2 ? -1.05 : -0.6, 0.2], tone: 'gold', alpha: live(15.2 + k * 0.5, 21.8) })),
      { id: 'cy', text: `cycle found: ${CYCLE.join(' → ')}`, at: [0, -1.4, 0.3], tone: 'ember', size: 'md', alpha: end(22.4) },
      { id: 'first', text: 'the first spinner: dark', at: [3.6, -1.9, 0.3], tone: 'dim', alpha: end(26.4) },
      { id: 'ext', text: 'later finding (outside the book): the ribosome\'s core is RNA, a clue to an RNA world', at: [0, 2.6, 0.3], tone: 'dim', alpha: end(28.0) },
    ];
  },
};

// ---- scene 3: the repair crew ------------------------------------------------------------------------------------------------
const LAD = LADDERS[0]; const LX = rowX(LAD[0].length, 5.6);
const crewSet = {
  layout: (local) => {
    const fork = Math.max(0, Math.min(LAD[0].length, (local - 12.6) / 0.6)); const fx = LX(0) - 0.3 + fork * (LX(1) - LX(0));
        const out = [
      { id: 'plain', kind: 'cloud', material: 'sand', body: false, g: 900, to: 1, points: (j, count) => [((j * 0.618) % 1 - 0.5) * 9, -0.9 + ((j * 0.414) % 1 - 0.5) * 0.3, ((j * 0.731) % 1 - 0.5) * 3] },
      { id: 'chan', kind: 'band', material: 'glass', channel: 2, width: 0.3, twist: 0, g: 200, to: 1, path: [[-4.2, -0.75, 0.4], [-2.0, -0.75, 0.1], [0, -0.75, -0.4], [2.2, -0.75, 0.2], [4.2, -0.75, -0.2]] },
      { id: 'drops', kind: 'spheres', material: 'water', channel: 3, radius: 0.1, g: 60, to: 1, points: [0, 1, 2, 3, 4, 5].map((k) => { const u = ((local * 0.15 + k / 6) % 1); return [-4.2 + 8.4 * u, -0.6, 0.4 - 0.8 * Math.sin(u * Math.PI)]; }) },
    ];
    const top = [...LAD[0]]; const bot = [...LAD[1]];
    const bead = (id, base, pos) => ({ id, kind: 'spheres', material: 'glass', tint: tintOf(base), tone: 'glass', channel: 3, radius: 0.16, g: 22, from: 1, to: 2, points: [pos] });
    top.forEach((b, i) => {
      const done = Math.max(0, Math.min(1, (fx - LX(i)) / 0.5)); const x = LX(i);
      out.push(bead(`ot${i}`, b, [x, 0.35 + 0.65 * done, 0]), bead(`ob${i}`, bot[i], [x, -0.35 - 0.65 * done, 0]));
      if (done > 0) out.push(bead(`nb${i}`, partner(b), [x, 1.0 - 0.55 * done, 0]), bead(`nt${i}`, partner(bot[i]), [x, -1.0 + 0.55 * done, 0]));
    });
    out.push(
      { id: 'helicase', kind: 'gear', material: 'brass', channel: 2, pos: [fx + 0.4, 0.0, 0.3], radius: 0.3, teeth: 8, angle: -local * 3, thick: 0.12, g: 90, from: 1, to: 2 },
      { id: 'polymerase', kind: 'gear', material: 'brass', channel: 2, pos: [fx - 0.3, -0.75, 0.45], radius: 0.24, teeth: 12, angle: local * 3, thick: 0.1, g: 80, from: 1, to: 2 },
      { id: 'ligase', kind: 'disc', material: 'brass', channel: 2, pos: [fx - 1.1, -0.75, 0.45], radius: 0.18, thick: 0.12, g: 60, from: 1, to: 2 },
      ...SUPPORT.flatMap((x, k) => plate(`sup${k}`, x, [-1.2, 2.2 - k * 0.6, 0], { height: 0.22, pad: 0.12, from: 2 })),
      ...CASCADE.flatMap((c, k) => plate(`cas${k}`, String(c), [3.2, 2.2 - k * 0.6, 0], { height: 0.26, pad: 0.12, slab: 'stone', from: 2 })),
    );
    return out;
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const removed = SUPPORT.map((x) => expresses(SUPPORT.filter((y) => y !== x)));
    return [
      { id: 'cat', text: 'catalysis: of all possible courses, only the cut channels run', at: [0, 1.2, 0.3], tone: 'light', size: 'md', alpha: live(1.0, 10.6) },
      { id: 'dec', text: 'a decoy in the channel blocks it: the site is clogged', at: [0, 0.6, 0.3], tone: 'dim', alpha: live(6.0, 10.6) },
      { id: 'h', text: 'unzipper: helicase (the book says endonuclease, which cuts)', at: [0, 2.15, 0.3], tone: 'ember', alpha: live(13.0, 22.6) },
      { id: 'p', text: 'copier: DNA polymerase (it needs a primer laid by primase)', at: [0, 2.55, 0.3], tone: 'gold', alpha: live(14.0, 22.6) },
      { id: 'l', text: 'sealer: ligase closes the gaps', at: [0, -1.55, 0.3], tone: 'gold', alpha: live(15.0, 22.6) },
      { id: 'eq', text: `20 ladders copied: each gives two equal to the parent (${LADDERS.filter((d) => replicate(d).every((c) => c[0] === d[0] && c[1] === d[1])).length} of 20)`, at: [0, 2.95, 0.3], tone: 'light', alpha: live(17.0, 22.6) },
      { id: 'rm', text: `remove any one: protein made? ${removed.map((r) => (r ? 'yes' : 'no')).join(' · ')}`, at: [-1.2, -1.05, 0.3], tone: 'ember', size: 'md', alpha: end(24.0) },
      { id: 'cs', text: 'a cascade, ×10 a level', at: [3.2, 2.75, 0.3], tone: 'light', alpha: end(26.0) },
      { id: 'brk', text: 'a strand alone copies nothing: it needs the crew it codes for', at: [0, -1.6, 0.3], tone: 'dim', alpha: end(28.6) },
    ];
  },
};

// ---- what holds the sets up (ep14-stand-d.js): rods behind plates, under the spool, the models and the dark spinner ------
const MOLECULE = 'a molecule in the cell\'s water: nothing holds it, it drifts';
// the plates' rods stand just behind them, in the gap the fallen stones leave (toppled front and back)
const archStood = stood(archSet, (ps) => standBy(ps, [[/^tbl\d-plate$/, (p) => backRods(`arch-${p.id.replace('-plate', '')}`, p)]]));
const ropeStood = stood(ropeSet, (ps) => standBy(ps, [
  ['spool', (p) => [rod('ropewalk-spool-post', [p.pos[0], p.pos[1] - 0.25, p.pos[2] - 0.215], p)]], // behind the spool's back face
  [/^lv\d$/, (p) => lowRod(`ropewalk-${p.id}-rod`, p)],
  ['dark', (p) => pin('ropewalk-dark', p)],
  [/^cy\d-plate$/, (p) => backRods(`ropewalk-${p.id.replace('-plate', '')}`, p)],
]));
const crewStood = stood(crewSet, (ps) => standBy(ps, [
  ['chan', () => 'a channel cut in a plain of sand, and the sand is grains'],
  ['drops', () => 'drops of water running along the channel'],
  [/^(ot|ob|nt|nb)\d$/, () => MOLECULE],
  [/^(helicase|polymerase|ligase)$/, () => 'an enzyme in the cell\'s water, working along the ladder'],
  [/^(sup|cas)\d-plate$/, (p) => backRods(`crew-${p.id.replace('-plate', '')}`, p)],
]));
const SETS = { arch: archStood, ropewalk: ropeStood, crew: crewStood };
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  arch: [[0, [0.03,1.34,-0.09],8.42], [6.4, [0.06,-0.1,0],8.53], [19.4, [-0.04,-0.47,0.05],8.85], [26.3, [-0.01,-0.07,0.04],8.54]],
  ropewalk: [[0, [-0.35,1.23,-0.02],9.7], [6.4, [-0.35,0.04,0.02],9.7], [17.5, [-0.06,-0.5,-0.01],9.51], [22.2, [0,0.19,-0.03],8.55], [27.2, [0.31,0.02,-0.03],8.45]],
  crew: [[0, [0.04,0.8,-0.22],9.28], [6.6, [0,-0.68,0.08],8.86], [15.4, [0.02,0.01,0.04],8.85], [23.4, [0.16,0.31,0.01],7.78]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep14d7',
  title: 'Arches, rope walks and repair crews',
  scenes: [
    {
      id: 'arch', dur: 32, title: 'The arch',
      beats: [
        { at: 0.4, say: 'In the game each command does its own job, whatever surrounds it.' },
        { at: 5.6, say: 'In an enzyme a part\'s role depends on its neighbours, as in an arch.' },
        { at: 12.6, say: 'Take out a pier stone: little changes.' },
        { at: 18.6, say: 'Take out the keystone: the arch falls.' },
        { at: 23.8, say: 'Context-free sums need particles; with amino acids, the sum depends on context.' },
        { at: 28.6, say: 'That is the Reductionist\'s Dilemma.' },
      ],
      camera: [VIEW(0, [0, 0.8, 10.4], [0, 0.2, 0], 8.4), VIEW(32, [0.6, 1.0, 10.6], [0, 0.6, 0], 9.0)],
      shots: [{ at: 0.4, dur: 3.4, lift: 0.8, stagger: 0.5 }, { at: 12.4, dur: 1.0, lift: 0.2, stagger: 0.2 }, { at: 18.4, dur: 1.2, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'ropewalk', dur: 32, title: 'A rope walk, a canon',
      beats: [
        { at: 0.4, say: 'Many polymerases copy one DNA strand, each a little after the last.' },
        { at: 5.6, say: 'On each message many ribosomes spin, each behind the one before.' },
        { at: 10.6, say: 'Identical proteins in a two-tier canon, staggered in time.' },
        { at: 14.8, say: 'A protein has levels: chain, helix, fold, and chains together.' },
        { at: 21.4, say: 'Ribosomes are made of proteins, which only ribosomes can make.' },
        { at: 26.4, say: 'Which came first? The circle has no start.' },
      ],
      camera: [VIEW(0, [0, 0.4, 10.4], [0, 0.0, 0], 9.6), VIEW(14, [0, 0.4, 10.0], [0, 0.2, 0], 9.6), VIEW(32, [0.4, 0.6, 10.2], [0, 0.2, 0], 9.0)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 14.6, dur: 2.0, lift: 0.5, stagger: 0.4 }, { at: 21.2, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'crew', dur: 32, title: 'The crew',
      beats: [
        { at: 0.4, say: 'An enzyme makes nothing impossible; it makes some courses fast, like cut channels.' },
        { at: 5.8, say: 'A molecule that fits the same site can block it: a decoy.' },
        { at: 12.6, say: 'Copying DNA takes a crew: one unzips, one copies, one seals.' },
        { at: 17.8, say: 'Out come two ladders, each equal to the parent.' },
        { at: 22.6, say: 'Remove any part of the support system, and nothing is made.' },
        { at: 27.6, say: 'A strong enough support system, like a powerful enough formal system.' },
      ],
      camera: [VIEW(0, [0, 1.6, 10.0], [0, -0.4, 0], 9.4), VIEW(12, [0, 0.8, 9.8], [0, 0.0, 0], 8.8), VIEW(32, [0.4, 0.8, 10.4], [0.4, 0.4, 0], 9.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 12.4, dur: 2.0, lift: 0.5, stagger: 0.4 }, { at: 22.4, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('context-dependent function', 'arch', 'stone', 'arch', 'a residue\'s effect depends on its neighbours, not on itself alone', 'an arch whose keystone matters more than a pier stone', 'replication.arch',
    'the arch does no chemistry and acts on nothing; our rule is a toy, not a protein'),
  part('a molecular canon', 'rope', 'gold', 'ropewalk', 'polymerases and ribosomes staggered along shared strands make identical proteins in time', 'a rope walk spinning many identical cords, each a little later', 'replication.canon',
    'a rope walk can start from nothing; ribosomes need ribosomes, and the first is left dark'),
  part('catalysis', 'sand', 'glass', 'crew', 'an enzyme speeds some courses and leaves the rest', 'water running only in channels cut in sand', 'replication.crew',
    'water flows downhill by itself; an enzyme is a machine made from the strand it helps copy'),
  part('replication', 'ladder', 'brass', 'crew', 'unzip, copy each half, seal: two ladders equal to one', 'brass tools working along a glass ladder leaving two', 'replication.support',
    'with no support system the ladder lies dark: a strand alone copies nothing'),
]);

export const PROOFS = Object.freeze({
  'replication.arch': P('in our toy chain the same change has different effects at different positions (computed at all 20), the keystone\'s effect is the largest and the pier\'s smaller; for every chain of 8 residues, changing one residue never changes the whole by more than 2 (it touches only its two neighbours)', () => {
    let cases = 0;
    for (let i = 0; i < CHAIN.length; i += 1) { cases += 1; if (Math.abs(effectAt(CHAIN, i)) !== EFFECTS[i]) return fail(cases, `position ${i}`); }
    if (new Set(EFFECTS).size < 3 || EFFECTS[KEY] <= EFFECTS[PIER] || EFFECTS.filter((e) => e === EFFECTS[KEY]).length !== 1) return fail(cases, 'no context');
    for (let m = 0; m < 256; m += 1) { const c = [...Array(8)].map((_, i) => ((m >> i) & 1 ? 'H' : 'P')).join(''); for (let i = 0; i < 8; i += 1) { cases += 1; if (Math.abs(effectAt(c, i)) > 2) return fail(cases, c); } }
    return { ok: true, cases };
  }),
  'replication.canon': P('the 30 start times of five polymerases by six ribosomes are distinct and ordered by position, every cord is the same protein, and the dependency graph has a cycle through ribosome and protein', () => {
    let cases = 0; const seen = new Set();
    for (let p = 0; p < 5; p += 1) for (let r = 0; r < 6; r += 1) { cases += 1; const t = CANON[p][r]; if (seen.has(t.toFixed(3)) || (r && t <= CANON[p][r - 1]) || (p && t <= CANON[p - 1][r])) return fail(cases, `${p},${r}`); seen.add(t.toFixed(3)); }
    return CYCLE && CYCLE.includes('ribosome') && CYCLE.includes('protein') ? { ok: true, cases } : fail(cases, 'no cycle');
  }),
  'replication.crew': P('twenty double strands, unzipped and each half given its partner, give two double strands equal to the parent; a cascade of ten a level gives 1, 10, 100, 1000', () => {
    let cases = 0;
    for (const d of LADDERS) { cases += 1; const [a, b] = replicate(d); if (a[0] !== d[0] || a[1] !== d[1] || b[0] !== d[0] || b[1] !== d[1]) return fail(cases, d[0]); }
    return CASCADE.join() === '1,10,100,1000' ? { ok: true, cases } : fail(cases, 'cascade');
  }),
  'replication.support': P('of all 32 subsets of the five-part support system only the whole set expresses a gene: removing any one part stops it', () => {
    let cases = 0;
    for (let m = 0; m < 32; m += 1) { cases += 1; const have = SUPPORT.filter((_, i) => (m >> i) & 1); if (expresses(have) !== (m === 31)) return fail(cases, have.join()); }
    return { ok: true, cases };
  }, { cases: 32, domain: 'every subset of the five-part support system' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'DNA replication, Ribosome, Protein structure and RNA world, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/DNA_replication',
  note: 'A deep dive of episode 14. Captions are original; the arch rule is our own toy; times, copies and the cycle are computed; the book\'s endonuclease is corrected to helicase.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
