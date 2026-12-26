/**
 * Film gf01's interactive hold, "Find an invariant" (plan section 4, gf01 "Hold"): at the end of `fifth` the learner designs
 * two candidate fifth rules for MIU, A and B, each by what it does to the count of I: add k I's (xIy → xI…Iy), repeat the part
 * after M k times (Mx → Mx…x), or remove k I's in a row (xI…Iy → xy). Beside each rule its ring of three stone cups shows the
 * remainders of #I mod 3 the five rules reach from MI (formal.js reachableResidues), and when cup 0 opens the search derives MU
 * (formal.js search) and the derivation is pressed under it. The film resumes when one rule keeps MU out and the other lets
 * it in: both verdicts computed. Pure: every piece is a function of (state, prev, mix, time).
 */
import { fifthVerdict, FIFTH_KINDS } from '../../../../core/gebf/gf01-cinema.js';
import { slate, cups, cupCentre, pebble } from './gf01-kit.js';

export const START = Object.freeze({ a: 2, ka: 2, b: 2, kb: 2 });
export const KIND_WORDS = Object.freeze({ add: 'adds', mul: 'repeats after M', rem: 'removes' });
const kindDial = (id, who) => Object.freeze({ id, label: `rule ${who}: 1 add I's · 2 repeat after M · 3 remove I's`, min: 1, max: 3, step: 1 });
const amountDial = (id, who) => Object.freeze({ id, label: `rule ${who}: how many (k)`, min: 1, max: 4, step: 1 });
export const DIALS = Object.freeze([kindDial('a', 'A'), amountDial('ka', 'A'), kindDial('b', 'B'), amountDial('kb', 'B')]);

const pick = (kindNo, k) => fifthVerdict(FIFTH_KINDS[Math.min(3, Math.max(1, Math.round(kindNo))) - 1], Math.min(4, Math.max(1, Math.round(k))));
export const verdicts = ({ a, ka, b, kb }) => ({ A: pick(a, ka), B: pick(b, kb) });
const chain = (v) => v.derivation.map((x) => x.string).join(' → ');
const say = (who, v) => `rule ${who} ${v.text} (${v.effect}): ${v.keeps ? 'cup 0 stays empty, MU stays out' : `MU derived: ${chain(v)}`}`;

export function judge(state) {
  const { A, B } = verdicts(state);
  const won = A.keeps !== B.keeps;
  if (won) return { won: true, say: `${say('A', A)}. ${say('B', B)}. The invariant belongs to the rules.` };
  if (A.keeps) return { won: false, say: `Both rules keep cup 0 empty. Change one so that MU comes in. ${say('A', A)}.` };
  return { won: false, say: `Both rules open cup 0. Change one so that MU stays out. ${say('A', A)}.` };
}

export const readout = (state) => { const { A, B } = verdicts(state); return `A: ${A.text}, cups ${A.residues.join(' ')} · B: ${B.text}, cups ${B.residues.join(' ')}`; };

const tag = (pieces, id) => pieces.map((p, k) => ({ ...p, id: `${id}${k}` }));
const RING = { A: [-2.6, -0.2, 0], B: [2.6, -0.2, 0] };

function side(who, v) {
  const c = RING[who];
  const pebbles = v.residues.map((r) => { const p = cupCentre(c, r); return [p[0], p[1] + 0.18, p[2] + 0.3]; });
  return [
    ...tag(cups(c, { shade: v.keeps ? [0] : [] }), `fh-${who}c`),
    { ...pebble(pebbles[0]), points: pebbles, id: `fh-${who}p` },
    ...tag(slate([c[0], 1.7, 0], [`rule ${who}:  ${v.text}`, `#I ${v.effect}`], { h: 0.2 }), `fh-${who}s`),
    ...tag(slate([c[0], -1.75, 0], [v.keeps ? 'cup 0 empty: MU stays out' : chain(v)], { h: 0.17, ink: v.keeps ? 'gold' : 'chalk' }), `fh-${who}d`),
  ];
}

export function layout(state) {
  const { A, B } = verdicts(state);
  return [...side('A', A), ...side('B', B)];
}

export function labels(state) {
  const { A, B } = verdicts(state);
  return [
    { id: 'fh-ra', text: `cups reached: ${A.residues.join(', ')}`, at: [RING.A[0], RING.A[1] + 1.05, 0.4], tone: A.keeps ? 'gold' : 'ember', size: 'xs' },
    { id: 'fh-rb', text: `cups reached: ${B.residues.join(', ')}`, at: [RING.B[0], RING.B[1] + 1.05, 0.4], tone: B.keeps ? 'gold' : 'ember', size: 'xs' },
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'fifth', start: START, dials: DIALS, title: 'Find an invariant',
  goal: 'Design two fifth rules for MIU. Make one keep MU out (cup 0 never reached) and the other let MU in (the search derives it).',
  judge, readout, layout, labels,
  camera: Object.freeze({ pos: [1.5, 0.4, 11.6], look: [1.5, 0, 0], span: 10.4 }),
});
