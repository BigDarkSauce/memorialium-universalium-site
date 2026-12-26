/**
 * Plate kind "masking-field" (cmrb lessons u17, u19; stations c17 and c19): list chunks of every length competing in a Masking
 * Field, computed by js/core/cmrb/wm.js (maskingInputs, maskingField), c17-wm.js (cartword) and c19-pfc.js (reinforcedGain).
 * Drawn on the stage by the shared cmrb set (lesson3/kinds/masking-field.js): wax bowls filled to their computed levels.
 *
 * model "bowls": { chunks: [letters], heard: [prefixes] }   each chunk's input is the fraction of its letters heard (weight 1/n
 *   a letter); the field (bigger chunks excite themselves and inhibit others more, in proportion to their size) runs to rest.
 *   Step 0 the inputs after heard[0]; step k (1..H) the resting field after heard[k − 1].
 *   asks (value): { what: 'x', chunk, at } (at: index into heard, from 1) · { what: 'input', chunk, at }
 *   (pick) { what: 'winner', at }: the chunk (option value: its letters) most active at rest
 * model "restore": { lists: [chunks], seqs: [[slot]] } (a slot is an item, 'noise' or 'silence')   cARTWORD toy: the list chunk
 *   that fits best is chosen, then every slot is matched against it by the ART Matching Rule (a cell x = (B E − C N)/(A + E + N)).
 *   Step k shows sequence k: each slot's matched cell, labelled with what is heard there.
 *   asks (value): { what: 'cell', seq, slot } (both from 1)   (pick) { what: 'heard', seq, slot }: the item heard ('gap' for none)
 * model "plan": { chunks: [letters], heard, boost }   a list chunk amplified by reinforcement: step 0 the inputs; 1 the field at
 *   rest; 2 the field with the smallest reward gain (grid 0.01) that lets the chunk at index `boost` win.
 *   asks (value): { what: 'gain' } · { what: 'x', chunk, boosted }   (pick) { what: 'winner', boosted }
 */
import { maskingInputs, maskingField } from '../../../core/cmrb/wm.js';
import { cartword } from '../../../core/cmrb/c17-wm.js';
import { fieldWith, reinforcedGain, SIZES, FIELD as PLAN_FIELD } from '../../../core/cmrb/c19-pfc.js';
import { matchCell } from '../../../core/cmrb/art.js';
import { makeKind, num, isNum } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const FIELD = Object.freeze({ dt: 0.01, T: 30 });
const MATCH = Object.freeze({ A: 1, B: 1, C: 1 });
const ours = { en: 'Our toy field: input 1/n per letter heard; sizes scale excitation and inhibition. Computed.', ru: 'Наше игрушечное поле: вход 1/n за услышанную букву; размер усиливает возбуждение и торможение. Посчитано.' };
const oursRestore = { en: 'Our toy: the best-fitting list chunk is matched against every slot (ART Matching Rule).', ru: 'Наша игрушка: лучший список-фрагмент сверяется с каждой позицией (правило сопоставления АРТ).' };
const LETTERS = /^[A-Z]{1,7}$/;
const chunkList = (v) => Array.isArray(v) && v.length >= 2 && v.length <= 4 && v.every((c) => LETTERS.test(c)) && new Set(v).size === v.length;
const dict = (chunks) => Object.fromEntries(chunks.map((c) => [c, c]));
const inputsOf = (chunks, heard) => { const m = maskingInputs(heard, dict(chunks)); return chunks.map((c) => m[c]); };
const restOf = (chunks, heard) => maskingField(inputsOf(chunks, heard), chunks.map((c) => c.length), FIELD);
const at = (list, k) => (Number.isInteger(k) && k >= 1 && k <= list.length ? k - 1 : null);
const winnerOf = (x) => { const m = Math.max(...x); return x.filter((v) => Math.abs(v - m) < 1e-9).length === 1 ? x.indexOf(m) : -1; };

