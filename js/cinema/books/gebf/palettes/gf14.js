// gf14 · Ackermann, unbounded search and partial functions: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf14-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf14', 'Unbounded search, and a function that outgrows every bounded loop.',
  'sand towers that run out of the frame, a lantern lost in a cave', [
    G('Granular', A('windmill', 'each row of mills iterates the row below'), A('sand', 'towers of grains piled past the frame'), A('hail', 'up and down until landing, or not')),
    G('Water', A('flood', 'one growth topping every other'), A('milestone', 'a marker post a function must top'), A('cloud', 'where a hailstone rises and falls')),
    G('Fire and shadow', A('lantern', 'a search that may never return'), A('cave', 'the unbounded space a search walks into'), A('tortoise', 'a search digging on with no end in sight')),
    G('Light and glass', A('film strip', 'a finished computation, frame by frame'), A('magnifying glass', 'checking one step of a strip is easy'), A('light table', 'the table every strip is laid on to be checked')),
    G('Tools', A('ratchet', 'a lexicographic measure that only moves down')),
  ], [
    C('Ackermann\'s rows', 'windmill', 'sand', 'gf14:towers',
      ['Ackermann\'s rows', 'terraced sand mills, each row driving the next', 'gf14.towers', 'Sand piles up smoothly while the values are whole numbers, and from row 4 on they are too large to pile at all: A(4, 1) leaves the frame; the work, 2432 calls for a value of 61, is counted beside in pebbles and a stack of plates.']),
    C('domination', 'flood', 'water', 'gf14:flood',
      ['domination', 'a flood rising over marker posts', 'gf14.flood', 'Caption: "a table of 44 cells is a check, not the proof"; the induction steps write themselves on a slate beside.']),
    C('the mu-operator', 'lantern', 'fire', 'gf14:cave',
      ['the mu-operator', 'a lantern carried into a cave', 'gf14.cave', 'A caption over the dark: "we stop filming at 1000; the search does not stop".']),
    C('Collatz', 'hail', 'ice', 'gf14d1:hail',
      ['Collatz', 'hailstones rising and falling in a cloud', 'gf14d1.hail', 'Real hail always falls once the updraft cannot hold it, and its layers come from drifting, not counted rises; whether every start comes down is the open question, and the starts nobody checked are drawn as fog.']),
    C('the normal form', 'film strip', 'light', 'gf14d2:filmstrip',
      ['the normal form', 'film strips checked on a light table', 'gf14d2.filmstrip', 'Caption: "checking a strip is bounded work; finding the strip is the search"; a pile of rejected strips grows.']),
  ]);
