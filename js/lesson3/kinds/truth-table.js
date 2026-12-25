/**
 * Set for plates of kind `truth-table` (js/arche/c1-plates/kinds/truth-table.js), on the tablets of episode 7.
 * table: a tray of stone tiles, a column a step: the atoms' rows first, then each part of the formula, smaller first, its
 *   tiles turning over as they arrive (T cut in gold, F in iron); the last column is the formula, and the last step rings
 *   it in a gold band and counts its true rows. While the learner counts, the formula's tiles stay blank.
 * list: each formula on a tablet, then the tiles of its last column, then what it is (tautology, contradiction or
 *   sometimes true).
 * derivation: the axioms on a shelf, then the lines as blocks laid one under another, each with its rule; a thread runs
 *   from the two lines modus ponens uses into the line it gives; the last step checks every line against its table.
 *   While the learner orders the lines, their formulas read "?".
 * Values come from js/core/geb/logic.js.
 */
import { logic as Lg } from '../../core/geb/index.js';
import { craft } from './godel-code.js';

const mode = (p) => (typeof p?.formula === 'string' ? 'table' : Array.isArray(p?.formulas) ? 'list' : p?.derivation && typeof p.derivation === 'object' ? 'derivation' : null);
const KINDS = ['tautology', 'contradiction', 'contingent'];
const WORD = { tautology: 'tautology', contradiction: 'contradiction', contingent: 'sometimes true' };
const tv = (b) => (b ? 'T' : 'F');

