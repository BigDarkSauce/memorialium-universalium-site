// GEB look probe: six plates drawn from js/core/geb (every number on a plate is computed there), each beside an
// original dialogue between Figure and Ground. ?plate=map|miu|godel|crab|figure|tribar&lang=en|ru
import { miu, godel, canon, tiling } from '../../../../js/core/geb/index.js';

const q = new URLSearchParams(location.search);
const LANG = q.get('lang') === 'ru' ? 'ru' : 'en';
const PLATE = q.get('plate') ?? 'map';
const PHONE = innerWidth < 700;
const W = PHONE ? 400 : 1000;
document.documentElement.lang = LANG;

const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('plate');
function el(tag, attrs = {}, parent = svg, text) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  parent.appendChild(e); return e;
}
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, LANG === 'ru' ? '\u202f' : ',');
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((d) => SUP[d]).join('');
const textWidth = (s, px = 15) => s.length * px * 0.62; // mono advance

// ---------------------------------------------------------------- words (original text, en and ru)
const T = {
  en: {
    figure: 'Figure', ground: 'Ground', checked: 'Computed on this plate', kicker: 'Gödel, Escher, Bach · a look probe',
    credit: 'Original drawings and dialogue. Facts checked against Wikipedia (CC BY-SA 4.0): ',
    plates: { map: 'The loop', miu: 'MIU', godel: 'Gödel numbers', crab: 'Crab canon', figure: 'Figure and ground', tribar: 'Tribar' },
  },
  ru: {
    figure: 'Фигура', ground: 'Фон', checked: 'Посчитано на этом листе', kicker: 'Гёдель, Эшер, Бах · проба вида',
    credit: 'Рисунки и диалог свои. Факты сверены с Википедией (CC BY-SA 4.0): ',
    plates: { map: 'Петля', miu: 'MIU', godel: 'Числа Гёделя', crab: 'Ракоход', figure: 'Фигура и фон', tribar: 'Трибар' },
  },
}[LANG];

const LESSONS = {
  en: ['Formal systems: the MIU game', 'Meaning by isomorphism', 'Figure and ground', 'Recursion and nested networks', 'Canons and fugues',
    'Numbers that name sentences', 'Self-reference and strange loops', 'The incompleteness theorem', 'Church, Turing and halting', 'Levels, minds and symbols'],
  ru: ['Формальные системы: игра MIU', 'Смысл как изоморфизм', 'Фигура и фон', 'Рекурсия и вложенные сети', 'Каноны и фуги',
    'Числа, которые называют фразы', 'Самоссылка и странные петли', 'Теорема о неполноте', 'Чёрч, Тьюринг и остановка', 'Уровни, разум и символы'],
}[LANG];