const SLOT = { noise: { en: 'noise', ru: 'шум' }, silence: { en: 'silence', ru: 'тишина' } };
const slotName = (s) => SLOT[s] ?? { en: `/${s}/`, ru: `/${s}/` };
const heardName = (h) => (h === null ? { en: 'gap', ru: 'пробел' } : { en: `/${h}/`, ru: `/${h}/` });
/** The matched cell of each slot under the chosen chunk: E counts bottom-up plus expectation, N = 1 while a chunk expects. */
function cellsOf(lists, seq) {
  const r = cartword(seq, lists);
  const cells = seq.map((s, i) => {
    if (s === 'silence') return 0;
    const want = r.chunk ? r.chunk[i] : null;
    const E = s === 'noise' ? (want ? 2 : 1) : 1 + (want === s ? 1 : 0);
    return matchCell({ ...MATCH, E, N: r.chunk ? 1 : 0 });
  });
  return { ...r, cells };
}

const MODELS = {
  bowls: {
    check: (p) => (chunkList(p.chunks) && Array.isArray(p.heard) && p.heard.length >= 1 && p.heard.length <= 4 && p.heard.every((h) => LETTERS.test(h)) ? [] : ['a bowls plate has 2 to 4 chunks of capital letters and 1 to 4 heard prefixes']),
    steps: (p) => p.heard.length,
    view(p, step, hide, key) {
      const h = p.heard[Math.max(0, step - 1)];
      const v = step === 0 ? inputsOf(p.chunks, p.heard[0]) : restOf(p.chunks, h);
      const bars = p.chunks.map((c, i) => ({ id: `c${i}`, label: c, value: v[i], shown: num(v[i]), tone: step === 0 ? 'sand' : 'mercury' }));
      const lines = step === 0 ? [`heard: ${p.heard[0]} · input I_j = letters heard / n_j`]
        : [`heard: ${h}`, 'dx_j/dt = −x_j + (1 − x_j)(I_j + 2 n_j f(x_j)) − x_j Σ_{k≠j} 2 n_k f(x_k)'];
      return { lines, bars: masked(bars, key), max: 1, caption: ours, cue: step === 0 ? 'inputs of the chunks' : `the field at rest after ${h}` };
    },
    answer(p, a) {
      const k = at(p.heard, a?.at); const c = p.chunks.indexOf(a?.chunk);
      if (k === null || c < 0) return null;
      return a.what === 'x' ? restOf(p.chunks, p.heard[k])[c] : a.what === 'input' ? inputsOf(p.chunks, p.heard[k])[c] : null;
    },
    test(p, a, v) { const k = at(p.heard, a?.at); if (a?.what !== 'winner' || k === null) return false; const w = winnerOf(restOf(p.chunks, p.heard[k])); return w >= 0 && p.chunks[w] === v; },
    stepOf: (p, a) => (a?.what === 'input' ? 0 : a?.at),
  },
  restore: {
    check(p) {
      const okList = Array.isArray(p.lists) && p.lists.length >= 1 && p.lists.length <= 4 && p.lists.every((c) => /^[0-9]{2,6}$/.test(c));
      const okSeq = Array.isArray(p.seqs) && p.seqs.length >= 1 && p.seqs.length <= 5 && p.seqs.every((s) => Array.isArray(s) && s.length >= 2 && s.length <= 6 && s.every((x) => x === 'noise' || x === 'silence' || /^[0-9]$/.test(x)));
      return okList && okSeq ? [] : ['a restore plate has 1 to 4 list chunks of digits and 1 to 5 sequences of items, noise or silence'];
    },
    steps: (p) => p.seqs.length - 1,
    view(p, step, hide, key, lang) {
      const seq = p.seqs[step]; const r = cellsOf(p.lists, seq);
      const asked = (hide?.what === 'heard' || hide?.what === 'cell') && hide.seq === step + 1 ? hide.slot - 1 : -1;
      const bars = seq.map((s, i) => {
        const what = i === asked ? { en: '?', ru: '?' } : heardName(r.heard[i]);
        return { id: `s${i}`, label: { en: `${slotName(s).en}→${what.en}`, ru: `${slotName(s).ru}→${what.ru}` }, value: r.cells[i], shown: num(r.cells[i], 2), tone: s === 'noise' ? 'sand' : 'gold' };
      });
      const lines = [`heard: ${seq.map((s) => (s === 'noise' ? '#' : s === 'silence' ? '_' : s)).join(' ')} · lists: ${p.lists.join(', ')}`, 'x = (B E − C N)/(A + E + N), A = B = C = 1'];
      return { lines, bars: masked(bars, key), max: 0.5, min: 0, caption: oursRestore, cue: r.chunk ? `the list ${r.chunk} is chosen` : 'no list fits' };
    },
    answer(p, a) { const k = at(p.seqs, a?.seq); if (a?.what !== 'cell' || k === null) return null; const i = at(p.seqs[k], a.slot); return i === null ? null : cellsOf(p.lists, p.seqs[k]).cells[i]; },
    test(p, a, v) { const k = at(p.seqs, a?.seq); if (a?.what !== 'heard' || k === null) return false; const i = at(p.seqs[k], a.slot); if (i === null) return false; const h = cellsOf(p.lists, p.seqs[k]).heard[i]; return (h ?? 'gap') === v; },
    stepOf: (p, a) => (a?.seq ? a.seq - 1 : null),
  },
  plan: {
    check: (p) => (chunkList(p.chunks) && p.chunks.length === SIZES.length && p.chunks.every((c, i) => c.length === SIZES[i]) && LETTERS.test(p.heard ?? '') && Number.isInteger(p.boost) && p.boost >= 0 && p.boost < p.chunks.length ? [] : [`a plan plate has ${SIZES.length} chunks of sizes ${SIZES.join(', ')}, the letters heard and the index of the reinforced chunk`]),
    steps: () => 2,
    view(p, step, hide, key) {
      const I = inputsOf(p.chunks, p.heard); const g = reinforcedGain(I, p.boost);
      const v = step === 0 ? I : fieldWith(I, p.boost, step === 2 ? g : 0);
      const bars = p.chunks.map((c, i) => ({ id: `c${i}`, label: c, value: v[i], shown: num(v[i]), tone: step === 0 ? 'sand' : i === p.boost ? 'gold' : 'mercury' }));
      const gainShown = hide?.what === 'gain' ? '?' : num(g, 2);
      const lines = [`heard: ${p.heard} · input I_j = letters heard / n_j`, ...(step === 2 ? [`reward adds g = ${gainShown} to ${p.chunks[p.boost]}`] : [])];
      return { lines, bars: masked(bars, key), max: Math.max(1, ...v), caption: ours, cue: ['inputs of the chunks', 'the field at rest', `${p.chunks[p.boost]} reinforced`][step] };
    },
    answer(p, a) {
      const I = inputsOf(p.chunks, p.heard); const g = reinforcedGain(I, p.boost);
      if (a?.what === 'gain') return Number.isFinite(g) ? g : null;
      const c = p.chunks.indexOf(a?.chunk);
      return a?.what === 'x' && c >= 0 ? fieldWith(I, p.boost, a.boosted ? g : 0)[c] : null;
    },
    test(p, a, v) { if (a?.what !== 'winner') return false; const I = inputsOf(p.chunks, p.heard); const w = winnerOf(fieldWith(I, p.boost, a.boosted ? reinforcedGain(I, p.boost) : 0)); return w >= 0 && p.chunks[w] === v; },
    stepOf: (p, a) => (a?.what === 'gain' || a?.boosted ? 2 : 1),
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const keyOf = (p, a) => (a ? (() => { try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } })() : null);

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'masking-field',
  check: (p) => (model(p) ? model(p).check(p) : ['a masking-field plate\'s model is "bowls", "restore" or "plan"']),
  steps: (p) => model(p).steps(p),
  // While a typed act waits, every column printing its key is drawn empty (masked), at every step.
  view: (p, { step, hide, lang }) => model(p).view(p, step, hide, keyOf(p, hide), lang),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  extra: (p) => (p.model === 'plan' ? [reinforcedGain(inputsOf(p.chunks, p.heard), p.boost)] : []),
});
export { PLAN_FIELD };
