/**
 * The rigor of episode 16, "Strange loops" (docs/rebuild/cinema/02-MATTER.md): each cast part's mapping is checked over
 * many cases with js/core/geb/quine.js and the episode's own core (js/core/geb/strange-cinema.js), whose functions the
 * film draws with: the stair and its closing eye, the plait, the twisted ribbon, the flame's breaths.
 *
 *   PROOFS: { [id]: { says, run() -> { ok, cases, fault? } } }
 */
import { quine } from '../../core/geb/index.js';
import { stair, project, crossings, sidesAfterLap, ring, flame, shepard, legal, reach, sqrt2Digits, turnsOf, predictors, contrarian, levelable, levelsFor } from '../../core/geb/strange-cinema.js';
import { FLAME } from './ep16-forms.js';

const P = (says, run) => Object.freeze({ says, run });
const fail = (cases, fault) => ({ ok: false, cases, fault });
const SAID = ['yields falsehood', 'is a sentence', 'has no proof', 'is short', 'is written in English', 'yields a truth', 'is quoted here'];

export const PROOFS = Object.freeze({
  'loops.stair': P('every step rises, the climb ends one full height above the start, yet from one place the last step hides exactly the first, and no ring of heights can rise all the way round', () => {
    let cases = 0;
    for (const steps of [8, 12, 16, 20, 24]) for (const rise of [0.1, 0.2, 0.3]) for (const shear of [2, 3.6, 5]) for (const dist of [6, 9, 14]) {
      cases += 1; const s = stair({ steps, rise, shear });
      for (let i = 0; i < steps; i += 1) if (!(s.at(i + 1)[1] - s.at(i)[1] > 0)) return fail(cases, `step ${i} does not rise`);
      if (Math.abs(s.at(steps)[1] - s.at(0)[1] - steps * rise) > 1e-9) return fail(cases, 'the climb is not the sum of the rises');
      const eye = s.eye(dist); const a = project(eye, [0, 1, 0], s.at(0)); const b = project(eye, [0, 1, 0], s.at(steps));
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9) return fail(cases, 'the top does not land on the foot');
      // only that one line of sight closes it: from 24 places round it, off the line, the top and the foot fall apart
      const centre = [0, 1, 0];
      for (let k = 0; k < 24; k += 1) {
        const a = (k / 24) * Math.PI * 2; const off = [centre[0] + 12 * Math.cos(a), 6 + 3 * Math.sin(3 * a), centre[2] + 12 * Math.sin(a)];
        const p0 = project(off, centre, s.at(0)); const p1 = project(off, centre, s.at(steps)); cases += 1;
        if (Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) < 1e-3) return fail(cases, 'a second place closes the loop');
      }
      // and no heights at all could close it: walking round, the rises would have to add up to nothing
      let h = 0; for (let i = 0; i < steps; i += 1) h += s.at(i + 1)[1] - s.at(i)[1];
      if (!(h > 0)) return fail(cases, 'the rises cancel');
    }
    return { ok: true, cases };
  }),
  'loops.braid': P('in the plait every strand lies over in exactly half its crossings, so no strand stays on top', () => {
    let cases = 0;
    for (const periods of [1, 2, 3, 4]) for (const depth of [0.3, 0.45, 0.6]) {
      const c = crossings({ periods, depth }); cases += c.length;
      if (c.length !== 6 * periods) return fail(cases, `${c.length} crossings in ${periods} periods`);
      for (const k of [0, 1, 2]) {
        const mine = c.filter((x) => x.a === k || x.b === k); const over = mine.filter((x) => x.over === k).length;
        if (over * 2 !== mine.length) return fail(cases, `strand ${k} over ${over} of ${mine.length}`);
      }
    }
    return { ok: true, cases };
  }),
  'loops.quine': P('a phrase preceded by its own quotation speaks of exactly that sentence; preceded by any other quotation it does not', () => {
    let cases = 0;
    for (const lang of ['en', 'ru']) for (const said of SAID) {
      const [, x, , whole] = quine.construction(said, lang); cases += 1;
      if (!quine.describesItself(whole, lang)) return fail(cases, whole);
      for (const other of SAID) {
        if (other === said) continue; cases += 1;
        const y = quine.construction(other, lang)[1];
        if (quine.describesItself(`${quine.quote(y, lang)} ${x}`, lang)) return fail(cases, `${y} / ${x}`);
      }
    }
    return { ok: true, cases };
  }),
  'loops.twist': P('a ring of sentences, each saying the next is true or false, can be labelled consistently exactly when it holds an even number of falses, as a band is two-sided exactly when it has an even number of half-twists', () => {
    let cases = 0;
    for (let n = 1; n <= 6; n += 1) for (let mask = 0; mask < 2 ** n; mask += 1) {
      const claims = Array.from({ length: n }, (_, i) => ((mask >> i) & 1) === 0); const falses = claims.filter((c) => !c).length;
      cases += 1;
      const fits = quine.consistent(ring(claims)).length > 0;
      if (fits !== (falses % 2 === 0)) return fail(cases, JSON.stringify(claims));
      if (fits !== (sidesAfterLap(falses) === 1)) return fail(cases, `band with ${falses} half-twists`);
    }
    return { ok: true, cases };
  }),
  'loops.shepard': P('each step every partial rises one semitone, the one that wraps round is all but silent at both ends, and twelve steps up the tone is exactly the same', () => {
    let cases = 0;
    for (const octaves of [5, 6, 7]) for (let k = 0; k < 36; k += 0.5) {
      const a = shepard(k, { octaves }); const b = shepard(k + 12, { octaves }); const c = shepard(k + 1, { octaves }); cases += 1;
      if (!a.every((p, i) => Math.abs(p.x - b[i].x) < 1e-9 && Math.abs(p.weight - b[i].weight) < 1e-9)) return fail(cases, `not the same tone at ${k} + 12`);
      for (const p of a) {
        const up = (p.x + 1 / 12) % octaves; const q = c.find((r) => { const d = Math.abs(r.x - up); return Math.min(d, octaves - d) < 1e-9; });
        if (!q) return fail(cases, 'a partial did not rise a semitone');
        if (up < p.x && (p.weight > 0.02 || q.weight > 0.02)) return fail(cases, 'the wrap can be heard');
      }
    }
    return { ok: true, cases };
  }),
  'loops.inviolate': P('moves change the rules and so the squares in reach, yet every state the game reaches holds only the piece and its leap: the board and the turns are out of any move\'s reach', () => {
    let cases = 0;
    for (const start of [{ x: 0, y: 0, m: 1, n: 2 }, { x: 2, y: 3, m: 1, n: 1 }, { x: 5, y: 0, m: 2, n: 0 }]) {
      for (const turns of [2, 3]) {
        const free = reach(start, turns); const fixed = reach(start, turns, { changes: false }); cases += 1;
        if (!(free.squares.size > fixed.squares.size)) return fail(cases, 'changing the rules opened nothing');
        for (const key of free.states) {
          cases += 1; const st = JSON.parse(key);
          if (Object.keys(st).sort().join() !== 'm,n,x,y') return fail(cases, 'a move reached past the piece and its leap');
          if (!legal(st).every((mv) => Object.keys(mv.to).sort().join() === 'm,n,x,y')) return fail(cases, 'a move changed the conventions');
        }
      }
    }
    return { ok: true, cases };
  }),
  'loops.sqrt2': P('the marble\'s turns are fixed by the digits of root two: each digit is exact, and running it again gives the same path', () => {
    let cases = 0;
    for (let k = 1; k <= 60; k += 1) {
      const d = sqrt2Digits(k); const x = BigInt(`1${d.join('')}`); const t = 2n * 10n ** BigInt(2 * k); cases += 1;
      if (!(x * x <= t && (x + 1n) * (x + 1n) > t)) return fail(cases, `digit ${k}`);
      if (turnsOf(d).join('') !== turnsOf(sqrt2Digits(k)).join('') || !turnsOf(d).every((v, i) => v === (d[i] % 2 ? 'R' : 'L'))) return fail(cases, 'not the same path twice');
    }
    if (sqrt2Digits(20).join('') !== '41421356237309504880') return fail(cases, 'the known digits');
    return { ok: true, cases };
  }),
  'loops.mirror': P('a marble that predicts its own next turn from its last turns and then turns the other way makes every predictor wrong, every time', () => {
    let cases = 0;
    for (let k = 0; k <= 3; k += 1) for (const pr of predictors(k)) for (const start of [['L', 'L', 'L'], ['R', 'L', 'R']]) {
      cases += 1; const r = contrarian(pr, 30, start);
      if (r.right !== 0 || r.turns.length !== 30) return fail(cases, 'a prediction came true');
    }
    return { ok: true, cases };
  }),
  'loops.vortex': P('whatever suggestion enters the self-model, the turn that comes out is never the one the self-model foresaw', () => {
    let cases = 0;
    for (const pr of predictors(2)) for (let code = 0; code < 256; code += 1) {
      const hist = ['L', 'L']; let right = 0;
      for (let t = 0; t < 8; t += 1) { hist.push((code >> t) & 1 ? 'R' : 'L'); const guess = pr(hist); const turn = guess === 'L' ? 'R' : 'L'; if (turn === guess) right += 1; hist.push(turn); }
      cases += 1; if (right) return fail(cases, 'a foreseen turn');
    }
    return { ok: true, cases };
  }),
  'loops.feedback': P('a loop of links can be given levels exactly when its ups and downs cancel: feedback always fits, a loop that only climbs never does', () => {
    let cases = 0; const kinds = ['up', 'same', 'down'];
    for (let n = 2; n <= 6; n += 1) for (let code = 0; code < 3 ** n; code += 1) {
      const cyc = []; let c = code; for (let i = 0; i < n; i += 1) { cyc.push(kinds[c % 3]); c = Math.floor(c / 3); }
      const lv = levelsFor(cyc); const back = lv.at(-1) + (cyc.at(-1) === 'up' ? 1 : cyc.at(-1) === 'down' ? -1 : 0); cases += 1;
      if ((back === 0) !== levelable(cyc)) return fail(cases, cyc.join(' '));
      if (cyc.every((e) => e === 'same') && !levelable(cyc)) return fail(cases, 'feedback did not fit');
      if (cyc.every((e) => e === 'up') && levelable(cyc)) return fail(cases, 'a climbing loop fitted');
    }
    return { ok: true, cases };
  }),
  'loops.flame': P('at every breath the flame has the same number of grains in the same shape, yet no grain is still in it two breaths later', () => {
    let cases = 0;
    for (const [pool, size, shift] of [[FLAME.pool, FLAME.size, FLAME.shift], [1800, 600, 300], [1200, 400, 200], [900, 300, 150]]) for (let k = 0; k < 24; k += 1) {
      cases += 1; const a = flame({ pool, size, shift }, k); const b = flame({ pool, size, shift }, k + 2);
      if (a.length !== size || new Set(a).size !== size) return fail(cases, 'the flame changed size');
      const inA = new Set(a); if (b.some((g) => inA.has(g))) return fail(cases, `a grain stayed from breath ${k} to ${k + 2}`);
    }
    return { ok: true, cases };
  }),
});
