/**
 * Episode 7 of the GEB cinema, "The propositional calculus": the screenplay (pure data). Truth is water: a true sentence
 * is a full iron basin, a false one is dry. Iron gates in stone channels join sentences with and, or and not; a channel from
 * P down to Q is detachment; a match lights a fantasy that leaves an if-then; two stone dominoes turn an if-then round; a
 * brass balance weighs the cases a string is true in against all the cases (the station's palette, js/cinema/palettes.js).
 * Words are original; every row, flow, derivation and weighing is computed (ep07-rigor.js, js/core/geb/logic.js).
 *
 * Shot keys (ep07-forms.js): pool, basins, gates:0..3, wff, strings:0..2, detach:0|1, fantasy, fantasy:out, nested, nested:out,
 *   contra, chain, weigh:0..2, explode:0|1.
 */
import { build } from '../../core/cinema/timeline.js';
import { phoned } from './ep06-play.js'; // a phone frame per scene, on the film's own camera path

const FRONT = (z = 10.4, y = 1.6, x = 0, look = 0.5) => ({ pos: [x, y, z], look: [0, look, 0] });

/** The screenplay before its phone keys are added (deep dives take their scenes from it). */
export const RAW = Object.freeze({
  id: 'ep07',
  title: 'The propositional calculus',
  scenes: [
    {
      id: 'basins', dur: 16, title: 'True and false',
      beats: [
        { at: 0.6, say: 'Two sentences, P and Q. Each is either true or false.' },
        { at: 5.4, say: 'Picture each as a basin: full when true, dry when false.' },
        { at: 10.6, say: 'Two basins can be filled in four ways.' },
      ],
      camera: [{ at: 0, pos: [0, 6.5, 13], look: [0, -1.2, 0], span: 8.5 }, { at: 6, ...FRONT(9.0, 2.6, 0, 0.3), span: 7 }, { at: 16, ...FRONT(8.6, 2.8, 0.4, 0.3), span: 7 }],
      phone: [[0, [0, 0.6, 0], 6.4]],
      shots: [{ at: 0, key: 'pool', dur: 0 }, { at: 0.4, key: 'basins', dur: 4.5, stagger: 0.6, lift: 1.2 }],
    },
    {
      id: 'gates', dur: 22, title: 'And, or, not',
      beats: [
        { at: 0.4, say: 'Join sentences with and, or and not.' },
        { at: 5.0, say: 'And: two gates in a row. Water passes only if both are up.' },
        { at: 10.6, say: 'Or: two gates side by side. Either one lets it through.' },
        { at: 16.0, say: 'Not: a latch that drops exactly when P is up.' },
      ],
      camera: [{ at: 3, pos: [-2.2, 3.2, 9.4], look: [0.0, 0.4, 0], span: 9.0 }, { at: 22, pos: [-1.8, 3.6, 9.0], look: [0.0, 0.4, 0], span: 9.0 }],
      phone: [[0, [0.1, 0.7, 0], 8.6]],
      shots: [{ at: 0.4, key: 'gates:0', dur: 4.5, stagger: 0.6, lift: 0.9 }, { at: 7.6, key: 'gates:1', dur: 1.4, stagger: 0.2 }, { at: 11.0, key: 'gates:2', dur: 1.4, stagger: 0.2 }, { at: 14.2, key: 'gates:3', dur: 1.4, stagger: 0.2 }],
    },
    {
      id: 'wff', dur: 20, title: 'Well-formed strings',
      beats: [
        { at: 0.4, say: 'In symbols, sentences become strings: <P∧Q>, ~P, <P⊃Q>.' },
        { at: 5.6, say: 'Strings grow from atoms by four rules: ~x, <x∧y>, <x∨y>, <x⊃y>.' },
        { at: 11.0, say: 'Run the rules backwards to the atoms: a sure test of form.' },
        { at: 16.0, say: 'So <P> and <P∧Q∧R> are not strings of the system.' },
      ],
      camera: [{ at: 3, ...FRONT(9.4, 1.4, 0, 0.9), span: 7.6 }, { at: 20, ...FRONT(9.0, 1.6, 0.3, 0.9), span: 7.6 }],
      phone: [[0, [0, 0.8, 0], 6.4]],
      shots: [{ at: 0.4, key: 'wff', dur: 4, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'strings', dur: 20, title: 'Rules, no axioms',
      beats: [
        { at: 0.4, say: 'This system has no axioms at all, only rules.' },
        { at: 5.2, say: 'Joining makes <P∧Q> from P and Q. Separation splits it again.' },
        { at: 10.6, say: 'A double tilde may be dropped, or added, anywhere.' },
        { at: 15.2, say: 'Strings with rules like these make the propositional calculus.', concept: 'propositional calculus' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 1.2, 0, 0.8), span: 8 }, { at: 20, ...FRONT(9.2, 1.0, -0.3, 0.8), span: 8 }],
      phone: [[0, [0, 1.0, 0], 7.6]],
      shots: [{ at: 0.4, key: 'strings:0', dur: 3.5, stagger: 0.5, lift: 0.8 }, { at: 5.4, key: 'strings:1', dur: 2.2, stagger: 0.3, lift: 0.6 }, { at: 9.8, key: 'strings:2', dur: 2.2, stagger: 0.3, lift: 0.6 }],
    },
    {
      id: 'fantasy', dur: 22, title: 'The fantasy',
      beats: [
        { at: 0.4, say: 'Strike a match, and suppose <P∧Q>, just to see.' },
        { at: 6.0, say: 'In its light, split off P and Q, then join <Q∧P>.' },
        { at: 12.0, say: 'The match burns out. What survives is an if-then.' },
        { at: 17.0, say: 'Suppose, derive, step back out: the fantasy rule.', concept: 'fantasy rule' },
      ],
      camera: [{ at: 3, ...FRONT(9.8, 1.4, -0.4, 0.6), span: 9 }, { at: 22, ...FRONT(9.4, 1.3, 0.2, 0.6), span: 9 }],
      phone: [[0, [0, 0.6, 0], 7.8]],
      shots: [{ at: 0.4, key: 'fantasy', dur: 4, stagger: 0.5, lift: 0.8 }, { at: 12.4, key: 'fantasy:out', dur: 2.5, stagger: 0.5, lift: -0.3 }],
    },
    {
      id: 'nested', dur: 22, title: 'Fantasies within fantasies',
      beats: [
        { at: 0.4, say: 'Fantasies nest: a match struck inside another\'s light.' },
        { at: 5.8, say: 'Lines may be carried inward: P enters the inner light.' },
        { at: 11.4, say: 'Nothing comes out but the if-then: <Q⊃<P∧Q>>.' },
        { at: 16.8, say: 'Then the outer one closes: <P⊃<Q⊃<P∧Q>>>.' },
      ],
      camera: [{ at: 3, ...FRONT(9.8, 1.4, -0.4, 0.5), span: 9.2 }, { at: 22, ...FRONT(9.4, 1.5, 0.3, 0.5), span: 9.2 }],
      phone: [[0, [-0.6, 0.8, 0], 7.8]],
      shots: [{ at: 0.4, key: 'nested', dur: 4, stagger: 0.5, lift: 0.8 }, { at: 14.4, key: 'nested:out', dur: 2.4, stagger: 0.5, lift: -0.3 }],
    },
    {
      id: 'detach', dur: 18, title: 'Detachment',
      beats: [
        { at: 0.4, say: 'Suppose we have P, and we also have <P⊃Q>.' },
        { at: 5.0, say: 'P is a full basin. <P⊃Q> is a pipe from P to Q.' },
        { at: 9.8, say: 'Water runs down, and Q fills: write Q.' },
        { at: 13.8, say: 'From x and <x⊃y>, write y. This rule is detachment.', concept: 'detachment' },
      ],
      math: { at: 10.4, text: 'P ,  <P⊃Q>   ⟶   Q' },
      camera: [{ at: 3, ...FRONT(9.8, 2.0, 0, 0.3), span: 9.4 }, { at: 18, ...FRONT(9.4, 2.2, 0.5, 0.3), span: 9.4 }],
      phone: [[0, [-0.1, 0.5, 0], 7.4]],
      shots: [{ at: 0.4, key: 'detach:0', dur: 4, stagger: 0.5, lift: 0.8 }, { at: 7.8, key: 'detach:1', dur: 2.6, stagger: 0.9, lift: 0.2 }],
    },
    {
      id: 'contra', dur: 20, title: 'The contrapositive',
      beats: [
        { at: 0.4, say: '<P⊃Q>: two dominoes; if the first falls, so does the second.' },
        { at: 5.6, say: 'Stand them up again, and find the second one standing.' },
        { at: 10.4, say: 'Then the first never fell either: <~Q⊃~P>.' },
        { at: 15.2, say: 'This if-then turned round is the contrapositive.', concept: 'contrapositive' },
      ],
      math: { at: 11.0, text: '<P⊃Q>   ⟶   <~Q⊃~P>' },
      camera: [{ at: 1, pos: [4.4, 1.9, 6.4], look: [-0.1, 0.0, 0], span: 6.2 }, { at: 20, pos: [3.8, 2.2, 6.8], look: [-0.1, 0.0, 0], span: 6.2 }],
      phone: [[0, [-0.1, 0.4, 0], 6.0]],
      shots: [{ at: 0.4, key: 'contra', dur: 1.6, stagger: 0.3, lift: 0.5 }],
    },
    {
      id: 'chain', dur: 26, title: 'Stepping stones',
      beats: [
        { at: 0.4, say: 'Your turn: derive <P∨~P> with nothing but the rules.' },
        { at: 5.4, say: 'Rules step from theorem to theorem, like stones across a creek.' },
        { at: 10.8, say: '<P⊃~~P>, contrapositive, double tilde, switcheroo: <P∨~P>.' },
        { at: 16.2, say: 'Put any sentence for P: P or not P stays true.' },
        { at: 21.0, say: 'Each step is pure typography; nobody inside knows the meaning.' },
      ],
      hold: { at: 4.6, id: 'derive' },
      camera: [{ at: 2, pos: [0, 1.6, 9.4], look: [0, -1.2, 0], span: 9.2 }, { at: 26, pos: [0.6, 2.0, 9.0], look: [0, -1.2, 0], span: 9.2 }],
      phone: [[0, [0, -1.7, 0], 8.6]],
      shots: [{ at: 0.4, key: 'chain', dur: 3.6, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'weigh', dur: 26, title: 'Weighing',
      beats: [
        { at: 0.4, say: 'Weigh a string: in one pan, the cases where it is true.' },
        { at: 5.0, say: 'In the other pan, all four cases.' },
        { at: 9.0, say: '<P⊃Q> holds in three of four: the beam tips.' },
        { at: 13.6, say: '<P∨~P> holds in all four: a tautology.', concept: 'tautology' },
        { at: 18.8, say: 'Yet P alone tips, and so does ~P: neither is a theorem.' },
        { at: 22.6, say: 'Weighing decides any string: the theorems are the tautologies.' },
      ],
      camera: [{ at: 3, pos: [0, 1.4, 10.0], look: [0, 0.2, 0], span: 8 }, { at: 26, pos: [-0.8, 1.6, 9.6], look: [0, 0.2, 0], span: 8 }],
      phone: [[0, [0, 0.6, 0], 7.0]],
      shots: [{ at: 0.4, key: 'weigh:0', dur: 4, stagger: 0.5, lift: 0.7 }, { at: 13.4, key: 'weigh:1', dur: 0 }, { at: 18.6, key: 'weigh:2', dur: 0 }],
    },
    {
      id: 'explode', dur: 20, title: 'From a contradiction',
      beats: [
        { at: 0.4, say: 'Suppose <P∧~P>: P and not P at once.' },
        { at: 5.0, say: 'The rules then yield any string at all: Q, ~Q, R ...' },
        { at: 10.4, say: 'A contradiction floods every basin: anything follows from it.' },
        { at: 15.4, say: 'A mind would mend the clash; this calculus cannot contain it.' },
      ],
      math: { at: 10.8, text: '<<P∧~P>⊃Q>' },
      camera: [{ at: 3, ...FRONT(9.6, 1.8, 0, 0.3), span: 8.6 }, { at: 20, ...FRONT(9.2, 2.0, 0.3, 0.3), span: 8.6 }],
      phone: [[0, [0, 0.5, 0], 7.6]],
      shots: [{ at: 0.4, key: 'explode:0', dur: 4, stagger: 0.5, lift: 0.8 }, { at: 7.0, key: 'explode:1', dur: 2.6, stagger: 0.8, lift: 0.2 }],
    },
    {
      id: 'coda', dur: 18, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'Then write your rule of detachment down as a string.' },
        { at: 5.6, who: 'Ground', say: 'I can. But using that string needs the rule again.' },
        { at: 11.4, say: 'Next: numbers written as strings, with rules of their own.' },
      ],
      camera: [{ at: 3, ...FRONT(9.0, 2.4, 0, 0.3), span: 7.5 }, { at: 18, pos: [0, 6.5, 13], look: [0, -1.2, 0], span: 9 }],
      phone: [[0, [0, 0.6, 0], 6.4]],
      shots: [{ at: 0.4, key: 'basins', dur: 3.6, stagger: 0.5, lift: 0.8 }, { at: 14.6, key: 'pool', dur: 3.0, stagger: 0.6, lift: -0.4 }],
    },
  ],
});

export const PLAY = Object.freeze(phoned(RAW));

/** The interactive beat: the learner derives <P∨~P> (ep07-hold.js); states are derivations as JSON. */
export const HOLD = Object.freeze({ id: 'derive', start: '', goal: '<P∨~P>', maxMoves: 14 });

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Propositional logic and Modus ponens, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Propositional_calculus',
  note: 'Captions and dialogue are original; every row, flow, derivation and weighing on screen is computed, and the derivations are checked rule by rule.',
});

