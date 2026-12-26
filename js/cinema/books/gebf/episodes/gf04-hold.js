/**
 * Film gf04's interactive hold, "Find the substitution" (plan section 4, gf04 "Hold"): at the end of `checker` the learner
 * fills the slot B of line 1 (an instance of S) and the slot B of line 4 (an instance of K) of a five-line derivation aimed
 * at p → p. Lines 2 and 3 follow from line 1; the press stamps line 5 only if line 4 is p → (line 1's B), and the checker
 * (js/core/gebf/hilbert.js check, through gf04-cinema.js fiveLines) lights each line's lamp. Then the learner discharges a
 * hypothesis of {p, p → q} ⊢ q with the deduction transform (hilbert.js deduce) and the 11 lines are checked. The film
 * resumes when both are checked: the goal is computed, never asserted. Pure: every piece is a function of (state, prev,
 * mix, time).
 */
import { tablet, slate } from './gf04-kit.js';
import { C, logic } from './gf04-values.js';

export const START = Object.freeze({ b1: 0, b4: 0, dis: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'b1', label: `line 1 (S), slot B: ${C.MENU_B1.map((f, i) => `${i} ${f}`).join(' · ')}`, min: 0, max: C.MENU_B1.length - 1, step: 1 }),
  Object.freeze({ id: 'b4', label: `line 4 (K), slot B: ${C.MENU_B4.map((f, i) => `${i} ${f}`).join(' · ')}`, min: 0, max: C.MENU_B4.length - 1, step: 1 }),
  Object.freeze({ id: 'dis', label: 'discharge from {p, p → q} ⊢ q: 0 nothing · 1 p · 2 p → q', min: 0, max: 2, step: 1 }),
]);
const pick = (menu, k) => menu[Math.min(menu.length - 1, Math.max(0, Math.round(k)))];
const WHICH = [null, 'p', 'p → q'];

/** Everything the panel and the picture show for a state, computed. */
export function verdict(s) {
  const x = pick(C.MENU_B1, s.b1); const y = pick(C.MENU_B4, s.b4); const five = C.fiveLines(x, y);
  const which = WHICH[Math.round(s.dis)] ?? null; const ded = which ? C.discharge(which) : null;
  return { x, y, five, ded, which };
}
const badLines = (check) => new Set(check.faults.map((f) => Number(/line (\d+)/.exec(f)?.[1])).filter(Boolean));

export function judge(s) {
  const { x, y, five, ded, which } = verdict(s);
  if (!five.ok) return { won: false, say: `The press refuses: ${five.check.faults[0]}. Line 4 is ${five.lines[3].f}, but line 3 needs its left side, ${logic.show(`p → (${x})`)}, there.` };
  if (!ded) return { won: false, say: `Five lines checked with B = ${x} and B = ${y}: p → p. Now discharge a hypothesis of {p, p → q} ⊢ q.` };
  if (!ded.check.ok) return { won: false, say: `The transform did not check: ${ded.check.faults[0]}.` };
  return { won: true, say: `p → p checked (B = ${x}, B = ${y}). Discharging ${which}: ${ded.lines.length} lines prove ${ded.lines.at(-1).f} from {${ded.rest.join(', ')}}, every line checked.` };
}

export const readout = (s) => {
  const { x, y, five, ded, which } = verdict(s);
  return `B1 = ${x} · B4 = ${y} · five lines: ${five.ok ? 'checked' : 'refused'} · discharge: ${which ?? 'none'}${ded ? ` (${ded.lines.length} lines, ${ded.check.ok ? 'checked' : 'refused'})` : ''}`;
};

export function layout(state) {
  const { five, ded } = verdict(state); const bad = badLines(five.check);
  const rows = five.lines.map((l, i) => ({ n: i + 1, f: l.f, by: l.from ? `MP ${l.from.join(',')}` : `${l.by}  B = ${l.sub.B}` }));
  const out = tablet('ho-t', [0, 0.9, 0], rows, { h: 0.17, checked: (i) => !bad.has(i + 1), bad: (i) => bad.has(i + 1), lit: (i) => i === 0 || i === 3 });
  if (ded && five.ok) {
    const tail = ded.lines.slice(-3).map((l, k) => ({ n: ded.lines.length - 2 + k, f: l.f, by: l.from ? `MP ${l.from.join(',')}` : l.by }));
    out.push(...tablet('ho-d', [0, -1.1, 0], tail, { h: 0.17, checked: () => ded.check.ok }));
  } else {
    out.push(...slate([0, -1.1, -0.2], [five.ok ? 'p → p is pressed: now discharge a hypothesis' : 'the press waits for line 4 to match line 3'], { h: 0.2, ink: five.ok ? 'gold' : 'chalk' }).map((p, k) => ({ ...p, id: `ho-s${k}` })));
  }
  return out;
}

export function labels(state) {
  const { ded, which } = verdict(state);
  return ded ? [{ id: 'ho-l', text: `discharging ${which}: the last 3 of ${ded.lines.length} lines`, at: [0, -0.45, 0.4], tone: 'gold', size: 'xs' }] : [];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'slots', start: START, dials: DIALS, title: 'Find the substitution',
  goal: 'Fill slot B of line 1 and of line 4 so that the press stamps p → p and every lamp is green; then discharge a hypothesis of {p, p → q} ⊢ q.',
  judge, readout, layout, labels,
  camera: Object.freeze({ pos: [2.3, 0.6, 11.0], look: [2.3, 0.0, 0], span: 9.5 }),
});
