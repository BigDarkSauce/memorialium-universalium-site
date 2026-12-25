/**
 * Pictures a node may carry, drawn from what the model already holds (docs/research/39 §3, 41). Pure.
 * Every picture is { source, w, h, objects, provenance, says: { en, ru }, cites? } in its own local box (0..w, 0..h);
 * node() fits it into the node's slot. Paths use absolute M/L/Q/C/Z only, so they can be moved by number pairs.
 *
 *   directionGlyph(dir)   a quantity's computed direction (propagate: up/down/mixed/none) as a short trace
 *   beads(groups)         molecules as rows of atoms, one bead per atom the step's equation counts
 *   tally(counts)         support / qualify / undermine counts computed from the relations, as tick rows
 *   formulaLine(text)     the line's own notation, typeset as figure text
 *   fork(outcomes)        a decision's outcomes as labelled stubs
 *   still(objects, o)     a still taken from the node's own figure
 *   pictogram(objects, o) a vetted type pictogram; refused by pictureGaps without provenance and licence
 */
const r2 = (v) => Math.round(v * 100) / 100;
const P = (en, ru) => Object.freeze({ en, ru });

const SAYS = Object.freeze({
  up: P('rises', 'растёт'),
  down: P('falls', 'падает'),
  mixed: P('paths of both signs reach it', 'до него доходят пути обоих знаков'),
  none: P('not reached', 'не затронуто'),
});
const TRACE = Object.freeze({
  up: 'M 0 14 L 16 14 L 30 4 L 48 4',
  down: 'M 0 6 L 16 6 L 30 16 L 48 16',
  none: 'M 0 10 L 48 10',
});

/** @param {'up'|'down'|'mixed'|'none'} dir */
export function directionGlyph(dir) {
  const d = Object.hasOwn(SAYS, dir) ? dir : 'none';
  const objects = d === 'mixed'
    ? [{ id: 'a', kind: 'path', d: 'M 0 10 L 16 10 L 30 3 L 48 3', ink: 'ink', width: 1.6 },
      { id: 'b', kind: 'path', d: 'M 16 10 L 30 17 L 48 17', ink: 'ink-3', width: 1.6, dash: '3 2' }]
    : [{ id: 'a', kind: 'path', d: TRACE[d], ink: d === 'none' ? 'ink-4' : 'ink', width: 1.6, ...(d === 'none' ? { dash: '2 3' } : {}) }];
  if (d === 'up' || d === 'down') objects.push({ id: 'end', kind: 'dot', x: 48, y: d === 'up' ? 4 : 16, r: 2.4, ink: 'ink' });
  return { source: 'model', w: 48, h: 20, objects, provenance: 'computed by the model (propagation of signs)', says: SAYS[d] };
}

/** @param {Array<{ n: number, each: number, ink?: string }>} groups molecules × atoms each, in order */
export function beads(groups, { says = P('carbon atoms counted by the equation', 'атомы углерода по уравнению') } = {}) {
  const objects = []; let y = 4; let maxX = 0;
  groups.forEach((g, gi) => {
    for (let m = 0; m < g.n; m += 1) {
      const ox = m * (g.each * 6 + 5);
      for (let a = 0; a < g.each; a += 1) objects.push({ id: `g${gi}m${m}a${a}`, kind: 'dot', x: r2(ox + a * 6 + 3), y, r: 2.4, ink: g.ink ?? 'ink-2' });
      maxX = Math.max(maxX, ox + g.each * 6);
    }
    y += 8;
  });
  return { source: 'model', w: Math.max(12, maxX), h: Math.max(8, y - 2), objects, provenance: 'counts from the lesson’s stated equation', says };
}

/** @param {{ supports?: number, qualifies?: number, undermines?: number }} counts computed from the relations */
export function tally({ supports = 0, qualifies = 0, undermines = 0 } = {}) {
  // The row's symbol is drawn, not typed, so the picture may be enlarged with its node.
  const SYM = {
    '+': (y) => `M 1 ${y} L 7 ${y} M 4 ${y - 3} L 4 ${y + 3}`,
    '≈': (y) => `M 1 ${y - 1.5} Q 2.5 ${y - 3} 4 ${y - 1.5} Q 5.5 ${y} 7 ${y - 1.5} M 1 ${y + 1.5} Q 2.5 ${y} 4 ${y + 1.5} Q 5.5 ${y + 3} 7 ${y + 1.5}`,
    '✕': (y) => `M 1 ${y - 3} L 7 ${y + 3} M 1 ${y + 3} L 7 ${y - 3}`,
  };
  const rows = [['s', supports, 'ink', '+'], ['q', qualifies, 'ink-3', '≈'], ['u', undermines, 'ink-2', '✕']].filter(([, n]) => n > 0);
  const objects = [];
  rows.forEach(([k, n, ink, sym], i) => {
    const y = 6 + i * 11;
    objects.push({ id: `${k}.sym`, kind: 'path', d: SYM[sym](y), ink, width: 1.4 });
    for (let t = 0; t < n; t += 1) objects.push({ id: `${k}.${t}`, kind: 'path', d: `M ${12 + t * 5} ${y - 4} L ${12 + t * 5} ${y + 4}`, ink, width: 1.6 });
  });
  const en = rows.map(([k, n]) => `${n} ${{ s: 'support', q: 'qualify', u: 'undermine' }[k]}`).join(', ') || 'no relations';
  const ru = rows.map(([k, n]) => `${n} ${{ s: 'подкрепл.', q: 'уточн.', u: 'подрыв.' }[k]}`).join(', ') || 'нет связей';
  const wide = Math.max(1, ...rows.map(([, n]) => n));
  return { source: 'model', w: 14 + wide * 5, h: Math.max(12, rows.length * 11 + 1), objects, provenance: 'computed from the lesson’s relations', says: P(en, ru) };
}

/** @param {string} text the line exactly as the lesson states it */
export function formulaLine(text, { size = 13 } = {}) {
  const w = Math.max(20, text.length * size * 0.56);
  return { source: 'model', w, h: size * 1.3, objects: [{ id: 'f', kind: 'text', x: 0, y: size, text, size, anchor: 'start', ink: 'ink', role: 'label' }], provenance: 'stated by the source', says: P(text, text) };
}

/** @param {string[]} outcomes */
export function fork(outcomes) {
  const objects = [{ id: 'stem', kind: 'path', d: 'M 0 10 L 10 10', ink: 'ink-2', width: 1.4 }];
  outcomes.slice(0, 3).forEach((o, i) => {
    const y = 3 + i * 7 * (2 / Math.max(1, outcomes.length - 1));
    objects.push({ id: `o${i}`, kind: 'path', d: `M 10 10 L 22 ${r2(y)} L 28 ${r2(y)}`, ink: 'ink-2', width: 1.4 });
  });
  return { source: 'model', w: 28, h: 20, objects, provenance: 'the lesson’s stated outcomes', says: P(outcomes.join(' or '), outcomes.join(' или ')) };
}

export const still = (objects, { w, h, provenance, says }) => ({ source: 'still', w, h, objects, provenance, says });
export const pictogram = (objects, { w, h, provenance, licence, says }) => ({ source: 'pictogram', w, h, objects, provenance, licence, says });
