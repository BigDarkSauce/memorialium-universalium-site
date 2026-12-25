/**
 * Set for plates of kind `quine` (js/arche/c1-plates/kinds/quine.js), after the quining stamp of episode 13.
 * build: Quine's construction as stone slips laid one under another, each cut in crisp letters: what is said (chalk); it
 *   turned onto its own quotation (the added words in gold); its quotation (ice, in quotes); the quotation followed by the
 *   phrase (the quotation in ice, the phrase in gold, so the eye sees the sentence is its own quotation plus itself); then
 *   a gold band loops from the sentence's end back to its start, a bead running round it. While the learner orders the
 *   stages, only what is said is cut; three blank slips wait loose beside it.
 * truth: each sentence a stone card, a thread from it to the card it speaks of (the liar's thread comes back to itself);
 *   then every assignment, one row a step: what is assumed, what the sentences then say, and whether the row holds (leaf)
 *   or breaks (rust, an ember ring). An open act keeps what the sentences say and the verdicts off the set.
 * Strings come from js/core/geb/quine.js.
 */
import { quine } from '../../core/geb/index.js';
import { craft } from './godel-code.js';

const H = 0.3; const ADV = 0.6 * H; const WIDE = 30; const SLIP_W = WIDE * ADV + 0.9; const LINE = 0.46;
const modeOf = (p) => (p.said !== undefined ? 'build' : Array.isArray(p.sentences) ? 'truth' : null);
const HEADS = ['what is said', 'turned onto its own quotation', 'its quotation', 'the quotation, then the phrase'];

/** Words of coloured runs wrapped into lines of at most `wide` characters: [[{ text, mat }...]...]. */
function wrapRuns(runs, wide) {
  const words = runs.flatMap((r) => r.text.split(' ').filter(Boolean).map((w) => ({ w, mat: r.mat })));
  const lines = []; let cur = []; let len = 0;
  for (const x of words) {
    if (len && len + 1 + x.w.length > wide) { lines.push(cur); cur = []; len = 0; }
    cur.push(x); len += (len ? 1 : 0) + x.w.length;
  }
  if (cur.length) lines.push(cur);
  return lines.map((ws) => ws.reduce((out, x, i) => { const t = (i ? ' ' : '') + x.w; const last = out.at(-1); if (last && last.mat === x.mat) last.text += t; else out.push({ text: t, mat: x.mat }); return out; }, []));
}

