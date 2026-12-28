/**
 * Episode 14, "Self-reference and self-replication": the screenplay (ep14-play.js) and its formations (ep14-forms.js)
 * made into a pure function of time by js/cinema/film.js, with labels pinned to the bases, codons, amino acids and
 * commands, and the bodies the grains become. Bodies: channel 2 the roots and shoot, the brass press (its platen comes down
 * to print), the braided threads, the messenger RNA's ribbon, the brass gear (it rolls along the strand as it writes), the
 * ladders of the two dogmas; channel 3 the glass beads and rods, the gold amino acids, the chalk sheet, the mirror.
 * Every letter in a label is computed (genetic.js, quine.js, typogenetics-cinema.js).
 * The hold (ep14-hold.js): the learner builds an enzyme for ACGT; holdFrame draws what it writes.
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame, index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { genetic, quine } from '../../core/geb/index.js';
import { fold, translate } from '../../core/geb/typogenetics-cinema.js';
import { anticodon } from '../../core/geb/replication-cinema.js';
import { glyphPoints } from '../glyphs.js';
import { drift } from '../camera.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, HOLD, PROGRAM } from './ep14-play.js';
import { createForms, STRAND, ENZYME, TRACE, GENE, HELIX, HOLD_STRAND, BASE_TONE } from './ep14-forms.js';
import { MATERIALS } from '../../core/cinema/materials.js';
import { fade, currentShot, shotSolid } from './ep12-forms.js';
import { rod, legs, floated, trimmed } from './ep14-stand.js';

const TYPO = 'a typogenetic strand: the letters of a formal game laid out as beads, a diagram read two at a time';
const READER = 'the enzyme drawn as a gear rolling along the strand it reads: a diagram of the reading';
const GRIP = 'clamped on the strand drawn as grains: the fold grips the DNA, not the floor';

const duplets = (s) => s.match(/../g).join(' ');
/** Glass beads that carry their base's colour: one tinted body per base letter (A gold, T ember, C water, G leaf). */
function tintBases(specs) {
  return specs.flatMap((sp) => {
    if (!sp.bases) return [sp];
    const { bases, ...rest } = sp;
    return [...new Set(bases)].sort().map((b) => ({ ...rest, id: `${sp.id}-${b}`, tint: MATERIALS[BASE_TONE[b]].color, points: rest.points.filter((_, i) => bases[i] === b) }));
  });
}

