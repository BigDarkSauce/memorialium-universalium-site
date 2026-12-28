/**
 * Film w16 of Grossberg's works (book gw), "Three crusts on one reef stone": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 6.2. The narration is our own words; every number in a caption is computed
 * (./w16-values.js) from js/core/gw/rivals.js. The law, May and Leonard 1975: x1' = x1 (1 - x1 - alpha x2 - beta x3), and round the ring.
 *
 *   pairs    three stones, three duels: 1 covers 2, 2 covers 3, 3 covers 1
 *   stone    all three on one stone: the lead goes 1, 3, 2, 1
 *   edge     1 has nearly all; of two equal specks the one that covers 1 grows
 *   rates    the same in numbers: 1 less alpha is left, 1 less beta is owed
 *   order    the lead runs against the arrows
 *   printed  the papers' order, the one line it comes from, and what stands
 *   reigns   every reign as a strip of sand
 *   shaft    crust 2 sinks at one rate and climbs at another
 *   factor   each reign over the one before tends to (beta - 1)/(1 - alpha)
 *   even     with alpha + beta = 2 the strips are equal
 *   choose   the hold: a screw on crust 1; name the next leader
 *   tested   what is proved, what is run, what is a picture
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w16-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({
  pairs: { look: [0, -1.3, 0.5], width: 9.4, elev: 44 }, stone: { look: [0, -1.35, 0.78], width: 8.2, elev: 46 }, rates: { look: [0, -0.75, 0], width: 7.6, elev: 14 },
  order: { look: [0, -1.5, 0.45], width: 8.6, elev: 50 }, board: { look: [0, -0.8, 0], width: 7.4, elev: 8 }, strips: { look: [0.1, -1.5, 0.6], width: 7.8, elev: 48 }, shaft: { look: [0, -0.55, 0], width: 7.4, elev: 6 },
  cols: { look: [0, -0.8, 0], width: 7.6, elev: 5 },
  choose: { look: [0.9, -1.35, 0.78], width: 9, elev: 46 }, // the panel of the hold stands on the right: crust 3 and the screw stay clear of it
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ pairs: ph([0, -1.2, 0.3], 7.9), stone: ph([0, -1.2, 0], 5.9), choose: ph([0, -1.2, 0], 6.6), rates: ph([0, -0.6, 0], 5.3), order: ph([0, -1.3, 0.3], 5.6), board: ph([0, -0.5, 0], 5), strips: ph([-0.15, -1.4, 0.3], 5.8), shaft: ph([0, -0.3, 0], 5.3), cols: ph([0, -0.5, 0], 5.3) });
function camOf(n, view, look) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const keys = [];
  for (let i = 0; i < n; i += 1) { const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]]; keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: look }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: look }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view, at, ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: at, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, view, at) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n = V.num; const L = V.REIGNS.map(V.len); const Q = V.RATIOS.map((v) => n(v));

export const PLAY = Object.freeze({
  id: 'w16',
  title: 'Three crusts on one reef stone',
  scenes: [
    sc({ id: 'pairs', title: 'Three duels', view: VIEW.pairs, at: PH.pairs, model: badge('our picture; the law: May and Leonard, 1975'), beats: [
      B('Three reef stones. On each, two living crusts fight for room.'),
      B('On the first, crust 1 starts as a speck. It covers crust 2.'),
      B('On the second, 2 covers 3. On the third, 3 covers 1.'),
      B('Voters can make such a ring too: every choice loses to another one.', 'voting paradox'),
      B('So none is the strongest. What if all three share one stone?', 'ring of rivals'),
    ] }),
    sc({ id: 'stone', title: 'All on one stone', view: VIEW.stone, at: PH.stone, model: badge('our run: weights .5 and 2, start ours'), beats: [
      B(`Sizes at the start: crust 1 ${n(V.MAIN.start[0])}, crust 2 ${n(V.MAIN.start[1])}, crust 3 ${n(V.MAIN.start[2])}.`),
      B('1 leads, and 1 covers 2. Will 2 lead next? Watch.'),
      B('No. Crust 3 takes the lead.'),
      B('Then 2 takes it. And then 1 again.'),
      B('The leaders came as 1, 3, 2, 1. Why in that order?'),
    ] }),
    sc({ id: 'edge', title: 'At the leader\'s edge', view: VIEW.stone, at: PH.stone, model: badge('our run: 1 at .90, two specks at .05'), beats: [
      B('Let 1 have nearly all. Two equal specks are left: 2 and 3.'),
      B('1 covers 2. So at the edge of 1, speck 2 shrinks.'),
      B('But 3 covers 1. So at the edge of 1, speck 3 grows.'),
      B('So after a full reign, the one that covers the leader comes next.'),
    ] }),
    sc({ id: 'rates', title: 'The same in numbers', view: VIEW.rates, at: PH.rates, model: badge('growth of a speck, per unit of itself'), beats: [
      B('The room is 1. Alone on the stone, leader 1 fills it.'),
      B('On speck 3 the leader presses with alpha, .5: less than the room.'),
      B('What is left is 1 minus .5. So 3 grows, at rate .5.'),
      B('On speck 2 it presses with beta, 2: more than the room.'),
      B('The room is overdrawn by 2 minus 1. So 2 shrinks, at rate 1.'),
      B('The leader presses lightly on the one that covers it. That one follows.'),
    ] }),
    sc({ id: 'order', title: 'Against the arrows', view: VIEW.order, at: PH.order, model: badge('a diagram: each arrow says covers'), beats: [
      B('Set them in a ring. Every arrow says: covers.'),
      B('The brass marble is the lead. It lies on 1.'),
      B('It rolls to the one that covers 1. That is 3.'),
      B('From 3 it rolls to the one that covers 3. That is 2.'),
      B('And back to 1. The lead runs against the arrows: 1, 3, 2, 1.'),
    ] }),
    sc({ id: 'printed', title: 'What the papers print', view: VIEW.board, at: PH.board, model: badge('the slip is the paper\'s; the check is ours'), beats: [
      B('Three papers, of 1978, 1980 and 1988, print 1, 2, 3, 1.'),
      B('It goes back to one line: two growth rates are tied. Which passes?'),
      B('The difference of two weights decides. That line has them the wrong way round.'),
      B('Turned right, it is beta minus alpha: above zero. So 3 passes 1.'),
      B('The order is then 1, 3, 2, 1, as every run of ours shows.'),
      B('The theorem stands: a ring run backwards still has no last winner.', 'no lasting winner'),
    ] }),
    sc({ id: 'reigns', title: 'Every reign a strip', view: VIEW.strips, at: PH.strips, model: badge('our run: length of a strip is time'), beats: [
      B('Time each reign, from the first turn on. Lay it out in sand.'),
      B(`Crust 3 leads for ${L[0]}. Then 2 for ${L[1]}, then 1 for ${L[2]}.`),
      B(`Round again: ${L[3]}, ${L[4]} and ${L[5]}.`),
      B(`And again: ${L[6]}, then ${L[7]}.`),
      B('Every reign here lasts longer than the one before. Why?', 'lengthening reigns'),
    ] }),
    sc({ id: 'shaft', title: 'Down fast, up slowly', view: VIEW.shaft, at: PH.shaft, model: badge('our run; each rung: 1000 times smaller'), beats: [
      B('Follow crust 2, from the moment it loses the lead to 1.'),
      B('While 1 rules, 2 sinks at rate beta minus 1. That is 1.'),
      B('It falls past four rungs. Each is a thousand times smaller.'),
      B('Then 3 rules, and 2 climbs, at rate 1 minus alpha: only .5.'),
      B('It climbs half as fast as it sank, over nearly the same height.'),
      B('So 3 must rule about twice as long as 1 did.'),
    ] }),
    sc({ id: 'factor', title: 'The factor', view: VIEW.cols, at: PH.cols, model: badge('each column: a reign over the one before'), beats: [
      B('Divide each reign by the one before it. Stand up the results.'),
      B(`The first is ${Q[0]}. Then ${Q[1]}, ${Q[2]}, ${Q[3]}, and on upward.`),
      B('The brass rod is the rate of sinking over the rate of climbing.'),
      B('Beta minus 1, over 1 minus alpha: here 1 over .5, which is 2.'),
      B('No reign here is quite twice the last. They only come nearer to it.'),
    ] }),
    sc({ id: 'even', title: 'When the weights add to 2', view: VIEW.strips, at: PH.strips, model: badge('our run: weights .5 and 1.5'), beats: [
      B('Now let beta be 1.5. With alpha, .5, it adds up to 2.'),
      B('Sinking is at rate .5, climbing at rate .5. The factor is 1.'),
      B(`And every reign lasts ${V.len(V.EVEN.reigns[3])}. The strips are equal.`),
      B('One paper, of 1980, lets the rounds lengthen here too. They do not.'),
      B('They lengthen when the two weights add up to more than 2.'),
    ] }),
    sc({ id: 'choose', title: 'A screw on crust 1', view: VIEW.choose, at: PH.choose, model: { text: 'our hold: every setting is computed', up: 0.88 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Put a screw on crust 1. It multiplies all that holds 1 back.'),
      B('Before every turn, name the next leader. Say 0 for nobody.'),
      B('Your turn: set the screw, and name who follows.'),
      B('Between .5 and 2 the ring goes round. Beyond, one crust stays.'),
    ] }),
    sc({ id: 'tested', title: 'Proved, run, pictured', view: VIEW.board, at: PH.board, model: badge('what each word rests on'), beats: [
      B('What is proved, what have we only run, what is a picture?'),
      B('Proved in 1978, for uneven starts: the lead never stops changing hands.'),
      B('Run by us: the lengths. A run tests; it does not prove.'),
      B('A picture: real crusts are patches with edges. The law has no places.'),
      B('We do not claim that a real reef runs in this ring.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.stone, at: PH.stone, beats: [
      B('Figure: I watched the one I cover. I thought it would follow me.'),
      B('Ground: and I was growing at your other edge.'),
      B('Figure: so what comes after me is what I cannot cover.'),
      B('Ground: and it stays longer. Next: a net that must come to rest.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The theorem in our own words, from our study of S. Grossberg, Decisions, patterns, and oscillations in nonlinear competitive systems, Journal of Theoretical Biology 73 (1978), and of his papers of 1980 and 1988. The law is that of R. M. May and W. J. Leonard, Nonlinear aspects of competition between three species, SIAM Journal on Applied Mathematics 29 (1975). Open sources: A. Gaunersdorfer, Time averages for heteroclinic attractors, IIASA WP-91-11 (1991), for the lengths of the reigns; H. Barendregt and M. Thomas, arXiv 2111.05902 (2021), for the equal rounds at a sum of 2; Wikipedia, Condorcet paradox and Heteroclinic cycle (CC BY-SA 4.0); L. J. Walters and D. S. Wethey, Biological Bulletin 170 (1986), and D. K. A. Barnes and M. H. Dick, Biological Bulletin 199 (2000), for raised growing edges and overgrowth; Wikipedia, Bryozoa and Crustose (CC BY-SA 4.0), for how such crusts are built.',
  href: 'https://pure.iiasa.ac.at/3553/1/WP-91-011.pdf',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/rivals.js. Ours: the crusts and the stone, the weights .5 and 2, the starts, the hold. A leader here is the largest crust; the paper calls leader the one with the best rate of growth. Both go round in the same order, at slightly different moments. The factor is a limit, reached by no early reign. The order printed as 1, 2, 3, 1 is a slip of sign in one line; the theorem does not rest on it. Real crusts are patches with edges, they cannot shrink below one animal, and we do not claim that a reef runs in this way.',
});

export const CAST = Object.freeze([
  part('an activity', 'crust', 'chalk', 'stone', 'the part of the stone a crust covers is its activity at every moment of the run',
    'three lobed sheets with raised rims on a wet stone, whose areas are read from the law', 'w16.crust', 'The law has three numbers and no places; a real crust is a patch with edges.'),
  part('the next leader', 'rim', 'chalk', 'edge', 'of the two small rivals only the one that covers the leader grows at its edge',
    'the pale rim of crust 3 advancing over crust 1 while crust 1 closes over crust 2', 'w16.rim', 'On a real stone a crust must first touch its rival.'),
  part('a reign', 'sand', 'earth', 'reigns', 'each reign is longer than the one before, and tends to a fixed multiple of it',
    'strips of sand on the ground, each as long as its reign', 'w16.strip', 'The multiple is a limit; the early strips grow by less.'),
  part('the depth a rival sinks to', 'slate', 'stone', 'shaft', 'a rival sinks at beta minus 1 and climbs at 1 minus alpha',
    'a tall slate with rungs, down which a thread falls steeply and rises half as steeply', 'w16.shaft', 'Real numbers of animals cannot sink below one.'),
]);