export default function make(kit) {
  const C = craft(kit); const { span, sway, GATHER } = kit;

  // ---- build ----
  const runsOf = (st, said) => {
    const tail = st[1].slice(said.length);
    return [[{ text: st[0], mat: 'chalk' }], [{ text: said, mat: 'chalk' }, { text: tail, mat: 'gold' }], [{ text: st[2], mat: 'ice' }], [{ text: st[2], mat: 'ice' }, { text: st[1], mat: 'gold' }]];
  };
  function slips(plate) {
    const st = quine.construction(plate.said.en, 'en'); const runs = runsOf(st, plate.said.en); let y = 2.6;
    return runs.map((r, i) => { const lines = wrapRuns(r, WIDE); const h = lines.length * LINE + 0.4; const top = y - 0.42; y = top - h - 0.18; return { lines, h, top, cy: top - h / 2, i }; });
  }
  const shownOf = (step, hide) => (hide?.what === 'build' ? 0 : Math.min(step, 3));
  function buildParts(plate, step, hide) {
    const S = slips(plate); const shown = shownOf(step, hide); const out = []; const x0 = -SLIP_W / 2 + 0.45;
    S.slice(0, shown + 1).forEach((s) => {
      const fresh = s.i === shown;
      out.push({ id: `slip${s.i}`, kind: 'slab', material: 'stone', channel: fresh ? 3 : 2, pos: [0, s.cy, -0.2], size: [SLIP_W, s.h, 0.12], appear: fresh ? 0.2 : 0,
        move: (local, t0) => ({ pos: [0, s.cy + (fresh ? kit.settle(-0.5, 0, local - t0, 2.4) : 0), -0.2], rot: [fresh ? sway(0, local - t0, 0.06) : 0, 0, 0] }) });
      s.lines.forEach((line, k) => {
        let col = 0;
        line.forEach((run, j) => {
          const text = run.text.replace(/^ /, ''); const lead = run.text.length - text.length;
          out.push({ id: `t${s.i}.${k}.${j}`, kind: 'text', text, pos: [x0 + (col + lead) * ADV - 0.2 * H, s.top - 0.2 - LINE / 2 - k * LINE - 0.06, 0.02], height: H, font: 'mono', align: 'left', material: run.mat, channel: fresh ? 3 : 2, appear: fresh ? 0.6 + 0.12 * k : 0 });
          col += run.text.length;
        });
      });
    });
    if (hide?.what === 'build') {
      // Three blank slips lie loose to one side: the stages still to be made, in no order.
      [[3.9, 0.9, 0.5, 0.18], [4.3, -0.4, -0.3, -0.12], [3.7, -1.7, 0.2, 0.08]].forEach(([x, y, z, r], k) => out.push({ id: `blank${k}`, kind: 'slab', material: 'stone', pos: [x, y, z], size: [2.6, 0.9, 0.1], rot: [0.2, -0.35, r], appear: 0.1 * k }));
    }
    if (step >= 4 && shown === 3) {
      const s = S[3]; const r = SLIP_W / 2; const top = s.top; const bot = s.top - s.h;
      // From the sentence's last word, out under the slip and up its left side, back into its first word.
      const path = [[r - 0.35, bot + 0.12, 0.12], [r + 0.3, bot - 0.3, 0.25], [0, bot - 0.62, 0.35], [-r - 0.45, bot - 0.3, 0.3], [-r - 0.7, (top + bot) / 2, 0.3], [-r - 0.4, top - 0.05, 0.22], [-r + 0.15, top - 0.36, 0.12]];
      out.push({ id: 'loop', kind: 'band', material: 'gold', channel: 3, path, width: 0.09, twist: 0, appear: 0.3 });
      const along = (u) => { const m = path.length - 1; const q = Math.min(m - 1e-6, u * m); const i = Math.floor(q); const v = q - i; return path[i].map((x, d) => x + (path[i + 1][d] - x) * v); };
      out.push({ id: 'bead', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, points: [path[0]], appear: 1.0, move: (local, t0) => ({ points: [along(Math.max(0, local - t0) * 0.22 % 1)] }) });
    }
    return out;
  }
  function buildLabels(plate, step, local, lang, hide) {
    const S = slips(plate); const shown = shownOf(step, hide); const out = [];
    S.slice(0, shown + 1).forEach((s) => out.push(C.L(`h${s.i}`, HEADS[s.i], [-SLIP_W / 2 + 1.6, s.top + 0.02, 0], { alpha: C.fade(local, GATHER + 0.3, GATHER + 1.1) })));
    if (hide?.what === 'build') out.push(C.L('h-loose', 'the stages still to make: yours to order', [4.0, 1.75, 0.4], { tone: 'gold', alpha: C.fade(local, GATHER + 0.8, GATHER + 1.6) }));
    if (step >= 4 && shown === 3) out.push(C.L('self', 'it speaks of its quotation followed by itself: this very sentence', [0, S[3].top - S[3].h - 1.1, 0.2], { tone: 'gold', alpha: C.fade(local, GATHER + 1.6, GATHER + 2.4) }));
    return out;
  }
  function buildFocus(plate, step, hide) {
    const S = slips(plate); const s = S[shownOf(step, hide)]; const w = SLIP_W / 2;
    if (hide?.what === 'build') return C.frameOn(-w - 0.3, s.top - s.h - 2.4, 5.9, s.top + 0.5);
    if (step >= 4) return C.frameOn(-w - 0.9, s.top - s.h - 1.3, w + 0.6, s.top + 0.5);
    const prev = S[Math.max(0, s.i - 1)];
    return C.frameOn(-w - 0.3, s.top - s.h - 0.3, w + 0.3, prev.top + 0.4);
  }

  // ---- truth: the cards one above the other, threads from each to the card it speaks of, the rows below ----
  const rowsOf = (plate) => quine.rows(plate.sentences);
  const CARD = [4.4, 0.9, 0.14]; const ROW = 0.7; const RX = -0.9; const VX = 2.95;
  const cardY = (plate, j) => 2.5 - j * 1.25;
  const row0 = (plate) => cardY(plate, plate.sentences.length - 1) - 1.35;
  function threads(plate) {
    const idx = (id) => plate.sentences.findIndex((x) => x.id === id); const r = CARD[0] / 2;
    return plate.sentences.map((s, j) => {
      const to = idx(s.of); const y = cardY(plate, j);
      // The liar's thread leaves its card and comes back into it; between two cards, A's runs down the right, B's up the left.
      if (to === j) return [[r - 0.2, y + CARD[1] / 2, 0.1], [r + 0.5, y + 0.95, 0.2], [0, y + 1.3, 0.3], [-r - 0.5, y + 0.95, 0.2], [-r + 0.2, y + CARD[1] / 2, 0.1]];
      const ty = cardY(plate, to); const side = j < to ? 1 : -1;
      return [[side * r, y, 0.1], [side * (r + 0.55), (y + ty) / 2 + 0.25 * side, 0.25], [side * (r + 0.55), (y + ty) / 2 - 0.25 * side, 0.25], [side * r, ty, 0.1]];
    });
  }
  // An open count asks about every row, so every assumption is laid out (what the sentences then say stays '?').
  const rowsShown = (plate, step, hide) => (hide?.what === 'consistent' ? rowsOf(plate).length : step);
  function truthParts(plate, step, hide) {
    const out = []; const away = hide?.what === 'consistent'; const tv = (b) => (b ? 'T' : 'F');
    plate.sentences.forEach((s, j) => {
      out.push({ id: `card${j}`, kind: 'slab', material: 'stone', pos: [0, cardY(plate, j), -0.22], size: CARD });
      out.push({ id: `say${j}`, kind: 'text', text: `${s.id}: ${s.say.en}`, pos: [0, cardY(plate, j), 0.02], height: 0.36, font: 'serif', material: 'chalk' });
    });
    const paths = threads(plate);
    out.push({ id: 'threads', kind: 'tubes', material: 'thread', paths, thick: 0.03, appear: 0.4 });
    const along = (path, u) => { const m = path.length - 1; const q = Math.min(m - 1e-6, u * m); const i = Math.floor(q); const v = q - i; return path[i].map((x, d) => x + (path[i + 1][d] - x) * v); };
    out.push({ id: 'runners', kind: 'spheres', material: 'gold', radius: 0.09, points: paths.map((p) => p[0]), appear: 0.9, move: (local, t0) => ({ points: paths.map((p) => along(p, (Math.max(0, local - t0) * 0.3) % 1)) }) });
    const upto = rowsShown(plate, step, hide);
    rowsOf(plate).slice(0, upto).forEach((r, k) => {
      const y = row0(plate) - k * ROW; const fresh = k === upto - 1;
      const text = plate.sentences.map((s) => `${s.id}=${tv(r.values[s.id])} says ${s.of}=${away ? '?' : tv(r.claims[s.of])}`).join('  ');
      out.push({ id: `row${k}`, kind: 'text', text, pos: [RX, y, 0], height: 0.32, font: 'mono', material: 'chalk', channel: fresh ? 3 : 2, appear: fresh ? 0.3 : 0 });
      if (!away) {
        out.push({ id: `v${k}`, kind: 'text', text: r.consistent ? 'holds' : 'breaks', pos: [VX, y, 0], height: 0.34, font: 'serif', material: r.consistent ? 'leaf' : 'rust', channel: fresh ? 3 : 2, appear: fresh ? 0.9 : 0 });
        if (!r.consistent) out.push({ id: `crack${k}`, kind: 'ring', material: 'ember', c: [VX, y, 0.05], r: 0.48, grains: 50 });
      }
    });
    return out;
  }
  function truthLabels(plate, step, local, lang, hide) {
    const out = []; const a = C.fade(local, GATHER + 0.6, GATHER + 1.4); const n = plate.sentences.length;
    if (rowsShown(plate, step, hide) === 0) out.push(C.L('t-about', n === 1 ? 'a sentence about itself' : 'each speaks of the other', [0, cardY(plate, 0) + (n === 1 ? 1.6 : 0.85), 0], { tone: 'thread', alpha: a }));
    if (rowsShown(plate, step, hide) >= 1) out.push(C.L('t-head', hide?.what === 'consistent' ? 'assume → then it says ?   which rows hold? yours to count' : 'assume → then it says', [0.4, row0(plate) + 0.55, 0], { tone: hide?.what === 'consistent' ? 'gold' : 'dim', alpha: a }));
    return out;
  }
  function truthFocus(plate, step) {
    const top = cardY(plate, 0) + (plate.sentences.length === 1 ? 1.5 : 0.7);
    if (step === 0) return C.frameOn(-3.2, cardY(plate, plate.sentences.length - 1) - 0.6, 3.2, top);
    const y = row0(plate) - (step - 1) * ROW;
    return C.frameOn(-3.5, y - 0.45, 3.7, Math.max(top - (step > 2 ? 1.3 : 0), y + 1.6));
  }
  const truthCamera = (plate, step) => { const top = cardY(plate, 0) + (plate.sentences.length === 1 ? 1.5 : 0.7); if (!step) return C.frameOn(-3.5, cardY(plate, plate.sentences.length - 1) - 0.6, 3.7, top); const y = row0(plate) - (step - 1) * ROW; return C.frameOn(-3.5, y - 0.45, 3.7, top); };

  const isBuild = (plate) => modeOf(plate) === 'build';
  return {
    form: (plate, step, hide) => C.form(isBuild(plate) ? buildParts(plate, step, hide) : truthParts(plate, step, hide)),
    bodies: (plate, step, local, hide) => C.bodies(isBuild(plate) ? buildParts(plate, step, hide) : truthParts(plate, step, hide), local),
    labels: (plate, step, local, lang, hide) => (isBuild(plate) ? buildLabels : truthLabels)(plate, step, local, lang, hide),
    camera: (plate, step, hide) => (isBuild(plate) ? buildFocus(plate, step, hide) : truthCamera(plate, rowsShown(plate, step, hide))),
    focus: (plate, step, hide) => (isBuild(plate) ? buildFocus(plate, step, hide) : truthFocus(plate, rowsShown(plate, step, hide))),
    cue(plate, step, hide) {
      if (isBuild(plate)) {
        const st = quine.construction(plate.said.en, 'en'); const shown = shownOf(step, hide);
        if (hide?.what === 'build') return `"${st[0]}": 3 stages to order`;
        return step >= 4 ? 'it speaks of itself' : `${HEADS[shown]}: ${st[shown].split(' ').length} words`;
      }
      const rs = rowsOf(plate);
      if (hide?.what === 'consistent') return `${rs.length} rows: how many hold? ?`;
      if (step === 0) return plate.sentences.map((s) => `${s.id} speaks of ${s.of}`).join(', ');
      return `${step} of ${rs.length} rows, ${rs.slice(0, step).filter((r) => r.consistent).length} hold`;
    },
  };
}
