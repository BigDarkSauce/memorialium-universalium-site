/**
 * The station's interactive hold, "Light the ring" (plan section 4, gf07 "Hold"), played in dive gf07d2's scene `odd-even`.
 * Two rings of lanterns stand on the stone floor. For each the learner sets its size (1 to 8) and how many of its links say
 * "the next is dark" (the rest say "the next is lit"); the panel shows the count of consistent lightings live
 * (paradox-cinema.chainFits through diagonal-pattern.ringLightings) and the rule "none iff an odd number of dark links". The
 * film resumes when ring A has exactly two consistent lightings and ring B has none. Pure: pieces are functions of the state.
 */
import { ringLightings } from '../../../../core/gebf/diagonal-pattern.js';
import { ringByParity } from '../../../../core/gebf/gf07-cinema.js';
import { cheapRing, txt, floor, GROUND } from './gf07-kit.js';
import { lightingOf } from './gf07-values.js';

export const START = Object.freeze({ an: 3, ad: 3, bn: 2, bd: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'an', label: 'ring A: lanterns', min: 1, max: 8, step: 1 }),
  Object.freeze({ id: 'ad', label: 'ring A: "next is dark" links', min: 0, max: 8, step: 1 }),
  Object.freeze({ id: 'bn', label: 'ring B: lanterns', min: 1, max: 8, step: 1 }),
  Object.freeze({ id: 'bd', label: 'ring B: "next is dark" links', min: 0, max: 8, step: 1 }),
]);
const int = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v ?? lo)));
/** The ring a pair of dials describes: its links, and its count of consistent lightings. */
export function ringOf(s, k) {
  const n = int(s[`${k}n`], 1, 8); const dark = int(s[`${k}d`], 0, 8) > n ? n : int(s[`${k}d`], 0, 8);
  const links = ringByParity(n, dark); return { n, dark, links, count: ringLightings(links) };
}

export function judge(s) {
  const a = ringOf(s, 'a'); const b = ringOf(s, 'b');
  if (a.count === 2 && b.count === 0) return { won: true, say: `Ring A (${a.dark} dark of ${a.n}) has 2 lightings; ring B (${b.dark} dark of ${b.n}) has none: an odd number of dark links.` };
  if (a.count !== 2) return { won: false, say: `Ring A has ${a.dark} dark links: an odd number, so no lighting fits. Make the count of dark links even.` };
  return { won: false, say: `Ring B has ${b.dark} dark links: an even number, so it has 2 lightings. Make the count of dark links odd.` };
}

export const readout = (s) => ['a', 'b'].map((k) => { const r = ringOf(s, k); return `${k.toUpperCase()}: ${r.dark} of ${r.n} dark → ${r.count}`; }).join(' · ');

const CA = [-2.9, 0, 0.2]; const CB = [0.3, 0, 0.2];
/** A ring's lanterns lit by its first consistent lighting; with none, half of them lit (a flicker frozen: no lighting fits). */
const litOf = (r) => lightingOf(r.links) ?? r.links.map((_, k) => k % 2 === 0);

export function layout(state, prev = state, mix = 1) {
  const m = Math.min(1, Math.max(0, mix)); const show = m < 0.5 ? prev : state; const a = ringOf(show, 'a'); const b = ringOf(show, 'b');
  return [
    floor('hold-floor'),
    ...cheapRing('holdA', CA, 0.9, a.links, litOf(a)),
    ...cheapRing('holdB', CB, 0.9, b.links, litOf(b)),
    txt('hold-a', `A: ${a.count} lightings`, [CA[0], GROUND + 1.35, CA[2]], { h: 0.2, ink: a.count ? 'gold' : 'rust' }),
    txt('hold-b', `B: ${b.count} lightings`, [CB[0], GROUND + 1.35, CB[2]], { h: 0.2, ink: b.count ? 'gold' : 'rust' }),
    txt('hold-rule', 'none iff an odd number of dark links', [(CA[0] + CB[0]) / 2, GROUND + 1.85, CA[2]], { h: 0.17, ink: 'chalk' }),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'ring', start: START, dials: DIALS, title: 'Light the ring',
  goal: 'Each lantern is wired to the next: a brass wire says "the next is lit", a rust wire "the next is dark". Make ring A have exactly two consistent lightings and ring B none.',
  judge, readout, layout, grains: true,
  camera: Object.freeze({ pos: [-0.4, 2.6, 6.6], look: [-0.4, -1.3, 0.2], span: 7.5 }),
});