export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const tr = F.translation; const said = quine.split(PROGRAM).quoted;

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, lang: 'zxx', ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const key = currentShot(scene, local).key;
    if (key === 'press:1') {
    }
    if (key === 'helix') {
      L('at', 'A · T', [-2.6, -0.8, 0], { tone: 'gold', alpha: end(5.6, 6.4) });
      L('cg', 'C · G', [2.6, -0.8, 0], { tone: 'light', alpha: end(6.0, 6.8) });
      L('strand', HELIX, [0, 1.55, 0], { tone: 'light', alpha: end(1.6, 2.4) });
    }
    if (key === 'rna') {
      L('dna', 'DNA', [F.GX(0) - 0.75, F.DNA_Y, 0], { tone: 'light', alpha: end(1.4, 2.2) });
      L('mrna', 'mRNA', [F.GX(0) - 0.8, F.RNA_Y, 0], { tone: 'gold', alpha: end(3.0, 3.8) });
      L('d3', GENE.slice(0, 9).match(/.../g).join(' '), [F.codonX(1), F.DNA_Y + 0.4, 0], { tone: 'light', alpha: end(1.8, 2.6) });
      L('r3', genetic.mrnaOf(GENE).slice(0, 9).match(/.../g).join(' '), [F.codonX(1), F.RNA_Y - 0.4, 0], { tone: 'gold', alpha: end(3.4, 4.2) });
    }
    if (key === 'gene') {
      L('stop', 'stop', [F.codonX(tr.codons.length - 1), F.PROT_Y, 0], { tone: 'ember', alpha: end(8.0, 8.8) });
    }
    if (key === 'gene' && scene.id === 'codons') L('anti', 'tRNA anticodons', [-3.0, F.RNA_Y - 0.66, 0], { tone: 'thread', size: 'sm', alpha: end(10.0, 10.8) });
    if (key === 'fold') L('grip', 'folded, it grips the strand', [0, -0.2, 0.4], { tone: 'gold', lang: undefined, alpha: end(5.8, 6.6) });
    if (key.startsWith('typo:')) {
      const low = key === 'typo:fold' ? -1.4 : F.LOW_Y;
      L('d', duplets(STRAND), [0, low + 0.42, 0], { tone: 'dim', alpha: end(5.4, 6.2) });
      L('e', ENZYME.join(' '), [0, low + 0.85, 0], { tone: 'gold', alpha: key === 'typo:fold' ? 0 : end(7.0, 7.8) });
      if (key === 'typo:fold') {
        ENZYME.forEach((c, k) => L(`c${k}`, c, F.foldAt(k).map((v, d) => v + (d === 1 ? 0.3 : 0)), { tone: 'gold', size: 'sm', alpha: end(12.4 + k * 0.15, 13.0 + k * 0.15) }));
        L('bind', `binds to ${fold(ENZYME).letter}`, [2.6, 1.4, 0], { tone: 'ember', alpha: end(16.6, 17.4) });
      }
    }
    if (key.startsWith('run:')) {
      const k = +key.split(':')[1]; const st = TRACE[Math.min(k, TRACE.length - 1)];
      L('cmd', `${st.cmd}${st.copy ? ' · copy mode on' : ''}`, [-2.4, F.GEAR_Y + 0.55, 0], { tone: 'ember', alpha: end(1.4, 2.0) });
      L('off', 'off the end: it lets go', [2.0, F.GEAR_Y + 0.55, 0], { tone: 'dim', lang: undefined, alpha: end(12.0, 12.8) });
    }
    if (key === 'part') {
    }
    const tk = /^trun:([a-z,]+)\|([ACGT]+)\|(\d+)$/.exec(key);
    if (tk) {
      const e = tk[1].split(','); const tr = F.traceOf(e, tk[2]); const st = tr[Math.min(+tk[3], tr.length - 1)];
      L('enz', e.map((c, i) => (i === +tk[3] - 1 ? `[${c}]` : c)).join(' '), [0, F.G_Y + 0.65, 0], { tone: 'gold', alpha: end(1.0, 1.8) });
      L('row', st.row ? 'on the upper strand' : 'on the lower strand', [-2.6, F.G_Y, 0], { tone: 'dim', size: 'sm', alpha: end(1.4, 2.2) });
    }
    const m = /^split:(\d)$/.exec(key);
    if (m) for (let r = 0; r <= +m[1]; r += 1) L(`g${r}`, String(2 ** r), [3.9, F.GEN_Y(r), 0], { tone: 'gold', alpha: 1 - span(local, scene.dur - 0.8, scene.dur) });
    if (key === 'dogmap') {
      const left = ['DNA', 'mRNA', 'protein']; const right = ['TNT string', 'number', 'meta-TNT'];
      F.DOG_Y.forEach((y, k) => { L(`l${k}`, left[k], [F.DOG_X[0], y + 0.38, 0], { tone: 'gold', alpha: end(1.4 + k * 0.4, 2.2 + k * 0.4) }); L(`r${k}`, right[k], [F.DOG_X[1], y + 0.38, 0], { tone: 'light', alpha: end(5.8 + k * 0.4, 6.6 + k * 0.4) }); });
      L('code', 'genetic code ⟷ Gödel code', [0, (F.DOG_Y[0] + F.DOG_Y[1]) / 2, 0], { tone: 'dim', lang: undefined, alpha: end(11.2, 12.0) });
      L('self', 'copying itself ⟷ speaking of itself', [0, (F.DOG_Y[1] + F.DOG_Y[2]) / 2, 0], { tone: 'dim', lang: undefined, alpha: end(12.4, 13.2) });
    }
    if (key === 'mirror') {
      [...F.MS].forEach((b, i) => L(`f${i}`, b, [F.MX(i), 0.85, 0.5], { tone: 'light', alpha: end(1.6, 2.4) }));
      L('partner', `partner: ${[...F.MS].map((b) => ({ A: 'T', T: 'A', C: 'G', G: 'C' })[b]).join('')}`, [0, F.MIRROR[1] + F.MIRROR_S[1] / 2 + 0.4, F.MIRROR[2]], { tone: 'gold', alpha: end(3.0, 3.8) });
    }
    return out;
  }

  function bodiesAt(scene, local) {
    const out = []; const sh = currentShot(scene, local); const key = sh.key; const s = shotSolid(scene, local);
    const B = (spec) => out.push({ solid: s, ...spec });
    const links = (id, pts, material, o = {}) => { for (let k = 0; k + 1 < pts.length; k += 1) { const [a, b] = trimmed(pts[k], pts[k + 1], 0.15); B({ id: `${id}${k}`, kind: 'bar', material, channel: 3, a, b, thick: 0.035, ...o }); } };
    const held = (id) => out.find((b) => b.id === id);
    if (key === 'seed') B({ id: 'roots', kind: 'tubes', material: 'root', channel: 2, paths: [...F.ROOTS, F.SHOOT, ...F.BRANCHES], thick: 0.06 });
    if (key.startsWith('press:')) {
      const solid = solidity(local, 5.0, scene.dur + 0.05); const P = F.PRESS;
      const y = P.platen - 1.2 * span(local, 9.4, 10.2) * (1 - span(local, 10.6, 11.4));
      const R = (id, a, b, thick) => B({ id, kind: 'bar', material: 'brass', channel: 2, solid, a, b, thick });
      // the parts meet at their surfaces (the beam rests on the posts, the bed spans between them, the screw ends on the platen)
      R('postL', [P.left, -1.8, 0], [P.left, P.top - 0.11, 0], 0.09); R('postR', [P.right, -1.8, 0], [P.right, P.top - 0.11, 0], 0.09);
      R('beam', [P.left - 0.1, P.top, 0], [P.right + 0.1, P.top, 0], 0.11); R('screw', [P.mid, P.top - 0.11, 0], [P.mid, y + 0.13, 0], 0.05);
      R('platen', [P.left + 0.2, y, 0], [P.right - 0.2, y, 0], 0.13); R('bed', [P.left + 0.09, P.bed, 0], [P.right - 0.09, P.bed, 0], 0.1);
      if (key === 'press:1') {
        B({ id: 'sheet', kind: 'slab', material: 'chalk', channel: 3, pos: [F.SHEET[0], F.SHEET[1], F.SHEET[2] - 0.05], size: [F.SHEET_S[0], F.SHEET_S[1], 0.04] });
        // what the press printed, in ink-dark rust on the sheet: the instruction quoted, then bare: the program itself
        const half = (t) => { const w = t.split(' '); const k = Math.ceil(w.length / 2); return [w.slice(0, k).join(' '), w.slice(k).join(' ')]; };
        [half(`“${said}”`), half(said)].forEach((pair, q) => pair.forEach((text, r) => B({ id: `print${q}${r}`, kind: 'text', text, pos: [F.SHEET[0], F.SHEET[1] + (q ? -0.3 : 0.55) - r * 0.3, F.SHEET[2] + 0.12], height: 0.25, font: 'serif', material: 'gold', tint: '#2a1a10', channel: 3, solid: s * span(local, 13.0 + q * 0.6, 13.6 + q * 0.6) })));
      }
    }
    if (key === 'helix') {
      const paths = F.helixPaths(); B({ id: 'threads', kind: 'tubes', material: 'thread', channel: 2, paths, thick: 0.05 });
      // each thread held at one end by a thin rod: the first at the left, the second at the right (both at the front)
      [paths[0][0], paths[1].at(-1)].forEach((p, k) => B(rod(`strand-thread-rod${k}`, [p[0], p[1] - 0.04, p[2]], held('threads'))));
    }
    if (key === 'rna') {
      const x0 = F.GX(0) - 0.3; const x1 = F.GX(GENE.length - 1) + 0.3;
      B({ id: 'ribbon', kind: 'band', material: 'thread', channel: 2, path: [[x0, F.RNA_Y + 0.35, 0], [0, F.RNA_Y + 0.35, 0], [x1, F.RNA_Y + 0.35, 0]], width: 0.06, twist: 0 });
      [x0, x1].forEach((x, k) => B(rod(`rna-ribbon-rod${k}`, [x, F.RNA_Y + 0.35 - 0.004, 0], held('ribbon'))));
    }
    if (key === 'gene' || key === 'fold') {
      const pts = tr.aminos.map((_, k) => (key === 'fold' ? F.clampAt(k, tr.aminos.length) : F.aminoAt(k)));
      const grip = key === 'fold' ? { float: GRIP } : {};
      B({ id: 'aminos', kind: 'spheres', material: 'gold', channel: 3, radius: 0.16, points: pts, ...grip });
      links('link', pts, 'gold', grip);
      // the laid-out chain on two thin rods, under its first and last links (between the amino acids' names)
      if (key === 'gene') [0, pts.length - 2].forEach((k, j) => B(rod(`gene-chain-rod${j}`, [(pts[k][0] + pts[k + 1][0]) / 2, pts[k][1] - 0.035, 0], held('aminos'))));
      if (key === 'gene') {
        tr.codons.forEach((c, k) => B({ id: `codon${k}`, kind: 'text', text: c, pos: [F.codonX(k), F.RNA_Y, 0.1], height: 0.24, font: 'mono', material: c === tr.stop ? 'rust' : 'chalk', channel: 2 }));
        if (scene.id === 'codons') tr.codons.forEach((c, k) => { if (c !== tr.stop) B({ id: `anti${k}`, kind: 'text', text: anticodon(c), pos: [F.codonX(k), F.RNA_Y - 0.36, 0.1], height: 0.2, font: 'mono', material: 'thread', channel: 2 }); });
        tr.aminos.forEach((a, k) => B({ id: `amino${k}`, kind: 'text', text: a, pos: [F.codonX(k), F.PROT_Y - 0.42, 0.1], height: 0.22, font: 'mono', material: 'gold', channel: 3 }));
      }
    }
    if (key.startsWith('typo:')) {
      const low = key === 'typo:fold' ? -1.4 : F.LOW_Y;
      B({ id: 'beads', kind: 'spheres', material: 'glass', channel: 3, radius: 0.14, points: [...STRAND].map((_, i) => [F.TX(i), low, 0]), bases: [...STRAND], float: TYPO });
      B({ id: 'strandText', kind: 'text', text: STRAND, pos: [0, low - 0.42, 0.1], height: 0.3, font: 'mono', material: 'chalk', channel: 3 });
      if (key === 'typo:fold') { const pts = ENZYME.map((_, k) => F.foldAt(k)); B({ id: 'enzyme', kind: 'spheres', material: 'gold', channel: 3, radius: 0.16, points: pts, float: TYPO }); links('elink', pts, 'gold', { float: TYPO }); }
    }
    if (key.startsWith('run:')) {
      const solid = solidity(local, 3.6, scene.dur + 0.05); const k = +key.split(':')[1];
      const from = F.gearAt(Math.max(0, k - 1)); const to = F.gearAt(k); const u = span(local, sh.at, sh.at + sh.dur); const x = from[0] + (to[0] - from[0]) * u;
      out.push({ id: 'gear', kind: 'gear', material: 'brass', channel: 2, solid, pos: [x, F.GEAR_Y, 0], radius: F.GEAR_R, teeth: 12, thick: 0.14, angle: -x / F.GEAR_R, float: READER });
      const st = TRACE[Math.min(k, TRACE.length - 1)]; const pts = [...STRAND].map((_, i) => [F.TX(i), F.LOW_Y, 0]);
      st.rows[1].forEach((b, i) => { if (b) pts.push([F.TX(i), F.UP_Y, 0]); });
      out.push({ id: 'beads', kind: 'spheres', material: 'glass', channel: 3, solid, radius: 0.14, points: pts, bases: [...STRAND, ...st.rows[1].filter(Boolean)], float: TYPO });
      out.push({ id: 'strandText', kind: 'text', text: STRAND, pos: [0, F.LOW_Y - 0.42, 0.1], height: 0.3, font: 'mono', material: 'chalk', channel: 3, solid });
      out.push({ id: 'upText', kind: 'text', text: st.rows[1].map((b) => b ?? '·').join(''), pos: [0, F.UP_Y + 0.42, 0.1], height: 0.3, font: 'mono', material: 'gold', channel: 3, solid });
    }
    if (key === 'part') {
      B({ id: 'beads', kind: 'spheres', material: 'glass', channel: 3, radius: 0.14, points: [...[...STRAND].map((_, i) => [F.TX(i), F.LOW_Y, 0]), ...[...STRAND].map((_, i) => [F.TX(i), F.PART_UP_Y, 0])], bases: [...STRAND, ...STRAND], float: TYPO });
      B({ id: 'lowText', kind: 'text', text: STRAND, pos: [0, F.LOW_Y - 0.42, 0.1], height: 0.3, font: 'mono', material: 'chalk', channel: 3 });
      B({ id: 'upText', kind: 'text', text: [...TRACE.at(-1).rows[1]].reverse().join(''), pos: [0, F.PART_UP_Y + 0.42, 0.1], height: 0.3, font: 'mono', material: 'gold', channel: 3 });
    }
    const tk = /^trun:([a-z,]+)\|([ACGT]+)\|(\d+)$/.exec(key);
    if (tk) {
      const e = tk[1].split(','); const tr = F.traceOf(e, tk[2]); const k = +tk[3]; const st = tr[Math.min(k, tr.length - 1)]; const pv = tr[Math.max(0, Math.min(k - 1, tr.length - 1))];
      const solid = solidity(local, 3.0, scene.dur + 0.05); const cols = st.rows[0].length; const u = span(local, sh.at, sh.at + sh.dur);
      const x = F.CX(pv.at, pv.rows[0].length) + (F.CX(st.at, cols) - F.CX(pv.at, pv.rows[0].length)) * u;
      out.push({ id: 'tgear', kind: 'gear', material: 'brass', channel: 2, solid, pos: [x, F.G_Y, 0], radius: F.GEAR_R, teeth: 12, thick: 0.14, angle: -x / F.GEAR_R, float: READER });
      out.push({ id: 'backbone', kind: 'tubes', material: 'thread', channel: 2, solid, paths: [[[F.CX(0, cols) - 0.4, F.W_Y - 0.3, -0.1], [F.CX(cols - 1, cols) + 0.4, F.W_Y - 0.3, -0.1]]], thick: 0.03, straight: true, float: TYPO });
      const pts = []; st.rows[0].forEach((b, i) => { if (b) pts.push([F.CX(i, cols), F.W_Y, 0]); }); st.rows[1].forEach((b, i) => { if (b) pts.push([F.CX(i, cols), F.P_Y, 0]); });
      out.push({ id: 'tbeads', kind: 'spheres', material: 'glass', channel: 3, solid, radius: 0.21, points: pts, bases: [...st.rows[0].filter(Boolean), ...st.rows[1].filter(Boolean)], float: TYPO });
      out.push({ id: 'lowerText', kind: 'text', text: st.rows[0].map((b) => b ?? '·').join(''), pos: [0, F.W_Y - 0.65, 0.1], height: 0.34, font: 'mono', material: 'chalk', channel: 3, solid });
      if (st.rows[1].some(Boolean)) out.push({ id: 'upperText', kind: 'text', text: st.rows[1].map((b) => b ?? '·').join(''), pos: [0, F.P_Y + 0.5, 0.1], height: 0.34, font: 'mono', material: 'gold', channel: 3, solid });
    }
    const m = /^split:(\d)$/.exec(key);
    if (m) {
      const settled = local >= sh.at + sh.dur; const solid = solidity(local, 3.0, scene.dur + 0.05);
      for (let r = 0; r <= +m[1]; r += 1) if (r < +m[1] || settled) for (let q = 0; q < 2 ** r; q += 1) {
        const x = F.rodX(r, q); const w = F.rodLen(r);
        out.push({ id: `rod${r}-${q}`, kind: 'band', material: 'glass', channel: 3, solid, path: [[x - w / 2, F.GEN_Y(r), 0], [x + w / 2, F.GEN_Y(r), 0]], width: 0.12, twist: 0, float: 'a family tree of copies, one row per generation: a chart, not glass on a shelf' });
      }
    }
    if (key === 'dogmap') {
      const paths = [];
      for (const x of F.DOG_X) paths.push(F.DOG_Y.map((y) => [x, y, 0]));
      for (const y of F.DOG_Y) paths.push([[F.DOG_X[0] + 0.25, y, 0], [F.DOG_X[1] - 0.25, y, 0]]);
      B({ id: 'ladders', kind: 'tubes', material: 'thread', channel: 2, paths, thick: 0.035, straight: true, float: 'two dogmas drawn as ladders side by side: a diagram of levels, not a thing in the room' });
    }
    if (key === 'mirror') {
      B({ id: 'mirror', kind: 'slab', material: 'glass', channel: 3, pos: F.MIRROR, size: F.MIRROR_S });
      // the mirror on two thin legs under its lower edge; each bead before it on a thin rod of its own
      out.push(...legs('mirror-glass-leg', held('mirror'), [F.MIRROR[0] - F.MIRROR_S[0] * 0.38, F.MIRROR[0] + F.MIRROR_S[0] * 0.38], F.MIRROR[1] - F.MIRROR_S[1] / 2 + 0.004, F.MIRROR[2]));
      B({ id: 'beads', kind: 'spheres', material: 'glass', channel: 3, radius: 0.25, points: [...F.MS].map((_, i) => [F.MX(i), 0.3, 0.5]), bases: [...F.MS] });
      [...F.MS].forEach((_, i) => B(rod(`mirror-bead-rod${i}`, [F.MX(i), 0.3 - 0.25 + 0.004, 0.5], held('beads'))));
      out.push({ id: 'image', kind: 'spheres', material: 'glass', channel: 3, solid: s * 0.6, radius: 0.25, points: [...F.MS].map((_, i) => [F.MX(i), 0.3, 2 * F.MIRROR[2] - 0.5]), bases: [...F.MS].map((b) => ({ A: 'T', T: 'A', C: 'G', G: 'C' })[b]), float: 'the image in the mirror, not a thing behind it' });
    }
    return tintBases(out);
  }

  // ---- the hold: ACGT, and what the learner's enzyme writes above it ------------------------------------------------
  const HOLD_CAMERA = { pos: [0, 0.8, 9.2], look: [-0.3, 0.5, 0], fov: 42, span: 7, phone: { look: [-0.6, -0.4, 0], span: 6.6 } };
  function holdFrame(state, prev, mix, time) {
    const e = state ? state.split(',') : []; const r = F.holdRun(e); const up = r.trace.at(-1)?.rows[1] ?? [];
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, lang: 'zxx', ...o });
    L('s', HOLD_STRAND, [0, -1.15, 0], { tone: 'light' });
    L('u', [0, 1, 2, 3].map((i) => up[i] ?? '·').join(''), [0, 1.25, 0], { tone: 'gold' });
    if (e.length) L('bind', `binds to ${fold(e).letter}`, [-2.6, 1.3, 0], { tone: 'ember' });
    const pts = [...HOLD_STRAND].map((_, i) => [F.HX4(i), -0.6, 0]); up.slice(0, 4).forEach((b, i) => { if (b) pts.push([F.HX4(i), 0.7, 0]); });
    return {
      from: F.get(`hold:${prev ?? ''}`), to: F.get(`hold:${state ?? ''}`), fromKey: `hold:${prev ?? ''}`, toKey: `hold:${state ?? ''}`,
      mix, lift: 0.4, stagger: 0.2, jitter: 1, time, size: 6, glow: 1, camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } }, labels: out,
      bodies: [{ id: 'hbeads', kind: 'spheres', material: 'glass', channel: 3, solid: 1, radius: 0.25, points: pts, float: TYPO }],
    };
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
  return play === PLAY ? { ...film, hold: { ...HOLD }, holdFrame, translateStrand: translate } : film;
}