const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('and, or, not', 'gate', 'iron', 'gates', 'and needs both parts true, or needs either, not turns true to false', 'water passes two raised gates in a row, or either of two side by side; a latch drops when P rises', 'propcalc.gates',
    'a real gate can stand half open; a sentence is only ever true or false'),
  C('detachment', 'river', 'water', 'detach', 'from x and <x⊃y>, y', 'a full basin and an open channel from it fill the basin below', 'propcalc.detach',
    'water only runs downhill and can leak away; <x⊃y> says nothing of height and never loses truth'),
  C('the fantasy rule', 'match', 'fire', 'fantasy', 'what is derived from a supposition holds only inside it; outside remains <supposition⊃result>', 'what a struck match shows is seen only while it burns; afterwards one finding remains', 'propcalc.fantasy',
    'a match leaves ash and smoke behind; a fantasy leaves exactly one line, its if-then'),
  C('the contrapositive', 'domino', 'stone', 'contra', '<P⊃Q> holds exactly when <~Q⊃~P> does', 'if the first falling fells the second, a second still standing means the first never fell', 'propcalc.contra',
    'dominoes fall one after another in time; an if-then has no before and after'),
  C('a tautology', 'balance', 'brass', 'weigh', 'a string true in every row', 'the pan of true cases weighs as much as the pan of all cases', 'propcalc.balance',
    'a real balance weighs mass and can stick; here only the count of true cases matters, exactly'),
]);

/**
 * For the deep dives (ep07-dK.js): the episode's scene `id` with new beats. Its picture, camera and timing stay the
 * episode's own, so its bodies and labels do too; a dive never stops for the episode's interactive beat or its formula.
 */
export function sceneOf(id, beats, extra = {}) {
  const s = RAW.scenes.find((x) => x.id === id);
  if (!s) throw new RangeError(`no scene "${id}"`);
  const { hold, math, ...rest } = s; void hold; void math;
  return Object.freeze({ ...rest, beats, ...extra });
}
export const castOf = (...scenes) => CAST.filter((c) => scenes.includes(c.scene));