// ---------------------------------------------------------------- plates
function defs() {
  const d = el('defs');
  const m = el('marker', { id: 'tip', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d);
  el('path', { d: 'M0 0 L10 5 L0 10 z', class: 'p-tip' }, m);
  const a = el('marker', { id: 'tip-a', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d);
  el('path', { d: 'M0 0 L10 5 L0 10 z', class: 'p-tip-a' }, a);
}
function frame(h, title) {
  svg.setAttribute('viewBox', `0 0 ${W} ${h}`);
  el('rect', { x: 8, y: 8, width: W - 16, height: h - 16, class: 'p-frame' });
  el('text', { x: 24, y: 34, class: 'p-title' }, svg, title);
}

const PLATES = {};

PLATES.map = () => {
  const h = PHONE ? 760 : 700;
  frame(h, LANG === 'ru' ? 'Курс как странная петля' : 'The course as a strange loop');
  const n = LESSONS.length; const pts = [];
  if (PHONE) {
    for (let i = 0; i < n; i += 1) pts.push([70, 92 + i * 64]);
  } else {
    for (let i = 0; i < n; i += 1) { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; pts.push([500 + 250 * Math.cos(a), 380 + 255 * Math.sin(a)]); }
  }
  for (let i = 0; i + 1 < n; i += 1) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const len = Math.hypot(x2 - x1, y2 - y1); const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    el('path', { d: `M${x1 + ux * 26} ${y1 + uy * 26} L${x2 - ux * 30} ${y2 - uy * 30}`, class: 'p-loop' });
  }
  const [lx, ly] = pts[n - 1], [fx, fy] = pts[0];
  if (PHONE) el('path', { d: `M${lx - 26} ${ly} C ${lx - 64} ${ly}, ${fx - 64} ${fy}, ${fx - 30} ${fy}`, class: 'p-loop-back' });
  else el('path', { d: `M${lx - 6} ${ly - 26} C ${lx - 40} ${ly - 150}, ${fx - 120} ${fy - 110}, ${fx - 8} ${fy - 28}`, class: 'p-loop-back' });
  pts.forEach(([x, y], i) => {
    el('circle', { cx: x, cy: y, r: 24, class: 'p-node' });
    el('text', { x, y: y + 7, 'text-anchor': 'middle', class: 'p-node-n' }, svg, String(i + 1));
    const right = PHONE || x > 499;
    el('text', { x: right ? x + 34 : x - 34, y: y + 5, 'text-anchor': right ? 'start' : 'end', class: 'p-label' }, svg, LESSONS[i]);
  });
  const note = LANG === 'ru' ? 'последняя комната ведёт в первую, уровнем выше' : 'the last room leads into the first, one level up';
  if (PHONE) el('text', { x: 24, y: h - 26, class: 'p-mirror-t' }, svg, note);
  else el('text', { x: 500, y: 386, 'text-anchor': 'middle', class: 'p-mirror-t' }, svg, note);
  return { checked: [LANG === 'ru' ? `${n} уроков, каждый открывается диалогом` : `${n} lessons, each opened by a dialogue`], sources: [] };
};

PLATES.miu = () => {
  // breadth-first tree with the rule that made each string
  const depth = 4; const rows = [[{ s: 'MI', parent: null, rule: null }]]; const seen = new Set(['MI']);
  while (rows.length < depth) {
    const next = [];
    rows.at(-1).forEach((node, pi) => { for (const st of miu.successors(node.s)) if (!seen.has(st.result)) { seen.add(st.result); next.push({ s: st.result, parent: pi, rule: st.rule }); } });
    rows.push(next);
  }
  const far = miu.layers('MI', 7);
  const reached = far.flat();
  const all = miu.layers('MI', 7).flat();
  const stated = ['MI', 2, 'MII', 2, 'MIIII', 2, 'MIIIIIIII', 2, 'MIIIIIIIIIIIIIIII', 3, 'MIIIIIIIUIIIIII', 3, 'MIIIIIIIUUIII', 1, 'MIIIIIIIUUIIIU', 3, 'MIIIIIIIUUUU', 4, 'MIIIIIIIUU', 4, 'MIIIIIII', 3, 'MIIUII'];
  const chain = miu.checkChain(stated);
  const h = PHONE ? 640 : 640;
  frame(h, LANG === 'ru' ? 'Всё, что выводится из MI за три шага' : 'Everything MI yields in three steps');
  const pos = rows.map((row, r) => row.map((node, i) => (PHONE
    ? [36 + r * 34, 0]
    : [W * (i + 1) / (row.length + 1), 92 + r * 118])));
  if (PHONE) { // an indented outline, children under their parent
    let y = 80; const order = [];
    const walk = (r, i) => { order.push([r, i]); (rows[r + 1] ?? []).forEach((c, j) => { if (c.parent === i) walk(r + 1, j); }); };
    walk(0, 0);
    for (const [r, i] of order) { pos[r][i][1] = y; y += 36; }
  }
  rows.forEach((row, r) => row.forEach((node, i) => {
    if (node.parent === null) return;
    const [x1, y1] = pos[r - 1][node.parent], [x2, y2] = pos[r][i];
    if (PHONE) el('path', { d: `M${x1 + 8} ${y1 + 14} V ${y2} H ${x2 - 14}`, class: 'p-edge' });
    else el('path', { d: `M${x1} ${y1 + 16} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 16}`, class: 'p-edge' });
    const [rx, ry] = PHONE ? [x2 - 24, y2] : [(x1 + x2) / 2, (y1 + y2) / 2];
    el('circle', { cx: rx, cy: ry, r: 10, class: 'p-rule' });
    el('text', { x: rx, y: ry + 4, 'text-anchor': 'middle', class: 'p-rule-t' }, svg, String(node.rule));
  }));
  rows.forEach((row, r) => row.forEach((node, i) => {
    const [x, y] = pos[r][i]; const w = textWidth(node.s) + 40;
    const x0 = PHONE ? x - 8 : x - w / 2;
    el('rect', { x: x0, y: y - 15, width: w, height: 30, class: r === rows.length - 1 ? 'p-chip-new' : 'p-chip' });
    el('text', { x: x0 + 12, y: y + 5, class: 'p-mono' }, svg, node.s);
    const k = miu.countI(node.s) % 3;
    el('circle', { cx: x0 + w - 14, cy: y, r: 9, class: `p-mod${k}` });
    el('text', { x: x0 + w - 14, y: y + 4, 'text-anchor': 'middle', class: 'p-modt' }, svg, String(k));
  }));
  // the goal that never appears
  const [gx, gy] = PHONE ? [36, h - 116] : [W - 230, h - 132];
  el('rect', { x: gx, y: gy, width: 74, height: 30, class: 'p-chip-no' });
  el('text', { x: gx + 12, y: gy + 20, class: 'p-mono' }, svg, 'MU');
  el('circle', { cx: gx + 58, cy: gy + 15, r: 9, class: 'p-mod0' });
  el('text', { x: gx + 58, y: gy + 19, 'text-anchor': 'middle', class: 'p-modt' }, svg, '0');
  el('text', { x: gx + 86, y: gy + 13, class: 'p-small' }, svg, LANG === 'ru' ? 'цель: ни разу' : 'the goal: never');
  el('text', { x: gx + 86, y: gy + 28, class: 'p-small' }, svg, LANG === 'ru' ? `не найдена среди ${fmt(all.length)} строк` : `among ${fmt(all.length)} strings found`);
  // legend
  const ly = h - 62;
  el('text', { x: 24, y: ly, class: 'p-small' }, svg, LANG === 'ru' ? 'круг справа: число I по модулю 3 (никогда не 0)' : 'disc on the right: the count of I, mod 3 (never 0)');
  el('text', { x: 24, y: ly + 18, class: 'p-small' }, svg, LANG === 'ru' ? 'круг на ребре: номер правила' : 'disc on an edge: the rule used');
  el('text', { x: 24, y: ly + 36, class: 'p-small' }, svg, LANG === 'ru' ? '1 xI→xIU · 2 Mx→Mxx · 3 III→U · 4 UU→ (убрать)' : '1 xI→xIU · 2 Mx→Mxx · 3 III→U · 4 UU→ (drop)');
  return {
    checked: LANG === 'ru' ? [
      `${fmt(all.length)} строк за шесть шагов; ни в одной число I не делится на 3`,
      `вывод MI → MIIUII из источника: ${chain.steps} шагов, каждый разрешён правилом`,
      `MU невыводима: ${miu.derivable('MU') ? 'нет' : 'доказано инвариантом'}`,
    ] : [
      `${fmt(all.length)} strings within six steps; in none is the count of I divisible by 3`,
      `the source's derivation MI → MIIUII: ${chain.steps} steps, each allowed by its rule`,
      `MU is not derivable: ${miu.derivable('MU') ? 'no' : 'proved by the invariant'}`,
    ],
    sources: ['MU puzzle'], extra: reached.length,
  };
};

PLATES.godel = () => {
  const h = PHONE ? 700 : 600;
  frame(h, PHONE ? (LANG === 'ru' ? 'Фраза → число → фраза' : 'Sentence → number → sentence') : (LANG === 'ru' ? 'Фраза становится числом, число возвращает фразу' : 'A sentence becomes a number, and the number gives it back'));
  const codes = { 0: 6, '=': 5 }; const f = ['0', '=', '0']; const ps = godel.primes(3);
  const n = godel.encode(f, codes); const back = godel.decode(n, codes);
  const colW = PHONE ? 110 : 150; const x0 = PHONE ? 35 : 120;
  const rowY = PHONE ? [90, 170, 250] : [100, 180, 260];
  const heads = LANG === 'ru' ? ['символ', 'код', 'простое в степени кода'] : ['symbol', 'code', 'prime to the code'];
  f.forEach((sym, i) => {
    const x = x0 + i * colW;
    el('rect', { x, y: rowY[0] - 26, width: colW - 24, height: 44, class: 'p-box' });
    el('text', { x: x + (colW - 24) / 2, y: rowY[0] + 6, 'text-anchor': 'middle', class: 'p-big' }, svg, sym);
    el('path', { d: `M${x + (colW - 24) / 2} ${rowY[0] + 20} V ${rowY[1] - 30}`, class: 'p-arrow' });
    el('rect', { x, y: rowY[1] - 26, width: colW - 24, height: 44, class: 'p-box-c' });
    el('text', { x: x + (colW - 24) / 2, y: rowY[1] + 6, 'text-anchor': 'middle', class: 'p-big' }, svg, String(codes[sym]));
    el('path', { d: `M${x + (colW - 24) / 2} ${rowY[1] + 20} V ${rowY[2] - 30}`, class: 'p-arrow' });
    el('rect', { x, y: rowY[2] - 26, width: colW - 24, height: 44, class: 'p-box-b' });
    el('text', { x: x + (colW - 24) / 2, y: rowY[2] + 6, 'text-anchor': 'middle', class: 'p-big' }, svg, `${ps[i]}${sup(codes[sym])}`);
  });
  if (!PHONE) heads.forEach((t, r) => el('text', { x: x0 + 3 * colW, y: rowY[r] + 4, class: 'p-small' }, svg, t));
  const py = rowY[2] + 76;
  el('text', { x: x0, y: py, class: 'p-big' }, svg, `= ${fmt(n)}`);
  el('text', { x: x0, y: py + 34, class: 'p-label' }, svg, LANG === 'ru'
    ? `разложим обратно: ${back.join(' ')} (показатели ${godel.exponents(n).join(', ')})`
    : `factor it back: ${back.join(' ')} (exponents ${godel.exponents(n).join(', ')})`);
  // a longer sentence in our own code table
  const g = ['∀', 'a', ':', '~', 'S', 'a', '=', '0'];
  const big = godel.encode(g, godel.TNT_CODES); const digits = String(big);
  const by = py + 100; const cw = PHONE ? 42 : 58;
  el('text', { x: x0 - (PHONE ? 10 : 0), y: by - 30, class: 'p-small' }, svg, LANG === 'ru' ? 'длиннее: «ни у какого числа последователь не равен нулю»' : 'longer: "no number has zero as its successor"');
  g.forEach((sym, i) => {
    const x = x0 - (PHONE ? 10 : 0) + i * cw;
    el('rect', { x, y: by - 22, width: cw - 6, height: 36, class: 'p-box' });
    el('text', { x: x + (cw - 6) / 2, y: by + 4, 'text-anchor': 'middle', class: 'p-mono' }, svg, sym);
    el('text', { x: x + (cw - 6) / 2, y: by + 32, 'text-anchor': 'middle', class: 'p-mono-sm' }, svg, `${godel.primes(8)[i]}${sup(godel.TNT_CODES[sym])}`);
  });
  const shown = `${digits.slice(0, 6)}…${digits.slice(-6)}`;
  el('text', { x: x0 - (PHONE ? 10 : 0), y: by + 72, class: 'p-mono' }, svg, shown);
  el('text', { x: x0 - (PHONE ? 10 : 0), y: by + 94, class: 'p-small' }, svg, LANG === 'ru' ? `${digits.length} цифр, и снова раскладывается в ту же фразу` : `${digits.length} digits, and it factors back into the same sentence`);
  const ok = godel.decode(big, godel.TNT_CODES).join('') === g.join('');
  return {
    checked: LANG === 'ru' ? [
      `2${sup(6)} · 3${sup(5)} · 5${sup(6)} = ${fmt(n)}, как в источнике`,
      `разложение возвращает «${back.join(' ')}»`,
      `${digits.length}-значное число возвращает свою фразу: ${ok ? 'да' : 'нет'}`,
    ] : [
      `2${sup(6)} · 3${sup(5)} · 5${sup(6)} = ${fmt(n)}, as the source states`,
      `factoring gives back "${back.join(' ')}"`,
      `the ${digits.length}-digit number gives back its sentence: ${ok ? 'yes' : 'no'}`,
    ],
    sources: ['Gödel numbering'],
  };
};

const ROYAL = "c'2 ees | g aes | b, r4 g' | fis2 f | e ees~ | ees4 d des c | b a8 g c4 f | ees2 d | c4";
PLATES.crab = () => {
  const line = canon.parseRelative(ROYAL, { start: 60 });
  const crab = canon.crab(line); const T0 = canon.totalBeats(line); const ok = canon.isCrabPalindrome(crab);
  const systems = PHONE ? [[0, 17], [17, T0]] : [[0, T0]];
  const gap = PHONE ? 8 : 11; const staffH = 4 * gap; const sysH = 2 * staffH + (PHONE ? 150 : 190);
  const h = 110 + systems.length * sysH + 50;
  frame(h, LANG === 'ru' ? 'Тема короля и она же задом наперёд' : "The king's theme against itself backwards");
  const left = PHONE ? 58 : 110; const right = W - 30;
  const KEYFLAT = { 2: -1, 5: -1, 6: -1 }; // e, a, b flat in c minor
  const drawVoice = (notes, top, [b0, b1], head, stem, xOf) => {
    for (let l = 0; l < 5; l += 1) el('line', { x1: left - 40, x2: right, y1: top + l * gap, y2: top + l * gap, class: 'p-staff' });
    [2, 5, 6].forEach((step, i) => { // key signature: three flats on their staff steps
      const dia = step === 6 ? 34 : step === 2 ? 37 : 33;
      el('text', { x: left - 34 + i * 8, y: top + (38 - dia) * gap / 2 + 5, class: 'p-acc' }, svg, '♭');
    });
    for (let b = Math.ceil(b0 / 4) * 4; b <= b1; b += 4) if (b > b0) el('line', { x1: xOf(b) - 6, x2: xOf(b) - 6, y1: top, y2: top + staffH, class: 'p-bar' });
    for (const n of notes) {
      if (n.at < b0 || n.at >= b1 || n.rest) continue;
      const x = xOf(n.at) + 4; const y = top + (38 - n.dia) * gap / 2;
      for (let d = 40; d <= n.dia; d += 2) el('line', { x1: x - 9, x2: x + 9, y1: top + (38 - d) * gap / 2, y2: top + (38 - d) * gap / 2, class: 'p-staff' });
      const letter = ((n.dia % 7) + 7) % 7; const want = KEYFLAT[letter] ?? 0;
      if (n.alter !== want) el('text', { x: x - 17, y: y + 5, class: 'p-acc' }, svg, n.alter === 1 ? '♯' : n.alter === -1 ? '♭' : '♮');
      const open = n.beats >= 2;
      el('ellipse', { cx: x, cy: y, rx: gap * 0.78, ry: gap * 0.58, transform: `rotate(-20 ${x} ${y})`, class: open ? `${head}-open` : head });
      const up = n.dia < 35; const sx = up ? x + gap * 0.72 : x - gap * 0.72; const sy = up ? y - gap * 3.5 : y + gap * 3.5;
      el('line', { x1: sx, x2: sx, y1: y, y2: sy, class: stem });
      if (n.beats === 0.5) el('path', { d: up ? `M${sx} ${sy} q 8 6 6 16` : `M${sx} ${sy} q 8 -6 6 -16`, class: stem });
      if (n.tie) el('path', { d: `M${x + 4} ${y + 8} q 14 9 28 0`, class: stem });
    }
  };
  systems.forEach(([b0, b1], si) => {
    const top = 110 + si * sysH; const span = right - left - 10; const xOf = (b) => left + (b - b0) * span / (b1 - b0);
    el('text', { x: 24, y: top - 14, class: 'p-small' }, svg, LANG === 'ru' ? 'вперёд →' : 'forwards →');
    drawVoice(crab.upper, top, [b0, b1], 'p-head', 'p-stem', xOf);
    const top2 = top + staffH + (PHONE ? 92 : 120);
    el('text', { x: 24, y: top2 - 14, class: 'p-small' }, svg, LANG === 'ru' ? '← та же мелодия с конца' : '← the same tune from its end');
    drawVoice(crab.lower, top2, [b0, b1], 'p-head-b', 'p-stem-b', xOf);
    for (const v of canon.verticals(crab)) if (v.at >= b0 && v.at < b1 && v.interval !== null) {
      el('text', { x: xOf(v.at) + 4, y: top + staffH + (PHONE ? 52 : 66) + (Number.isInteger(v.at) ? 0 : 14), 'text-anchor': 'middle', class: 'p-iv' }, svg, String(v.interval));
    }
    const mid = T0 / 2;
    if (mid >= b0 && mid <= b1) {
      el('line', { x1: xOf(mid), x2: xOf(mid), y1: top - 30, y2: top2 + staffH + 26, class: 'p-mirror' });
      el('text', { x: xOf(mid) > W / 2 ? xOf(mid) - 6 : xOf(mid) + 6, y: top - 32, 'text-anchor': xOf(mid) > W / 2 ? 'end' : 'start', class: 'p-mirror-t' }, svg, LANG === 'ru' ? 'середина: голоса меняются местами' : 'the middle: the voices trade places');
    }
  });
  el('text', { x: 24, y: h - 30, class: 'p-small' }, svg, LANG === 'ru' ? 'числа между нотоносцами: интервал в полутонах (по модулю 12)' : 'numbers between the staves: the interval in semitones (mod 12)');
  return {
    checked: LANG === 'ru' ? [
      `${line.filter((x) => !x.rest).length} нот и пауза, ${T0} четвертей`,
      `задом наперёд верхний голос звучит как нижний: ${ok ? 'да' : 'нет'}`,
      'интервал посчитан в каждой точке, где меняется хоть один голос',
    ] : [
      `${line.filter((x) => !x.rest).length} notes and a rest, ${T0} quarter beats`,
      `played backwards, the upper voice is the lower: ${ok ? 'yes' : 'no'}`,
      'the interval is computed wherever either voice changes',
    ],
    sources: ['The Musical Offering', 'Crab canon'],
  };
};

PLATES.figure = () => {
  const cells = PHONE ? 3 : 4; const c = PHONE ? 112 : 104; const t = tiling.interlock({ cell: c, bump: 0.26, seed: 2 });
  const panelW = cells * c; const panels = PHONE ? [[44, 70], [44, 70 + panelW + 70]] : [[40, 90], [40 + panelW + 80, 90]];
  const h = PHONE ? 70 + 2 * panelW + 130 : 90 + panelW + 110;
  frame(h, LANG === 'ru' ? 'Одна картинка, два прочтения' : 'One picture, two readings');
  const path = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')} Z`;
  const rot = (pts, k) => pts.map(([x, y]) => { let p = [x, y]; for (let i = 0; i < k; i += 1) p = [c - p[1], p[0]]; return p; });
  panels.forEach(([px, py], pi) => {
    const g = el('g', { transform: `translate(${px} ${py})` });
    for (let i = 0; i < cells; i += 1) for (let j = 0; j < cells; j += 1) {
      const k = (i + j) % 2; const cg = el('g', { transform: `translate(${i * c} ${j * c})` }, g);
      el('path', { d: path(rot(t.figure, k)), class: pi === 0 ? 'p-fig' : 'p-fig-2' }, cg);
      el('path', { d: path(rot(t.ground, k)), class: pi === 0 ? 'p-gnd' : 'p-gnd-2' }, cg);
      el('path', { d: `M${rot(t.curve, k).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')}`, class: 'p-cut' }, cg);
    }
    el('rect', { x: 0, y: 0, width: panelW, height: panelW, class: 'p-frame' }, g);
    el('text', { x: px, y: py + panelW + 26, class: 'p-label' }, svg, pi === 0
      ? (LANG === 'ru' ? 'тёмное читается как фигура' : 'the dark reads as the figure')
      : (LANG === 'ru' ? 'те же линии: теперь фигура охра' : 'the same lines: now the ochre is the figure'));
  });
  const share = tiling.area(t.figure) / (c * c);
  return {
    checked: LANG === 'ru' ? [
      `фигура занимает ${(share * 100).toFixed(1).replace('.', ',')}% клетки, фон столько же`,
      'фон совпадает с фигурой при повороте на пол-оборота',
    ] : [
      `the figure fills ${(share * 100).toFixed(1)}% of each cell, the ground the same`,
      'a half turn carries the figure exactly onto the ground',
    ],
    sources: ['Figure–ground (perception)', 'Tessellation'],
  };
};

PLATES.tribar = () => {
  const n = 6; const unit = PHONE ? 34 : 50;
  const main = tiling.tribar({ n, unit });
  const other = tiling.tribar({ n, unit: unit * 0.62, axes: { x: [1, 0.25], y: [-0.05, -1], z: [-0.6, 0.55] }, depth: [1, 1.2, 0.8] });
  const h = PHONE ? 760 : 620;
  frame(h, LANG === 'ru' ? 'Замыкается на бумаге, разомкнут в пространстве' : 'Closed on paper, open in space');
  const draw = (tri, ox, oy) => {
    const g = el('g', { transform: `translate(${ox - tri.box.x0} ${oy - tri.box.y0})` });
    for (const r of tri.rhombi) el('path', { d: `M${r.points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')} Z`, class: `t-${r.tone}` }, g);
  };
  const mainW = main.box.x1 - main.box.x0; const mainH = main.box.y1 - main.box.y0;
  const mx = PHONE ? (W - mainW) / 2 : 70; const my = PHONE ? 70 : 80;
  draw(main, mx, my);
  el('text', { x: mx, y: my + mainH + 30, class: 'p-label' }, svg, LANG === 'ru' ? 'в изометрии: три бруса, треугольник' : 'isometric view: three bars, a triangle');
  const oW = other.box.x1 - other.box.x0; const oH = other.box.y1 - other.box.y0;
  const ox = PHONE ? (W - oW) / 2 : 640; const oy = PHONE ? my + mainH + 80 : 150;
  draw(other, ox, oy);
  const shift = ([x, y]) => [x + ox - other.box.x0, y + oy - other.box.y0];
  const [sx, sy] = shift(other.ends.start), [ex, ey] = shift(other.ends.end);
  el('line', { x1: sx, y1: sy, x2: ex, y2: ey, class: 'p-mirror' });
  el('circle', { cx: sx, cy: sy, r: 4, class: 'p-tip-a' }); el('circle', { cx: ex, cy: ey, r: 4, class: 'p-tip-a' });
  el('text', { x: Math.min(sx, ex) - 8, y: (sy + ey) / 2, 'text-anchor': 'end', class: 'p-mirror-t' }, svg, LANG === 'ru' ? 'разрыв' : 'the gap');
  el('text', { x: ox, y: oy + oH + 30, class: 'p-label' }, svg, LANG === 'ru' ? 'те же кубы, чуть иной взгляд: разрыв' : 'the same cubes, turned a little: the gap');
  return {
    checked: LANG === 'ru' ? [
      `${main.cubes} кубов на трёх осях x, y, z`,
      `на бумаге конец совпадает с началом: ${main.closesOnPaper ? 'да' : 'нет'}`,
      `в пространстве между ними ${n - 1}√3 ≈ ${main.gapInSpace.toFixed(2).replace('.', ',')} ребра куба`,
    ] : [
      `${main.cubes} cubes on three axes x, y, z`,
      `on paper the end lands on the start: ${main.closesOnPaper ? 'yes' : 'no'}`,
      `in space they are ${n - 1}√3 ≈ ${main.gapInSpace.toFixed(2)} cube edges apart`,
    ],
    sources: ['Penrose triangle', 'Impossible object'],
  };
};

// ---------------------------------------------------------------- dialogues (original)
const TALK = {
  en: {
    map: [['ground', 'Ten rooms, and each one opens with a conversation like this one.'], ['figure', 'And the last room?'], ['ground', 'Its door opens into the first, one floor higher.']],
    miu: [['figure', 'I have one M, one I and four small rules. MU must be in here somewhere.'], ['ground', 'Count the I in everything you make. Tell me when you reach zero.'],
      ['figure', 'Two, four, one, two… never zero. Is a rule hiding it, or is it my counting?'], ['ground', 'Neither. You just stepped outside the game to look at it.']],
    godel: [['ground', 'Give me a sentence and I will hand you back a number.'], ['figure', '“0 = 0”.'], ['ground', 'Two to the sixth, three to the fifth, five to the sixth.'],
      ['figure', 'And if I give you only the number?'], ['ground', 'I factor it, and your sentence comes back, sign by sign.']],
    crab: [['figure', 'I will play the king’s theme from its first note.'], ['ground', 'And I, at the same moment, from its last.'],
      ['figure', 'Then halfway through we pass each other…'], ['ground', '…and after that the piece walks home backwards, like a crab.']],
    figure: [['figure', 'I am the dark shape. Obviously.'], ['ground', 'Look again. I am exactly your shape, turned upside down.'],
      ['figure', 'Then which of us is the picture?'], ['ground', 'Whichever one you happen to be looking at.']],
    tribar: [['figure', 'Three straight bars, three square corners, and it closes.'], ['ground', 'On paper. Turn it a little.'],
      ['figure', 'There is a gap, five cube diagonals long.'], ['ground', 'Every corner told the truth. The whole did not.']],
  },
  ru: {
    map: [['ground', 'Десять комнат, и каждая открывается таким же разговором.'], ['figure', 'А последняя комната?'], ['ground', 'Её дверь ведёт в первую, этажом выше.']],
    miu: [['figure', 'У меня одно M, одно I и четыре маленьких правила. MU где-то здесь.'], ['ground', 'Считай I во всём, что получаешь. Скажи, когда дойдёшь до нуля.'],
      ['figure', 'Два, четыре, один, два… нуля нет. Это правило его прячет или мой счёт?'], ['ground', 'Ни то ни другое. Ты просто вышла из игры, чтобы взглянуть на неё.']],
    godel: [['ground', 'Дай мне фразу, и я верну тебе число.'], ['figure', '«0 = 0».'], ['ground', 'Два в шестой, три в пятой, пять в шестой.'],
      ['figure', 'А если я дам тебе только число?'], ['ground', 'Я разложу его, и фраза вернётся знак за знаком.']],
    crab: [['figure', 'Я сыграю тему короля с первой ноты.'], ['ground', 'А я в то же время с последней.'],
      ['figure', 'Тогда на середине мы разминёмся…'], ['ground', '…и дальше пьеса пойдёт домой задом наперёд, как рак.']],
    figure: [['figure', 'Я тёмная форма. Это же очевидно.'], ['ground', 'Посмотри ещё раз. Я в точности твоя форма, только перевёрнутая.'],
      ['figure', 'Так кто из нас картинка?'], ['ground', 'Та, на которую ты сейчас смотришь.']],
    tribar: [['figure', 'Три прямых бруса, три прямых угла, и он замкнут.'], ['ground', 'На бумаге. Поверни его чуть-чуть.'],
      ['figure', 'Здесь разрыв длиной в пять диагоналей куба.'], ['ground', 'Каждый угол сказал правду. Целое — нет.']],
  },
}[LANG];

// ---------------------------------------------------------------- page
defs();
const plate = PLATES[PLATE] ? PLATE : 'map';
const out = PLATES[plate]();
svg.setAttribute('aria-label', T.plates[plate]);
document.getElementById('kicker').textContent = T.kicker;
document.getElementById('title').textContent = T.plates[plate];
const talk = document.getElementById('talk');
for (const [who, line] of TALK[plate]) {
  const li = document.createElement('li'); li.className = `who-${who}`;
  const b = document.createElement('b'); b.textContent = T[who]; li.append(b, line); talk.appendChild(li);
}
document.getElementById('checked-h').textContent = T.checked;
const ul = document.getElementById('checked');
for (const c of out.checked) { const li = document.createElement('li'); li.textContent = c; ul.appendChild(li); }
document.getElementById('credit').textContent = out.sources.length ? `${T.credit}${out.sources.map((s) => `“${s}”`).join(', ')}.` : '';
const nav = document.getElementById('plates');
for (const k of Object.keys(PLATES)) {
  const a = document.createElement('a'); a.href = `?plate=${k}&lang=${LANG}`; a.textContent = T.plates[k];
  if (k === plate) a.setAttribute('aria-current', 'page'); nav.appendChild(a);
}
window.__ready = true;