export default function make(kit) {
  const C = craft(kit); const { settle, GATHER } = kit;

  // ---- table ----
  const HH = 0.3; const RH = 0.58; const AW = 0.72;
  function tableGeo(plate) {
    const t = Lg.table(plate.formula); const cw = t.columns.map((c) => Math.max(0.95, c.length * 0.6 * HH + 0.4));
    const total = AW * t.atoms.length + cw.reduce((a, b) => a + b, 0); const x0 = -total / 2;
    const ax = (i) => x0 + AW * i + AW / 2; const cx = []; let x = x0 + AW * t.atoms.length; cw.forEach((w) => { cx.push(x + w / 2); x += w; });
    const top = 0.5 + (t.rows.length * RH) / 2; const ry = (r) => top - 0.75 - r * RH;
    return { t, cw, total, x0, ax, cx, top, ry, last: t.columns.length - 1, sep: x0 + AW * t.atoms.length };
  }
  const tableHidden = (hide) => hide?.what === 'true-rows' || hide?.what === 'false-rows';
  function tableParts(plate, step, hide) {
    const g = tableGeo(plate); const { t } = g; const out = []; const hidden = tableHidden(hide);
    out.push({ id: 'tray', kind: 'slab', material: 'stone', pos: [0, g.ry((t.rows.length - 1) / 2) + 0.2, -0.3], size: [g.total + 0.6, t.rows.length * RH + 1.2, 0.12], grains: 90 });
    t.atoms.forEach((a, i) => out.push({ id: `ha${i}`, kind: 'text', text: a, pos: [g.ax(i), g.top - 0.15, 0.02], height: HH * 1.1, font: 'mono', material: 'chalk' }));
    out.push({ id: 'rule', kind: 'bar', material: 'brass', a: [g.x0, g.top - 0.42, 0], b: [g.x0 + g.total, g.top - 0.42, 0], thick: 0.02 });
    out.push({ id: 'sep', kind: 'bar', material: 'brass', a: [g.sep, g.top + 0.05, 0], b: [g.sep, g.ry(t.rows.length - 1) - 0.3, 0], thick: 0.02 });
    t.rows.forEach((r, i) => r.atoms.forEach((b, k) => out.push({ id: `a${k}.${i}`, kind: 'text', text: tv(b), pos: [g.ax(k), g.ry(i), 0.02], height: HH, font: 'mono', material: b ? 'gold' : 'iron' })));
    t.columns.forEach((c, j) => {
      if (j >= step) return;
      const fresh = j === step - 1; const blank = j === g.last && hidden; const ch = fresh ? 3 : 2;
      out.push({ id: `h${j}`, kind: 'text', text: c, pos: [g.cx[j], g.top - 0.15, 0.02], height: HH, font: 'mono', material: j === g.last ? 'gold' : 'chalk', channel: ch, appear: fresh ? 0.2 : 0 });
      t.rows.forEach((r, i) => {
        const turn = (local, t0) => ({ rot: [fresh ? Math.PI * (1 - settle(0, 1, local - t0 - 0.12 * i, 2.6)) : 0, 0, 0] });
        out.push({ id: `c${j}.${i}`, kind: 'slab', material: 'stone', channel: ch, pos: [g.cx[j], g.ry(i), -0.16], size: [g.cw[j] - 0.12, RH - 0.1, 0.1], grains: 22, appear: fresh ? 0.1 : 0, move: fresh ? turn : undefined });
        if (!blank) out.push({ id: `v${j}.${i}`, kind: 'text', text: tv(r.columns[j]), pos: [g.cx[j], g.ry(i), 0.03], height: HH, font: 'mono', material: r.columns[j] ? 'gold' : 'iron', channel: ch, appear: fresh ? 0.9 + 0.12 * i : 0 });
      });
      if (blank) out.push({ id: 'q', kind: 'text', text: '?', pos: [g.cx[j], g.ry((t.rows.length - 1) / 2), 0.1], height: 0.6, font: 'mono', material: 'gold', channel: 3, appear: 0.6 });
    });
    if (step > t.columns.length && !hidden) {
      const x = g.cx[g.last]; const w = g.cw[g.last] / 2 + 0.02; const y0 = g.ry(0) + RH / 2 + 0.02; const y1 = g.ry(t.rows.length - 1) - RH / 2 - 0.02;
      // A gold frame round the formula's column: four rods, laid one after another.
      [[[x - w, y0], [x + w, y0]], [[x + w, y0], [x + w, y1]], [[x + w, y1], [x - w, y1]], [[x - w, y1], [x - w, y0]]].forEach(([a, b], k) => out.push({ id: `frame${k}`, kind: 'bar', material: 'gold', channel: 3, a: [a[0], a[1], 0.06], b: [b[0], b[1], 0.06], thick: 0.035, appear: 0.3 + 0.2 * k }));
    }
    return out;
  }
  function tableLabels(plate, step, local, hide) {
    const g = tableGeo(plate); const { t } = g; const out = []; const a = C.fade(local, GATHER + 1.4, GATHER + 2.2);
    if (step === 0) out.push(C.L('l-rows', `${t.rows.length} rows: every way to make ${t.atoms.join(', ')} true or false`, [0, g.ry(t.rows.length - 1) - 0.75, 0], { alpha: a }));
    if (step >= 1 && step <= t.columns.length && t.columns.length > 1) out.push(C.L('l-part', step - 1 === g.last ? 'the whole formula, from its parts' : 'a smaller part first', [g.cx[step - 1], g.top + 0.45, 0], { alpha: a }));
    if (step > t.columns.length) {
      if (tableHidden(hide)) out.push(C.L('l-q', 'how many rows is it true in? yours to count', [0, g.ry(t.rows.length - 1) - 0.75, 0], { tone: 'gold', alpha: a }));
      else {
        const n = t.rows.filter((r) => r.value).length; const k = Lg.classify(plate.formula);
        out.push(C.L('l-sum', k === 'contingent' ? `true in ${n} of ${t.rows.length} rows` : `${WORD[k]}: true in ${n} of ${t.rows.length} rows`, [g.cx[g.last], g.ry(t.rows.length - 1) - 0.75, 0], { tone: 'gold', alpha: a }));
      }
    }
    return out;
  }
  function tableFocus(plate, step) {
    const g = tableGeo(plate); const bot = g.ry(g.t.rows.length - 1) - 0.5;
    if (step === 0) return C.frameOn(g.x0 - 0.2, bot - 0.4, g.sep + 1.4, g.top + 0.3);
    if (step > g.t.columns.length) return C.frameOn(g.cx[g.last] - g.cw[g.last] / 2 - 2.0, bot - 0.6, g.cx[g.last] + g.cw[g.last] / 2 + 0.6, g.top + 0.3);
    const j = step - 1; return C.frameOn(Math.min(g.sep - 0.4, g.cx[j] - g.cw[j] / 2 - 1.2), bot, g.cx[j] + g.cw[j] / 2 + 0.6, g.top + 0.7);
  }
  const tableCamera = (plate) => { const g = tableGeo(plate); return C.frameOn(g.x0 - 0.3, g.ry(g.t.rows.length - 1) - 1.1, g.x0 + g.total + 0.3, g.top + 0.7); };

  // ---- list ----
  const LY = (i) => 1.8 - i * 1.05; const LH = 0.36;
  function listParts(plate, step, hide) {
    const out = []; const hidden = KINDS.includes(hide?.what);
    plate.formulas.forEach((f, i) => {
      const t = Lg.table(f); const y = LY(i);
      out.push({ id: `tab${i}`, kind: 'slab', material: 'stone', pos: [0.2, y, -0.3], size: [10.0, 0.82, 0.12], appear: 0.06 * i });
      out.push({ id: `f${i}`, kind: 'text', text: Lg.show(f), pos: [-4.6, y, 0.02], height: LH, font: 'mono', align: 'left', material: 'chalk' });
      if (step >= 1) t.rows.forEach((r, k) => {
        out.push({ id: `tile${i}.${k}`, kind: 'slab', material: 'stone', channel: 3, pos: [0.55 + k * 0.58, y, -0.14], size: [0.48, 0.52, 0.08], grains: 18, appear: 0.1 * k, move: (local, t0) => ({ rot: [Math.PI * (1 - settle(0, 1, local - t0 - 0.1 * k - 0.15 * i, 2.6)), 0, 0] }) });
        out.push({ id: `v${i}.${k}`, kind: 'text', text: tv(r.value), pos: [0.55 + k * 0.58, y, 0.03], height: 0.32, font: 'mono', material: r.value ? 'gold' : 'iron', channel: 3, appear: 0.9 + 0.1 * k });
      });
      if (step >= 2 && !hidden) { const k = Lg.classify(f); out.push({ id: `k${i}`, kind: 'text', text: WORD[k], pos: [4.0, y, 0.02], height: 0.34, font: 'serif', material: k === 'tautology' ? 'gold' : k === 'contradiction' ? 'rust' : 'chalk', channel: 3, appear: 0.4 + 0.2 * i }); }
    });
    return out;
  }
  function listLabels(plate, step, local, hide) {
    const out = []; const a = C.fade(local, GATHER + 1.0, GATHER + 1.8);
    if (step >= 1) out.push(C.L('l-last', 'its last column, row by row', [1.4, LY(0) + 0.7, 0], { alpha: a }));
    if (KINDS.includes(hide?.what)) out.push(C.L('l-q', `which is a ${WORD[hide.what]}? yours to pick`, [3.6, LY(plate.formulas.length - 1) - 0.75, 0], { tone: 'gold', alpha: a }));
    return out;
  }
  const listFocus = (plate, step) => C.frameOn(-4.9, LY(plate.formulas.length - 1) - 0.7, step >= 2 ? 5.3 : 3.0, LY(0) + 0.8);

  // ---- derivation ----
  const AY = (i) => 3.3 - i * 0.5; const DY = (i) => 1.15 - i * 1.0; const BW = 7.4;
  function derivParts(plate, step, hide) {
    const d = plate.derivation; const n = d.lines.length; const out = []; const hidden = hide?.what === 'derivation';
    Object.entries(d.axioms ?? {}).forEach(([name, schema], i) => {
      out.push({ id: `an${i}`, kind: 'text', text: name, pos: [-3.3, AY(i), 0.02], height: 0.28, font: 'mono', material: 'gold' });
      out.push({ id: `as${i}`, kind: 'text', text: Lg.show(schema, { tight: true }), pos: [-2.8, AY(i), 0.02], height: 0.28, font: 'mono', align: 'left', material: 'chalk' });
    });
    const shelfY = AY(Object.keys(d.axioms ?? {}).length - 1) - 0.1;
    out.push({ id: 'shelf', kind: 'slab', material: 'stone', pos: [0, (AY(0) + shelfY) / 2, -0.16], size: [BW, AY(0) - shelfY + 0.55, 0.12] });
    d.lines.forEach((l, i) => {
      if (i >= step) return;
      const y = DY(i); const fresh = i === step - 1 && step <= n; const ch = fresh ? 3 : 2; const ap = fresh ? 0.2 : 0;
      out.push({ id: `blk${i}`, kind: 'slab', material: 'stone', channel: ch, pos: [0, y, -0.32], size: [BW, 0.9, 0.3], appear: ap, move: fresh ? (local, t0) => ({ pos: [0, y + settle(1.2, 0, local - t0, 2.4), -0.32] }) : undefined });
      out.push({ id: `num${i}`, kind: 'text', text: String(i + 1), pos: [-3.3, y + 0.05, 0.02], height: 0.34, font: 'mono', material: 'gold', channel: ch, appear: ap + 0.5 });
      out.push({ id: `fm${i}`, kind: 'text', text: hidden ? '?' : Lg.show(l.f, { tight: true }), pos: [-2.8, y + 0.17, 0.02], height: 0.3, font: 'mono', align: 'left', material: hidden ? 'gold' : 'chalk', channel: ch, appear: ap + 0.5 });
      const rule = l.by === 'mp' ? `modus ponens from ${l.from[0]} and ${l.from[1]}` : l.by === 'premise' ? 'premise' : `axiom ${l.by}`;
      out.push({ id: `ru${i}`, kind: 'text', text: rule, pos: [-2.8, y - 0.23, 0.02], height: 0.27, font: 'serif', align: 'left', material: 'iron', channel: ch, appear: ap + 0.7 });
      if (l.by === 'mp' && !hidden) {
        // A bracket from each line modus ponens uses round to the line it gives; a longer reach stands further out.
        const paths = l.from.map((k, m) => { const ys = DY(k - 1) - 0.12 * m; const x = BW / 2 + 0.05; const off = 0.3 + 0.28 * (i - (k - 1)); const yt = y + 0.15 - 0.12 * m; return [[x, ys, 0.05], [x + off * 0.8, ys - 0.06 * Math.sign(ys - yt), 0.12], [x + off, (ys + yt) / 2, 0.15], [x + off * 0.8, yt + 0.06 * Math.sign(ys - yt), 0.12], [x, yt, 0.05]]; });
        out.push({ id: `mp${i}`, kind: 'tubes', material: 'thread', channel: ch, paths, thick: 0.03, appear: ap + 0.4 });
      }
      if (step > n && !hidden && Lg.isTautology(l.f)) out.push({ id: `ok${i}`, kind: 'text', text: '✓', pos: [3.25, y, 0.03], height: 0.4, font: 'mono', material: 'leaf', channel: 3, appear: 0.3 + 0.2 * i });
    });
    return out;
  }
  function derivLabels(plate, step, local, hide) {
    const d = plate.derivation; const n = d.lines.length; const out = []; const a = C.fade(local, GATHER + 0.8, GATHER + 1.6);
    out.push(C.L('l-ax', 'axioms', [0, AY(0) + 0.5, 0], { alpha: a }));
    if (hide?.what === 'derivation') out.push(C.L('l-q', 'which line comes from which? yours to order', [0, DY(Math.min(step, n) - 1) - 0.75, 0], { tone: 'gold', alpha: a }));
    else if (step > n) out.push(C.L('l-all', '✓ each line true in every row of its table', [0, DY(n - 1) - 0.75, 0], { tone: 'gold', alpha: C.fade(local, GATHER + 1.4, GATHER + 2.2) }));
    return out;
  }
  function derivFocus(plate, step, hide) {
    const d = plate.derivation; const n = d.lines.length; const x0 = -BW / 2 - 0.2; const x1 = BW / 2 + 1.0;
    if (step === 0) return C.frameOn(x0, AY(Object.keys(d.axioms ?? {}).length - 1) - 0.4, x1 - 0.6, AY(0) + 0.6);
    if (step > n || hide?.what === 'derivation') return C.frameOn(x0, DY(n - 1) - 1.0, x1, DY(0) + 0.6);
    const l = d.lines[step - 1]; const ys = [step - 1, ...(l.by === 'mp' ? l.from.map((k) => k - 1) : [])].map(DY);
    return C.frameOn(x0, Math.min(...ys) - 0.6, x1, Math.max(Math.max(...ys) + 0.6, DY(step - 1) + 1.4));
  }
  const derivCamera = (plate, step, hide) => { const n = plate.derivation.lines.length; const k = Math.min(Math.max(step, 1), n); return C.frameOn(-BW / 2 - 0.2, DY(k - 1) - (step > n || hide ? 1.0 : 0.6), BW / 2 + 1.0, step <= 2 ? AY(0) + 0.7 : DY(Math.max(0, k - 4)) + 0.6); };

  const pick = (plate, o) => o[mode(plate)];
  const partsOf = (plate, step, hide) => pick(plate, { table: tableParts, list: listParts, derivation: derivParts })(plate, step, hide);
  return {
    form: (plate, step, hide) => C.form(partsOf(plate, step, hide)),
    bodies: (plate, step, local, hide) => C.bodies(partsOf(plate, step, hide), local),
    labels: (plate, step, local, lang, hide) => pick(plate, { table: tableLabels, list: listLabels, derivation: derivLabels })(plate, step, local, hide),
    camera: (plate, step, hide) => pick(plate, { table: tableCamera, list: listFocus, derivation: derivCamera })(plate, step, hide),
    focus: (plate, step, hide) => pick(plate, { table: tableFocus, list: listFocus, derivation: derivFocus })(plate, step, hide),
    cue(plate, step, hide) {
      const m = mode(plate);
      if (m === 'table') {
        const t = Lg.table(plate.formula);
        if (step === 0) return `${t.rows.length} rows of ${t.atoms.join(', ')}`;
        if (step <= t.columns.length) return step - 1 === t.columns.length - 1 && tableHidden(hide) ? `${t.columns[step - 1]}: ?` : `${t.columns[step - 1]}: ${t.rows.map((r) => tv(r.columns[step - 1])).join('')}`;
        return tableHidden(hide) ? `true in ? of ${t.rows.length} rows` : `true in ${t.rows.filter((r) => r.value).length} of ${t.rows.length} rows`;
      }
      if (m === 'list') {
        if (step === 0) return `${plate.formulas.length} formulas`;
        if (step === 1 || KINDS.includes(hide?.what)) return plate.formulas.map((f) => Lg.table(f).rows.map((r) => tv(r.value)).join('')).join(' · ');
        return plate.formulas.map((f) => WORD[Lg.classify(f)]).join(', ');
      }
      const n = plate.derivation.lines.length;
      if (hide?.what === 'derivation') return `${n} lines: their order ?`;
      if (step === 0) return `${Object.keys(plate.derivation.axioms ?? {}).length} axioms`;
      if (step > n) return `${n} lines, each a tautology`;
      return `line ${step}: ${Lg.show(plate.derivation.lines[step - 1].f, { tight: true })}`;
    },
  };
}
