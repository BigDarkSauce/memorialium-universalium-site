/**
 * Deep dive w02d1 of Grossberg's works (book gw), "Toward each other" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w02): why the two shares of a
 * link move toward each other in the dark, and why with a light on the memory share turns at most once. A derivation with its premises.
 * Study: phase3/p1967a.md D, p1968a.md A, B, D, p1968e.md A, C, D. Things: ./w02-d1-sets.js; numbers: ./w02-d1-values.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w02-d1-sets.js';
import * as V from './w02-d1-values.js';
import { D1 as PROOFS } from './w02-dives-rigor.js';

export { SETS, PROOFS };
/** What each caption is about: t the thing (whole in a phone's frame), f a line of pure formula or of whose claim. */
export const MARK = Object.freeze({ who: 'ttttt', why: 'tttttf', dark: 'ttttt', turn: 'tttttt', limit: 'tttff' });
export const PLAY = Object.freeze({
  id: 'w02d1',
  title: 'Toward each other',
  scenes: [
    sc({ id: 'who', title: 'Two walkers and a post', model: badge('our path: a place on it is a share'), beats: [
      'A path from nought to one. The tall walker: a cell\'s share of activity.',
      'The small walker: the share of memory its link holds.',
      { say: 'The post: this cell\'s share of the picture. It never moves.', concept: 'the taught share is fixed' },
      'One cord joins the walkers; one joins the tall walker to the post.',
      'No cord joins the small one to the post: memory follows activity only.',
    ] }),
    sc({ id: 'why', title: 'Why only these pulls', model: badge('our runs: one pull at a time'), beats: [
      { say: 'All these cells fade at one rate. So fading moves no share.', concept: 'why decay cancels in a share' },
      'Let this one fade faster, and its share sinks: the premise matters.',
      'A signal is dealt out by memory shares: it draws X toward y.',
      'Light is dealt out by picture shares: it draws X toward the post.',
      'The link learns from this cell\'s activity: y is drawn toward X.',
      'Divide by the totals, and only these three pulls are left.',
    ] }),
    sc({ id: 'dark', title: 'The light is off', model: badge('our runs of the ratio law, without lag'), beats: [
      'Light off: the post\'s cord lies slack. Only the cord between them pulls.',
      { say: 'Each goes toward the other: one only up the path, one only down.', concept: 'opposite senses' },
      'The gap shrinks by a share of itself, so neither passes the other.',
      'If the sender was never active, no cord pulls: both stand for ever.',
      `A speck is enough, but slow: after 600 units the gap is ${V.N.speck}.`,
    ] }),
    sc({ id: 'turn', title: 'At most one turn', model: badge('our runs, light and cue steady'), beats: [
      'Light on. The tall walker stands between the small one and the post.',
      'The small one walks after it and never turns.',
      'Now start the tall one outside, on the far side of the small one.',
      'The small one first goes back to meet it.',
      { say: 'The tall one passes it toward the post, and the small one turns.', concept: 'the one turn' },
      'Between the two it cannot get out again: one turn at most.',
    ] }),
    sc({ id: 'limit', title: 'Where the walk ends', model: badge('our runs, light and cue steady, then off'), beats: [
      'Keep light and signal going, bounded, never thinning: both draw up to the post.',
      `Stop after eight units: they meet at ${V.N.short}, short of the post at ${V.N.post}.`,
      `After thirty-two units they meet at ${V.N.long}: longer practice, a nearer miss.`,
      'One line of the printed proof claims too much: the light\'s total grows slower.',
      'With our repair the theorem stands: it is enough that the total is endless.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The derivation in our own words, from our study of S. Grossberg\'s papers: PNAS 57 (1967), Theorems 2 and 3, stated without proof; Bulletin of the AMS 74 (1968), pp. 95 to 99, announced; Journal of Mathematical Analysis and Applications 21 (1968), pp. 643 to 669, proved. Open sources: Replicator equation, Exponential smoothing, Trail blazing and Milestone (Wikipedia, CC BY-SA 4.0); L. Moreau, IEEE Transactions on Automatic Control 50 (2005), 169 (abstract).',
  href: 'https://en.wikipedia.org/wiki/Replicator_equation',
  note: 'Ours: the path, the walkers and the cords, all constants and runs (no lag between sender and receiver), the run with a decay of its own, the measured growth and the repair of the last step. The author\'s: the share equations, the theorems and the argument of the signs.',
});
export const ANCHORS = Group('A path with a post', Anchor('walker', 'a share, at its place between nought and one'), Anchor('post', 'the taught share, which nothing moves'), Anchor('cord', 'a pull of the law, as strong as it is long'), Anchor('milestone', 'the ends of the scale: nothing and all'));
export const CAST = Object.freeze([
  part('a share and its place', 'walker', 'wood', 'turn', 'X is pulled by memory and light, y by X alone, each in proportion to the distance', 'a tall and a small wooden walking figure on a path staked in tenths', 'w02d1.turn', 'Walkers choose their way; a share only yields to its pulls.'),
  part('the taught share', 'post', 'wood', 'who', 'theta stays while the light goes up and down', 'an oak post with its number on a board, set beside the path', 'w02d1.limit', 'A post is one place for one cell; another receiver has a post of its own.'),
  part('a pull', 'cord', 'thread', 'dark', 'the gap shrinks at the rate A + C times the gap', 'a taut cord between the walkers; the post\'s cord lies slack in the dark', 'w02d1.dark', 'A cord pulls both ends alike; A and C differ, and both walkers have their own pace.'),
  part('the scale of shares', 'milestone', 'stone', 'limit', 'a share lies between nought and one, and so does every place where the walkers meet', 'three numbered stones, with a stake at every tenth between them', 'w02d1.limit', 'A real path goes on behind its last stone; a share cannot pass one.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
