/**
 * Set for plates of kind `tnt` (js/arche/c1-plates/kinds/tnt.js), in the brass and stone of episode 8: every string is
 * cut in crisp letters on a stone tablet, its numerals in brass with a brass rail under each and, once read, the number
 * the rail names in gold.
 * term: the term, then one rewriting a step, innermost first; a thread runs from the part that is rewritten to the
 *   numeral it becomes. While the learner orders the rewritings, only the term is cut and blank tablets wait.
 * formula: the closed formula, its numerals read, then a brass balance weighs its two sides in gold spheres (level: true).
 * universal: the formula, then its instances b = lo..hi with numerals put in, the value of each side, which hold (leaf)
 *   and which fail (rust), and how many hold.
 * list: closed formulas, then each one true (leaf) or false (rust).
 * Numbers come from js/core/geb/tnt.js; a quantifier is checked only over the plate's range. An open act keeps its
 * answer off the set (the value is "?", verdicts and counts are absent).
 */
import { tnt as T } from '../../core/geb/index.js';
import { craft } from './godel-code.js';

const mode = (p) => (typeof p?.term === 'string' ? 'term' : typeof p?.formula === 'string' ? 'formula' : typeof p?.universal === 'string' ? 'universal' : Array.isArray(p?.formulas) ? 'list' : null);
const hasQ = (f) => /[∀∃]/.test(f);
const verdict = (f, range) => T.evaluate(f, {}, hasQ(f) ? range : undefined);
const tidy = (s) => String(s).replace(/\s/g, '');
/** Numerals in a string, with where each starts and ends (character offsets). */
const numerals = (s) => [...s.matchAll(/S*0/g)].map((m) => ({ at: m.index, len: m[0].length, value: m[0].length - 1 }));

