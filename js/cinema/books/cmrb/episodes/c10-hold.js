/**
 * Film c10 (book cmrb): the station's hold, in the reset-lid scene (plan section 4, c10 "Hold": the glowing cloth). The learner
 * moves the eye over object A with saccades (one glimpse per corner), may drag attention to object B, and may lesion the
 * shroud. Every bead, thread and blow is redrawn from js/core/cmrb/attention.js: artscan (the ARTSCAN event logic) gives the
 * categories and resets, gainField the head-centred place of the attended surface while the eye moves.
 */
import { lab, txt, lens } from './c10-kit.js';
import { resetPieces, OBJ_A, OBJ_B, BOX } from './c10-sets2.js';
import { holdState, deg, f1 } from './c10-values.js';

const cats = (r) => r.categories.map((c) => c.join(' ')).join(' | ');
const CORNERS = [[-0.55, 0.35], [0.55, 0.35], [0.55, -0.35], [-0.55, -0.35]];
const FY_L = -1.9;

export const CLOTH_HOLD = Object.freeze({
  id: 'cloth',
  title: 'Your turn: scan an object, then look away',
  goal: 'Look at all four corners of object A so its views bind into one category; then drag attention to B and watch the reset.',
  start: Object.freeze({ views: 1, attend: 0, shroud: 1 }),
  camera: Object.freeze({ pos: [0.0, 2.2, 9.4], look: [0, -0.2, 0], phone: Object.freeze({ look: [0.4, -0.7, 0], span: 6.4 }) }),
  dials: Object.freeze([
    Object.freeze({ id: 'views', label: 'glimpses of A (one saccade each)', min: 1, max: 4, step: 1 }),
    Object.freeze({ id: 'attend', label: 'attend to (0 object A, 1 object B)', min: 0, max: 1, step: 1 }),
    Object.freeze({ id: 'shroud', label: 'shroud (0 lesioned, 1 intact)', min: 0, max: 1, step: 1 }),
  ]),
  judge: (s) => {
    const h = holdState(s); const a = h.run.categories.find((c) => c.includes('a1')) ?? [];
    if (!h.intact) return { won: false, say: `No shroud: every new view resets, ${h.run.categories.length} categories and ${h.run.resets} resets. Restore it.` };
    if (h.views < 4) return { won: false, say: `${h.views} of 4 corners seen, all in one category so far. Keep scanning A.` };
    if (!h.attend) return { won: false, say: `All 4 views of A bound in one category, no reset. Now drag attention to B.` };
    return a.length === 4 && h.run.resets === 1
      ? { won: true, say: `A's 4 views stayed in one category; the shift to B collapsed the shroud: ${h.run.resets} reset, B starts its own.` }
      : { won: false, say: `Categories ${cats(h.run)}.` };
  },
  readout: (s) => {
    const h = holdState(s);
    return `eye ${deg(h.eye)} · retinal ${deg(h.retinal)} · shroud at ${deg(h.head)} head-centred · categories ${cats(h.run)} · resets ${h.run.resets}`;
  },
  layout: (s, prev, mix) => {
    const a = holdState(s); const b = holdState(prev);
    const onA = (b.attend ? 0 : 1) + ((a.attend ? 0 : 1) - (b.attend ? 0 : 1)) * mix;
    const struck = a.run.resets > b.run.resets ? Math.sin(Math.PI * Math.min(1, mix)) : 0;
    const box = a.run.categories.at(-1) ?? [];
    const corner = a.attend ? [OBJ_B.c[0], OBJ_B.c[1]] : [OBJ_A.c[0] + CORNERS[a.views - 1][0], OBJ_A.c[1] + CORNERS[a.views - 1][1]];
    return [
      ...resetPieces({ onA: a.intact ? onA : 0, strike: Math.max(0, Math.min(1, struck)), views: box.length, cleared: 0 }),
      lens('hold-eye', [corner[0], -0.45, corner[1] + 0.2], { radius: 0.3, rot: [-Math.PI / 2, 0, 0] }),
      { ...txt(cats(a.run), [BOX[0], BOX[1] + 1.55, BOX[2] + 0.2], { h: 0.16, ink: 'gold' }), id: 'hold-cats' },
      { ...txt(`shroud ${deg(a.head)}`, [-1.3, 1.1, 0.1], { h: 0.18, ink: 'gold' }), id: 'hold-head', alpha: a.intact ? 1 : 0 },
    ];
  },
  labels: (s) => {
    const h = holdState(s);
    return [
      lab('he', `eye ${deg(h.eye)}, retinal ${deg(h.retinal)}: the cloth stays at ${f1(h.head)}° while the eye moves`, [0, FY_L, 1.3], { tone: 'gold', size: 'xs' }),
      lab('rs', `resets: ${h.run.resets}`, [0.6, 1.6, 0.1], { tone: h.run.resets ? 'ember' : 'light', size: 'sm' }),
    ];
  },
});
