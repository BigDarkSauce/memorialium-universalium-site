/**
 * The rigor of the metaphors (pure; docs/rebuild/cinema/02-MATTER.md). A cast part that a film shows names a proof here: a
 * computation, over many cases, that the mapping it claims between the idea and the thing really holds in the system (a
 * level beam exactly for theorems, an ember that never goes out exactly because the count of I mod 3 never reaches 0).
 * An analogy that cannot be checked this way is not shown as if it could; its limits are said in the cast's `breaks`.
 *
 *   PROOFS: { [id]: { says, run() -> { ok, cases, fault? } } } · prove(id)
 */
import { miu, pq } from '../core/geb/index.js';

const MIU_6 = (() => { const out = []; for (const l of miu.layers(miu.AXIOM, 7)) out.push(...l); return out; })();
const PQ_ALL = (() => { const out = []; for (let x = 1; x <= 7; x += 1) for (let y = 1; y <= 7; y += 1) for (let z = 1; z <= 15; z += 1) out.push(pq.string(x, y, z)); return out; })();
/** The tilt of the episode's balance (js/cinema/episodes/ep02-forms.js scaleGeometry): restated here to prove its law. */
export const tiltOf = (x, y, z) => Math.max(-0.3, Math.min(0.3, (z - (x + y)) * 0.08));

const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
// exhaustive: { cases, domain } for a proof that covers its whole finite domain (it may then run fewer than 20 cases).
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });

export const PROOFS = Object.freeze({
  'miu.axiom': P('every theorem within six steps is reached from MI, and MI is reached from nothing', () => {
    const seen = new Set([miu.AXIOM]); let layer = [miu.AXIOM];
    for (let d = 0; d < 6; d += 1) { const next = []; for (const s of layer) for (const st of miu.successors(s)) if (!seen.has(st.result)) { seen.add(st.result); next.push(st.result); } layer = next; }
    return every(MIU_6, (s) => seen.has(s) || 'not reached from MI');
  }),
  'miu.rule1': P('rule one adds exactly one U, at the end, after an I', () => every(MIU_6, (s) => miu.apply(s, 1).every((st) => (s.endsWith('I') && st.result === `${s}U`) || 'not one U at the end'))),
  'miu.rule2': P('rule two writes what follows M a second time, in the same order', () => every(MIU_6, (s) => miu.apply(s, 2).every((st) => st.result === `M${s.slice(1)}${s.slice(1)}` || 'not a copy'))),
  'miu.rule3': P('rule three turns three I into exactly one U', () => every(MIU_6, (s) => miu.apply(s, 3).every((st) => (miu.countI(st.result) === miu.countI(s) - 3 && st.result.length === s.length - 2) || 'not III to U'))),
  'miu.rule4': P('rule four removes a pair of U and leaves the I untouched', () => every(MIU_6, (s) => miu.apply(s, 4).every((st) => (st.result.length === s.length - 2 && miu.countI(st.result) === miu.countI(s)) || 'not UU removed'))),
  'miu.tree': P('every move in the tree of theorems is a rule applied to its parent', () => every(MIU_6, (s) => miu.successors(s).every((st) => miu.checkChain([s, st.rule, st.result]).ok || 'a move that is not a rule'))),
  'miu.field': P('the field shows the 282 strings within six steps of MI, and MU is not among them', () => {
    const n = miu.layers(miu.AXIOM, 7).reduce((a, l) => a + l.length, 0);
    return n === 282 && !MIU_6.includes('MU') ? { ok: true, cases: n } : { ok: false, cases: n, fault: `${n} strings` };
  }),
  'miu.mod3': P('no theorem has a count of I divisible by three', () => every(MIU_6, (s) => miu.countI(s) % 3 !== 0 || 'a multiple of three')),
  'miu.invariant': P('no rule ever takes a count of I that is not a multiple of three to one that is', () => every(MIU_6, (s) => miu.successors(s).every((st) => miu.countI(st.result) % 3 !== 0 || `rule ${st.rule} empties the remainder`))),
  'miu.converse': P('the count decides both ways: every string up to seven letters whose count of I is not a multiple of three is reached from MI, and no other', () => {
    const all = []; const gen = (s, k) => { if (s.length > 1) all.push(s); if (k) { gen(`${s}I`, k - 1); gen(`${s}U`, k - 1); } }; gen('M', 6);
    return every(all, (s) => (Boolean(miu.search(miu.AXIOM, s, { maxLength: 16 })) === (miu.countI(s) % 3 !== 0)) || 'the count and the search disagree');
  }),
  'miu.mu': P('MU has no I, a multiple of three, so it is no theorem', () => (miu.countI('MU') === 0 && !miu.derivable('MU') && !MIU_6.includes('MU') ? { ok: true, cases: 1 } : { ok: false, cases: 1, fault: 'MU' }), {cases: 1,domain: "the one string MU"}),

  'pq.count': P('a hyphen counts one: the three numbers are the three runs of hyphens', () => every(PQ_ALL, (s) => { const t = pq.parse(s); const runs = s.split(/[pq]/).map((r) => r.length); return (t.x === runs[0] && t.y === runs[1] && t.z === runs[2]) || 'miscounted'; })),
  'pq.split': P('q splits the string: what p joins (x and y) on one side, z on the other', () => every(PQ_ALL, (s) => { const [left, right] = s.split('q'); const t = pq.parse(s); return (left.replace('p', '').length === t.x + t.y && right.length === t.z) || 'not split at q'; })),
  'pq.balance': P('the beam rests level exactly for theorems, and tips toward the heavier pan', () => every(PQ_ALL, (s) => { const { x, y, z } = pq.parse(s); const t = tiltOf(x, y, z); return ((t === 0) === pq.isTheorem(s) && Math.sign(t) === Math.sign(z - (x + y))) || `tilt ${t}`; })),
  'pq.interpret': P('read p as plus and q as equals, every theorem is a true sum and every other string a false one', () => every(PQ_ALL, (s) => { const { x, y, z } = pq.parse(s); return ((x + y === z) === pq.isTheorem(s)) || 'reading disagrees'; })),
  'pq.reading2': P('read p as equals and q as taken from, the theorems are true too', () => every(PQ_ALL, (s) => { const { x, y, z } = pq.parse(s); return ((x === z - y) === pq.isTheorem(s)) || 'second reading disagrees'; })),
  'pq.iso': P('the rule and adding one on each side move in step: a theorem goes to a theorem, and the sum stays true', () => every(PQ_ALL, (s) => {
    const a = pq.parse(s); const b = pq.parse(pq.step(s));
    return (b.x === a.x && b.y === a.y + 1 && b.z === a.z + 1 && (!pq.isTheorem(s) || pq.isTheorem(pq.step(s)))) || 'out of step';
  })),
});

export function prove(id) {
  const p = PROOFS[id];
  if (!p) return { ok: false, cases: 0, fault: `no proof "${id}"` };
  return p.run();
}
