/**
 * Station gf21 (book gebf): every count, verdict and line its films show, computed once from js/core/gebf/gl.js,
 * gf21-cinema.js and peano.js and js/core/geb/incompleteness-cinema.js. Only inputs are typed here (which formulas, which
 * frames, which seeds); each shown value is computed from the object its scene draws.
 */
import * as GL from '../../../../core/gebf/gl.js';
import * as C from '../../../../core/gebf/gf21-cinema.js';
import { secondWorlds } from '../../../../core/geb/incompleteness-cinema.js';

export { GL, C };

/** A checked formula as the slates write it: G, L and A for the letters g, l and p. */
export const say = (t) => GL.show(GL.parse(t)).replace(/g/g, 'G').replace(/l/g, 'L').replace(/p/g, 'A');

// ---- the two derivations ------------------------------------------------------------------------------------------------
export const SECOND_CHECK = C.checkDerivation(C.SECOND, C.SECOND_PREMISES);
export const LOB_CHECK = C.checkDerivation(C.LOB, C.LOB_PREMISES);
export const SECOND_LINES = C.SECOND.length - C.SECOND_PREMISES.length;
export const LOB_LINES = C.LOB.length - C.LOB_PREMISES.length;
/** Without the D3 line the second theorem's derivation stops: line 10 may cite only lines 4, 7, 8 and 9. */
export const NO_D3 = C.checkDerivation(C.SECOND.map((L, i) => (i === 10 ? { ...L, from: [4, 7, 8, 9] } : L)), C.SECOND_PREMISES);
/** Without Löb's hypothesis the derivation stops where the box is dropped. */
export const NO_HYP = C.checkDerivation(C.LOB.filter((_, i) => i !== 1).map((L) => (L.from ? { ...L, from: L.from.filter((k) => k !== 1).map((k) => (k > 1 ? k - 1 : k)) } : L)), [C.LOB_PREMISES[0]]);
export const NO_HYP_AT = NO_HYP.failAt + 1; // counted in the full numbering (the hypothesis line restored)

// ---- frames ------------------------------------------------------------------------------------------------------------------
export const FRAME_COUNTS = Object.freeze([1, 2, 3, 4].map((n) => GL.frames(n).length));
export const FRAMES = FRAME_COUNTS.reduce((a, b) => a + b, 0);
export const LOB_ALL = GL.lobValid(4);
export const FOUR = GL.validOnAll('□p→□□p', 4);
export const REFLECT = GL.validOnAll('□p→p', 4);
export const SECOND_GL = GL.secondTheoremValid(4);
export const GODEL_FIX = GL.fixedPointSweep('¬□p', '¬□⊥', 4);
export const HENKIN_FIX = GL.fixedPointSweep('□p', '⊤', 4);
const LOBF = GL.parse('□(□p→p)→□p');
export const LOOP = GL.failures(LOBF, C.frameOf(1, [[0, 0]]));
export const CYCLE = GL.failures(LOBF, C.frameOf(2, [[0, 1], [1, 0]]));
export const CHAIN = GL.failures(LOBF, C.frameOf(3, [[0, 1], [1, 2]]));
/** The reflexive point with p dark: □(□p → p) true, □p false. */
export const REFLEXIVE = (() => { const R = C.frameOf(1, [[0, 0]]); const v = { p: [false] }; return { ante: GL.evaluate(GL.parse('□(□p→p)'), R, v)[0], boxP: GL.evaluate(GL.parse('□p'), R, v)[0] }; })();
/** The second theorem's lines with G read as ¬□⊥, and Löb's with L read as □A → A, on all frames. */
export const SECOND_SWEEP = C.sweepLines(C.SECOND, [['g', '¬□⊥']]);
export const LOB_SWEEP = C.sweepLines(C.LOB, [['l', '□p→p']]);

// ---- the second theorem's worlds (GEB's episode 13 reused) -------------------------------------------------------------------
export const WORLDS2 = secondWorlds();

// ---- dive 2: Goodstein's sequences -----------------------------------------------------------------------------------------
export const SEEDS = Object.freeze([1, 2, 3].map((s) => Object.freeze(C.goodstein(s, 40).map(Number))));
export const STEPS = Object.freeze(SEEDS.map((q) => q.length - 1));
export const G4 = C.goodsteinOrdinals(4, 21);
export const G4_FALLS = G4.slice(1).filter((r) => r.falls).length;
export const G4_END = C.goodsteinEndBase(4);
export const G4_END_TEXT = `${G4_END.c}·2^${G4_END.e} − 1`;
/** An ordinal as a slate writes it: "omega", never the letter ω (it reads as w in the monospace font). */
export const spelled = (o) => o.replace(/ω/g, 'omega');