export default function make(kit) {
  const C = craft(kit); const { settle, sway, GATHER } = kit;

  /** One string on a stone tablet, left edge at x0: operators in chalk, numerals in brass with rails and values below. */
  function row(out, key, s, x0, y, h, { read = false, hideValues = false, fresh = false, tablet = true, valueMat = 'gold' } = {}) {
    const adv = 0.6 * h; const ch = fresh ? 3 : 2; const appear = fresh ? 0.3 : 0;
    if (tablet) out.push({ id: `${key}.tab`, kind: 'slab', material: 'stone', channel: ch, pos: [x0 + (s.length * adv) / 2, y - (read ? 0.22 : 0), -0.22], size: [s.length * adv + 0.7, h + (read ? 1.05 : 0.6), 0.12], appear });
    const runs = []; let last = 0;
    for (const m of numerals(s)) { if (m.at > last) runs.push({ text: s.slice(last, m.at), at: last, num: false }); runs.push({ text: s.slice(m.at, m.at + m.len), at: m.at, num: true, m }); last = m.at + m.len; }
    if (last < s.length) runs.push({ text: s.slice(last), at: last, num: false });
    runs.forEach((r, j) => {
      out.push({ id: `${key}.r${j}`, kind: 'text', text: r.text, pos: [x0 + r.at * adv - 0.2 * h, y, 0.02], height: h, font: 'mono', align: 'left', material: r.num ? 'brass' : 'chalk', channel: ch, appear: appear + 0.2 });
      if (r.num && read) {
        const a = x0 + r.at * adv + 0.04; const b = x0 + (r.at + r.m.len) * adv - 0.04;
        out.push({ id: `${key}.rail${j}`, kind: 'bar', material: 'brass', channel: ch, a: [a, y - 0.4 * h - 0.06, 0.04], b: [b, y - 0.4 * h - 0.06, 0.04], thick: 0.025, appear: appear + 0.3 });
        out.push({ id: `${key}.v${j}`, kind: 'text', text: hideValues ? '?' : String(r.m.value), pos: [(a + b) / 2, y - 0.4 * h - 0.38, 0.02], height: 0.32, font: 'mono', material: hideValues ? 'chalk' : valueMat, channel: 3, appear: appear + 0.6 });
      }
    });
  }
  const H = 0.42; const ADVH = 0.6 * H;

  // ---- term ----
  const chainOf = (plate) => T.rewrite(plate.term);
  const termGeo = (plate) => { const ch = chainOf(plate); const w = Math.max(...ch.map((s) => s.length)) * ADVH; return { ch, x0: -w / 2 + 0.3, w, y: (k) => 1.7 - k * 1.45 }; };
  function termParts(plate, step, hide) {
    const g = termGeo(plate); const last = g.ch.length - 1; const out = []; const away = hide?.what === 'rewrite';
    g.ch.forEach((s, k) => {
      if (k > 0 && (step < k + 1 || away)) return;
      const fresh = k > 0 && k === step - 1; const y = g.y(k);
      if (k > 0) out.push({ id: `eq${k}`, kind: 'text', text: '=', pos: [g.x0 - 0.6, y, 0], height: H, font: 'mono', material: 'chalk', channel: fresh ? 3 : 2, appear: fresh ? 0.3 : 0 });
      if (hide?.what === 'value' && k === last && k > 0) { out.push({ id: `q${k}`, kind: 'text', text: '?', pos: [g.x0 + 0.3, y, 0], height: H * 1.2, font: 'mono', material: 'gold', channel: 3, appear: 0.3 }); return; }
      row(out, `t${k}`, s, g.x0, y, H, { read: step >= 1, hideValues: hide?.what === 'value' && last === 0, fresh });
      // What this row's rewriting replaces, tied by a thread to what it becomes in the next row.
      if (k < last && step >= k + 2 && !away && !(hide?.what === 'value' && k + 1 === last)) {
        const nx = g.ch[k + 1]; let p = 0; while (p < s.length && s[p] === nx[p]) p += 1; let q = 0; while (q < s.length - p && s[s.length - 1 - q] === nx[nx.length - 1 - q]) q += 1;
        // The same gold mark over the part rewritten and over the numeral it becomes in the next row: this, then that.
        out.push({ id: `to${k}`, kind: 'bar', material: 'gold', channel: 3, a: [g.x0 + p * ADVH, g.y(k + 1) + 0.3, 0.05], b: [g.x0 + (nx.length - q) * ADVH, g.y(k + 1) + 0.3, 0.05], thick: 0.022, appear: 0.7 });
        out.push({ id: `span${k}`, kind: 'bar', material: 'gold', channel: 3, a: [g.x0 + p * ADVH, y + 0.3, 0.05], b: [g.x0 + (s.length - q) * ADVH, y + 0.3, 0.05], thick: 0.022, appear: 0.5 });
      }
    });
    if (away) g.ch.slice(1).forEach((s, k) => out.push({ id: `blank${k}`, kind: 'slab', material: 'stone', pos: [2.6 + 0.4 * k, -0.4 - 1.0 * k, 0.3 - 0.3 * k], size: [3.0, 0.7, 0.1], rot: [0.25, -0.3, 0.1 * (k - 1)], appear: 0.15 * k }));
    return out;
  }
  function termLabels(plate, step, local, hide) {
    const g = termGeo(plate); const a = C.fade(local, GATHER + 0.6, GATHER + 1.4); const out = [];
    if (step >= 1) out.push(C.L('l-read', 'each numeral names a number', [g.x0 + g.w / 2, g.y(0) + 0.75, 0], { alpha: a }));
    if (hide?.what === 'rewrite') out.push(C.L('l-order', 'the rewritings: yours to order', [3.2, 0.5, 0.3], { tone: 'gold', alpha: a }));
    else if (step >= 2) out.push(C.L('l-inner', 'innermost operation first', [g.x0 + g.w + 1.2, g.y(step - 1), 0], { alpha: a }));
    return out;
  }
  function termFocus(plate, step, hide) {
    const g = termGeo(plate);
    if (hide?.what === 'rewrite') return C.frameOn(g.x0 - 0.7, -2.8, Math.max(g.x0 + g.w, 4.4) + 0.4, g.y(0) + 0.7);
    const k = Math.max(0, Math.min(step - 1, g.ch.length - 1));
    return C.frameOn(g.x0 - 1.0, g.y(k) - 1.1, g.x0 + g.w + 0.4, g.y(Math.max(0, k - 1)) + 0.7);
  }
  function termCamera(plate, step, hide) {
    const g = termGeo(plate); const k = hide?.what === 'rewrite' ? 0 : Math.max(0, Math.min(step - 1, g.ch.length - 1));
    if (hide?.what === 'rewrite') return termFocus(plate, step, hide);
    return C.frameOn(g.x0 - 1.0, g.y(k) - 1.2, g.x0 + g.w + 0.5, g.y(0) + 0.8);
  }

  // ---- formula: a balance weighs the two sides ----
  const sidesOf = (f) => { const n = T.parse(f); const eq = n.f === 'eq' ? n : n.f === 'not' && n.a?.f === 'eq' ? n.a : null; return eq ? { l: T.value(eq.a), r: T.value(eq.b), not: n.f === 'not' } : null; };
  const PIV = [0, -0.55, 0]; const ARM = 2.3; const DROP = 1.0;
  function formulaParts(plate, step) {
    const s = tidy(T.show(T.parse(plate.formula))); const out = []; const w = s.length * ADVH;
    row(out, 'f', s, -w / 2, 2.0, H, { read: step >= 1 });
    const sd = sidesOf(plate.formula);
    if (step >= 2 && sd) {
      const tilt = Math.max(-0.3, Math.min(0.3, (sd.r - sd.l) * 0.08));
      const ang = (local, t0) => sway(tilt * Math.min(1, Math.max(0, (local - t0 - 0.8) / 1.2)), local - t0 - 2.0, 0.08);
      const end = (side, a) => [PIV[0] + side * ARM * Math.cos(a), PIV[1] - side * ARM * Math.sin(a), 0];
      out.push({ id: 'post', kind: 'bar', material: 'brass', channel: 3, a: [0, -2.9, 0], b: [0, PIV[1], 0], thick: 0.07, appear: 0.1 });
      out.push({ id: 'foot', kind: 'disc', material: 'brass', channel: 3, pos: [0, -2.95, 0], radius: 0.6, thick: 0.12, rot: [Math.PI / 2, 0, 0], appear: 0.1 });
      out.push({ id: 'beam', kind: 'bar', material: 'brass', channel: 3, a: end(-1, 0), b: end(1, 0), thick: 0.06, appear: 0.2, move: (local, t0) => ({ a: end(-1, ang(local, t0)), b: end(1, ang(local, t0)) }) });
      [[-1, sd.l], [1, sd.r]].forEach(([side, v]) => {
        const panAt = (a) => { const e = end(side, a); return [e[0], e[1] - DROP, 0]; };
        // The pan's load: v gold spheres in rows of four from the bottom up, one sphere a unit of the side's value.
        const heap = (p) => Array.from({ length: v }, (_, k) => { const r = Math.floor(k / 4); const cnt = Math.min(4, v - r * 4); const i = k % 4; return [p[0] + (i - (cnt - 1) / 2) * 0.24, p[1] + 0.02 + r * 0.21, 0.05 * (r % 2)]; });
        out.push({ id: `cord${side}`, kind: 'bar', material: 'brass', channel: 3, a: end(side, 0), b: panAt(0), thick: 0.015, appear: 0.2, move: (local, t0) => ({ a: end(side, ang(local, t0)), b: panAt(ang(local, t0)) }) });
        out.push({ id: `pan${side}`, kind: 'bowl', material: 'brass', channel: 3, pos: panAt(0), radius: 0.75, depth: 0.25, appear: 0.2, move: (local, t0) => ({ pos: panAt(ang(local, t0)) }) });
        if (v > 0) out.push({ id: `load${side}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.11, points: heap(panAt(0)), appear: 0.5, move: (local, t0) => ({ points: heap(panAt(ang(local, t0))).map((p, k) => [p[0], p[1] + settle(2.0, 0, local - t0 - 0.06 * k, 3), p[2]]) }) });
      });
    }
    return out;
  }
  function formulaLabels(plate, step, local) {
    const sd = sidesOf(plate.formula); const out = []; const a = C.fade(local, GATHER + 2.4, GATHER + 3.2);
    if (step >= 2 && sd) {
      const ok = verdict(plate.formula, plate.range);
      out.push(C.L('l-l', String(sd.l), [-ARM, PIV[1] - DROP - 0.75, 0], { tone: 'gold', size: 'md', lang: 'zxx', alpha: a }));
      out.push(C.L('l-r', String(sd.r), [ARM, PIV[1] - DROP - 0.75, 0], { tone: 'gold', size: 'md', lang: 'zxx', alpha: a }));
      out.push(C.L('l-v', `${sd.not ? 'not ' : ''}${sd.l} ${sd.l === sd.r ? '=' : '≠'} ${sd.r}: ${ok ? 'true' : 'false'}`, [0, PIV[1] + 0.75, 0], { tone: ok ? 'gold' : 'ember', size: 'md', alpha: a }));
    }
    return out;
  }
  const formulaFocus = (plate, step) => (step >= 2 ? C.frameOn(-3.4, -3.1, 3.4, 1.2) : C.frameOn(-3.0, 0.9, 3.0, 2.7));
  const formulaCamera = (plate, step) => (step >= 2 ? C.frameOn(-3.4, -3.1, 3.4, 2.6) : C.frameOn(-3.2, 0.6, 3.2, 2.8));

  // ---- universal: the instances, their sides, which hold ----
  const IH = 0.3; const RY = (i) => 0.95 - i * 0.66;
  function universalParts(plate, step, hide) {
    const node = T.parse(plate.universal); const rows = T.instances(plate.universal, plate.range); const out = []; const hidden = hide?.what === 'holds';
    const s = tidy(T.show(node)); const w = s.length * ADVH;
    row(out, 'u', s, -w / 2, 2.25, H, {});
    if (step >= 1) rows.forEach((r, i) => {
      const y = RY(i);
      out.push({ id: `strip${i}`, kind: 'slab', material: 'stone', channel: 3, pos: [0.2, y, -0.2], size: [10.2, 0.56, 0.1], appear: 0.08 * i });
      out.push({ id: `n${i}`, kind: 'text', text: `${node.v}=${r.n}`, pos: [-4.4, y, 0.02], height: IH, font: 'mono', material: 'gold', channel: 3, appear: 0.3 + 0.08 * i });
      out.push({ id: `i${i}`, kind: 'text', text: r.instance, pos: [-3.55, y, 0.02], height: IH, font: 'mono', align: 'left', material: 'chalk', channel: 3, appear: 0.3 + 0.08 * i });
      if (step >= 2 && !hidden && Number.isInteger(r.left)) out.push({ id: `s${i}`, kind: 'text', text: `${r.left}${r.left === r.right ? '=' : '≠'}${r.right}`, pos: [3.5, y, 0.02], height: IH, font: 'mono', material: 'iron', channel: step === 2 ? 3 : 2, appear: step === 2 ? 0.4 + 0.1 * i : 0 });
      if (step >= 3 && !hidden) {
        out.push({ id: `k${i}`, kind: 'text', text: r.holds ? '✓' : '✗', pos: [4.75, y, 0.02], height: 0.36, font: 'mono', material: r.holds ? 'leaf' : 'rust', channel: 3, appear: 0.4 + 0.15 * i });
      }
    });
    return out;
  }
  function universalLabels(plate, step, local, hide) {
    const rows = T.instances(plate.universal, plate.range); const out = []; const a = C.fade(local, GATHER + 0.8, GATHER + 1.6);
    if (step >= 1) out.push(C.L('l-inst', `put each number from ${plate.range[0]} to ${plate.range[1]} in for ${T.parse(plate.universal).v}`, [-0.4, RY(0) + 0.55, 0], { alpha: a }));
    if (step >= 3 && hide?.what !== 'holds') out.push(C.L('l-count', `holds for ${rows.filter((r) => r.holds).length} of ${rows.length}: checked, not proved`, [0, RY(rows.length - 1) - 0.65, 0], { tone: 'gold', alpha: C.fade(local, GATHER + 1.6, GATHER + 2.4) }));
    if (hide?.what === 'holds' && step >= 1) out.push(C.L('l-q', 'which hold? yours to count', [3.9, RY(0) + 0.55, 0], { tone: 'gold', alpha: a }));
    return out;
  }
  const universalFocus = (plate, step) => { const n = T.instances(plate.universal, plate.range).length; return step === 0 ? C.frameOn(-3.6, 1.6, 3.6, 2.9) : step === 1 ? C.frameOn(-4.9, RY(n - 1) - 0.4, 2.6, RY(0) + 0.5) : C.frameOn(-1.4, RY(n - 1) - 0.9, 5.3, RY(0) + 0.6); };
  const universalCamera = (plate, step) => { const n = T.instances(plate.universal, plate.range).length; return step === 0 ? C.frameOn(-3.8, 1.4, 3.8, 3.0) : C.frameOn(-4.9, RY(n - 1) - 0.9, 5.3, 2.9); };

  // ---- list ----
  const LY = (i) => 1.6 - i * 1.0;
  function listParts(plate, step, hide) {
    const out = []; const hidden = hide?.what === 'false' || hide?.what === 'true';
    plate.formulas.forEach((f, i) => {
      const s = tidy(T.show(T.parse(f)));
      row(out, `f${i}`, s, -4.4, LY(i), 0.38, { tablet: false });
      out.push({ id: `tab${i}`, kind: 'slab', material: 'stone', pos: [0.4, LY(i), -0.22], size: [10.6, 0.78, 0.12], appear: 0.06 * i });
      if (step >= 1) {
        const ok = verdict(f, plate.range);
        out.push({ id: `v${i}`, kind: 'text', text: hidden ? '?' : ok ? 'true' : 'false', pos: [4.6, LY(i), 0.02], height: 0.36, font: 'serif', material: hidden ? 'chalk' : ok ? 'leaf' : 'rust', channel: 3, appear: 0.4 + 0.2 * i });
      }
    });
    return out;
  }
  function listLabels(plate, step, local, hide) {
    const out = []; const a = C.fade(local, GATHER + 0.8, GATHER + 1.6);
    if (plate.range && plate.formulas.some(hasQ)) out.push(C.L('l-range', `∀ and ∃ checked for ${plate.range[0]} to ${plate.range[1]} only`, [0, LY(plate.formulas.length - 1) - 0.8, 0], { alpha: a }));
    if (step >= 1 && (hide?.what === 'false' || hide?.what === 'true')) out.push(C.L('l-q', `which one is ${hide.what}? yours to pick`, [3.6, LY(0) + 0.7, 0], { tone: 'gold', alpha: a }));
    return out;
  }
  const listFocus = (plate) => C.frameOn(-4.8, LY(plate.formulas.length - 1) - 1.0, 5.8, LY(0) + 0.8);

  const pick = (plate, o) => o[mode(plate)] ?? o.list;
  const partsOf = (plate, step, hide) => pick(plate, { term: termParts, formula: formulaParts, universal: universalParts, list: listParts })(plate, step, hide);
  return {
    form: (plate, step, hide) => C.form(partsOf(plate, step, hide)),
    bodies: (plate, step, local, hide) => C.bodies(partsOf(plate, step, hide), local),
    labels: (plate, step, local, lang, hide) => pick(plate, { term: termLabels, formula: formulaLabels, universal: universalLabels, list: listLabels })(plate, step, local, hide),
    camera: (plate, step, hide) => pick(plate, { term: termCamera, formula: formulaCamera, universal: universalCamera, list: listFocus })(plate, step, hide),
    focus: (plate, step, hide) => pick(plate, { term: termFocus, formula: formulaFocus, universal: universalFocus, list: listFocus })(plate, step, hide),
    cue(plate, step, hide) {
      const m = mode(plate);
      if (m === 'term') {
        const ch = chainOf(plate); const last = ch.length - 1;
        if (hide?.what === 'rewrite') return `${ch[0]}: ${last} rewritings to order`;
        if (hide?.what === 'value') return `${tidy(plate.term)} names ?`;
        if (step === 0) return ch[0];
        if (step === 1) return `numerals ${numerals(ch[0]).map((x) => x.value).join(' ')}`;
        return `= ${ch[Math.min(step - 1, last)]}${step - 1 >= last ? ` = ${T.value(plate.term)}` : ''}`;
      }
      if (m === 'formula') { const sd = sidesOf(plate.formula); return step === 0 ? tidy(plate.formula) : step === 1 ? `numerals ${numerals(tidy(plate.formula)).map((x) => x.value).join(' ')}` : sd ? `${sd.l} ${sd.l === sd.r ? '=' : '≠'} ${sd.r}: ${verdict(plate.formula, plate.range) ? 'true' : 'false'}` : String(verdict(plate.formula, plate.range)); }
      if (m === 'universal') {
        const rows = T.instances(plate.universal, plate.range);
        if (step === 0) return tidy(plate.universal);
        if (hide?.what === 'holds') return `${rows.length} instances: hold? ?`;
        return step === 1 ? `${rows.length} instances` : step === 2 ? rows.map((r) => `${r.left}${r.left === r.right ? '=' : '≠'}${r.right}`).join(' ') : `holds for ${rows.filter((r) => r.holds).length} of ${rows.length}`;
      }
      if (hide?.what === 'false' || hide?.what === 'true') return `${plate.formulas.length} formulas: which is ${hide.what}? ?`;
      return step === 0 ? `${plate.formulas.length} closed formulas` : plate.formulas.map((f) => (verdict(f, plate.range) ? 'T' : 'F')).join(' ');
    },
  };
}
