/**
 * Film w04 of Grossberg's works (book gw), "The question that rewrites the answer": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w04); study: 10-WAVE1-SYNTHESIS.md. The narration is our own words; every number
 * in a caption is computed (./w04-values.js) from js/core/gw/recall.js and laws.js.
 *
 *   paw      a dog's print in wet clay: the lesson, five parts
 *   ask      a reed pressed into one toe; water wells up in all five; the toe is left wider
 *   again    the same question: the paw closes over, one round hole is left, the answer comes back there alone
 *   why      before and after: a question is one more input
 *   slow     two clays, asked twice, then eight times; asked for ever
 *   outside  the asker in a hole of its own: eight questions, the paw whole
 *   size     what eight questions leave of the size of one trace, by four laws
 *   rule     dug out against washed back
 *   choose   the hold: eight questions that leave the trace as large as it was
 *   brim     a threshold: the copies that were not asked stay whole
 *   baked    a performer that no longer learns, beside a wet tile
 *   people   recall in people: the asked grows, neighbours can shrink
 *   limits   what is run, what is proved
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, pose } from './w01-play.js';
import * as V from './w04-values.js';

export { T4, T5, pose };
const DEG = Math.PI / 180; const fr = (look, span) => Object.freeze({ look, span });
export const CX = -1.5;
export const VIEW = Object.freeze({
  one: { o: fr([CX, -1.35, 0.05], 5.7), ow: 9.0, oLook: [CX, -1.6, 0.5], elev: 48 * DEG },
  two: { o: fr([CX, -1.5, 0], 7.3), ow: 9.4, oLook: [CX, -1.7, 0.4], elev: 48 * DEG },
  heaps: { o: fr([CX, -1.5, 0.1], 5.4), ow: 9.2, oLook: [CX, -1.6, 0.5], elev: 42 * DEG },
});
function camOf(n, v) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(v.oLook, v.ow, v.elev);
  return T.flatMap((t, i) => [[i ? t + 1.2 : 0, -0.05], [i === n - 1 ? dur - 1.6 : T[i + 1] + 0.4, 0.05]].map(([at, dx]) => ({ at, ...p, pos: [p.pos[0] + dx, p.pos[1], p.pos[2]], phone: v.o })));
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, o.view) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const SZ = V.SIZES.map((s) => V.num(s.kept));

export const PLAY = Object.freeze({
  id: 'w04',
  title: 'The question that rewrites the answer',
  scenes: [
    sc({ id: 'paw', title: 'A paw in wet clay', view: VIEW.one, model: badge('our picture: a hollow\'s area is its part'), beats: [
      B('A dog stepped on a wet clay tile. Its paw is the lesson.'),
      B('Five hollows: one large pad, four small toes.'),
      B('The size of a hollow is its part of the memory.'),
      B('Every part keeps a copy of the whole paw. We draw one copy.'),
      B('The clay is still wet: old marks slowly fade.'),
    ] }),
    sc({ id: 'ask', title: 'The first question', view: VIEW.one, model: badge('our run: the first question, to one toe'), beats: [
      B('Press a reed into one toe. That is the question.'),
      B('Water wells up in every hollow. That is the answer.'),
      B('One toe was touched, and the whole paw answers.'),
      B('Now lift the reed, and look at that toe.'),
      B(`It has grown from ${V.num(V.PAW[4])} to ${V.num(V.after(V.fast, 1)[4])} of the memory.`),
    ] }),
    sc({ id: 'again', title: 'The same question again', view: VIEW.one, model: badge('our run: the second question, same toe'), beats: [
      B('Some time later, the same question to the same toe.'),
      B('While the reed is in, the paw closes over.'),
      B('One round hole is left: the mark of the reed.'),
      B('Now the water rises there, and hardly anywhere else.'),
      B('The question has rewritten the answer.'),
    ] }),
    sc({ id: 'why', title: 'A question is an input', view: VIEW.two, model: badge('our run: the lesson, and after two questions'), beats: [
      B('Left, the lesson. Right, the same tile after two questions.'),
      B('To the clay, a question is one more thing pressed in.', 'recall as input'),
      B('The old marks had faded. The mark of the reed was fresh.'),
      B('So the clay learned the question, as it once learned the paw.'),
    ] }),
    sc({ id: 'slow', title: 'Fast clay, slow clay', view: VIEW.two, model: badge('our runs: fading 1 left, fading 0.2 right'), beats: [
      B('Two clays. The right one fades five times more slowly.'),
      B('Two questions each. The slow clay still shows a bent paw.'),
      B(`After eight, the asked toe holds ${V.num(V.after(V.slow, 8)[4])} of it.`),
      B('Ask for ever, and only the question remains. That is proved.'),
    ] }),
    sc({ id: 'outside', title: 'Ask from outside', view: VIEW.one, model: badge('our run: the asker has a hole of its own'), beats: [
      B('Now give the asker a hole of its own, beside the paw.'),
      B('The reed goes in there. No toe is touched.'),
      B('All five hollows answer, each by its part.'),
      B('Eight questions later the paw is whole.'),
      B('Only the answer fell on the paw, and the answer is the paw.'),
    ] }),
    sc({ id: 'size', title: 'What asking costs', view: VIEW.one, model: badge('our runs: eight questions, four laws'), beats: [
      B('Shape is one thing. Now the size of a single trace.'),
      B('A brass ring shows how large each hollow was.'),
      B(`Asked eight times, two laws leave little: ${SZ[0]} and ${SZ[1]}.`, 'wear of a trace'),
      B(`Under the other two it has grown: ${SZ[2]} and ${SZ[3]}.`),
    ] }),
    sc({ id: 'rule', title: 'Two heaps of clay', view: VIEW.heaps, model: badge('our rule, for one trace that always fades'), beats: [
      B('Two forces act on a trace each time it is asked.'),
      B('Yellow heap: what the answer digs out anew.'),
      B('Grey heap: what fading washes back in.'),
      B('The larger heap decides: grow, or wear away.', 'written against washed out'),
    ] }),
    sc({ id: 'choose', title: 'Eight questions, no loss', view: VIEW.heaps, model: badge('our hold: one trace after eight questions'), hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: set the fading, the pause and the push.'),
      B('The hollow shows what eight questions leave.'),
      B('Make it end about as large as the ring.'),
      B('Asking need not wear a memory. It depends on the rates.'),
    ] }),
    sc({ id: 'brim', title: 'A brim for small water', view: VIEW.two, model: badge('our runs: a neighbour\'s copy, ten questions'), beats: [
      B('Another law, of 1969. Here is the copy a neighbour keeps.'),
      B('Without a brim, ten questions spoil that copy too.'),
      B('With a brim, small water stays in: the copy is whole.', 'signal threshold'),
      B('But the asked toe\'s own copy is still lost.'),
      B('This is our run, not a proof. With the paw\'s own law it failed.'),
    ] }),
    sc({ id: 'baked', title: 'Bake it', view: VIEW.two, model: badge('our runs: a baked tile, and a wet one'), beats: [
      B('Or bake the tile. No question can spoil it now.'),
      B('It still answers, but it can learn nothing new.', 'performer that no longer learns'),
      B('Beside it, a wet tile gets a new lesson: two toes.'),
      B('The baked paw keeps talking, and its ghost appears there.'),
      B('It is proved: one part that cannot learn misleads the rest.'),
    ] }),
    sc({ id: 'people', title: 'And people?', view: VIEW.two, model: badge('our run: slow clay, before and after'), beats: [
      B('People are not wet clay. For them, recall usually strengthens memory.'),
      B('But recalling some things can weaken their neighbours.'),
      B('Our slow clay looks alike: the asked toe grows, the others shrink.'),
      B('And a recalled memory can become open to change. Not always.'),
    ] }),
    sc({ id: 'limits', title: 'What we know, and how', view: VIEW.one, model: badge('our run: no fading at all, eight questions'), beats: [
      B('The sudden loss needs fading. Here nothing fades: the paw survives.'),
      B('The paper hoped that hearing its own answer would save a memory.'),
      B('Taken at its word, that saved none of our 72 machines.'),
      B('Our runs test a claim. Only a proof settles it.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.one, beats: [
      B('Figure: I asked it twice. Ground: and now it only says your question.'),
      B('Asking is a way of writing.'),
      B('Ask from outside, or let the clay fade slowly.'),
      B('Next: Five walkers in the snow.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The machine and its questions in our own words, from our study of S. Grossberg\'s papers of 1968 to 1971. Open sources: M. Racsmány and A. Keresztes, Initial retrieval shields against retrieval-induced forgetting (2015, CC BY), for recall that strengthens the recalled and can weaken its neighbours, unless everything was recalled first; S. Greving and T. Richter, Examining the testing effect in university teaching (2018, CC BY), for recall that usually helps people, but not for every kind of question; S. Kida, Function and mechanisms of memory destabilization and reconsolidation after retrieval (2020, open access), for recalled memories that are open to change under some conditions and not under others; C. K. Walth, a study of 152 Roman tiles with 420 prints (Heritage 8, 471, 2025, CC BY), for prints of dogs, cats, goats and people pressed into tiles while they dried and kept when they were fired.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4440349/',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/recall.js and laws.js. Ours: the paw, the clay, the reed, the heaps, the rule that weighs them, and all settings. The area of a hollow is its part of the whole, not its strength; the depth is only drawn. That one endless question leaves only itself, and that an asker outside the picture does no harm, is proved in the papers; the rest are runs. We claim no first. Where the likeness ends: real clay does not close by itself and does not answer, and no hollow in it knows of the others.',
});

export const CAST = Object.freeze([
  part('the shares of the traces', 'footprints', 'earth', 'paw', 'the area of each hollow is that spot\'s part of the memory',
    'a dog\'s print, one pad and four toes with pushed-up rims', 'w04.paw', 'Real clay does not close over by itself, and its hollows know nothing of one another.'),
  part('the question', 'reed', 'wood', 'again', 'pressing the reed into one toe twice leaves only the mark of the reed',
    'a cut reed with joints, pressed into the outer toe', 'w04.reed', 'A reed leaves its mark by force; in the machine the mark comes from two activities meeting.'),
  part('the answer', 'water', 'water', 'outside', 'the water in a hollow is that spot\'s part of the answer',
    'water that stands at one level in all five hollows', 'w04.water', 'Water in clay would seep in from the sides and stay; the answer passes in a moment.'),
  part('one spot\'s size before the questions', 'gauge', 'brass', 'size', 'a hollow inside its ring has worn, a hollow beyond its ring has grown',
    'four brass rings, each as large as the trace was', 'w04.gauge', 'The ring compares areas only; it does not say how a trace grew or shrank.'),
  part('a performer that no longer learns', 'tile', 'stone', 'baked', 'a baked tile keeps its picture and cannot take another',
    'a red fired tile beside a wet one', 'w04.tile', 'A fired tile lies still; the performer goes on sending its old picture to its neighbours.'),
]);
