// w20 · Two brushes, one beat: its metaphor palette (docs/rebuild/grossberg-study/phase3/p2001a.md; checked by js/core/cinema/metaphor.js).
// The proofs are in ../episodes/w20-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w20', 'To give a larger part each time is to have less left.',
  'two ink brushes dab one strip to one beat and drink from a wet pad between; the one that gives the larger part runs low first', [
    G('Two brushes', A('brush', 'holds ink and gives a part of it at each touch'), A('hair', 'dark as far as the ink still reaches'), A('ferrule', 'the brass collar that binds the hair'), A('bamboo', 'the handle, held by one arm for both')),
    G('What feeds them', A('felt pad', 'gives more to the drier brush'), A('ink', 'given, left, brought back: nothing else happens to it')),
    G('The record', A('paper', 'keeps every dab in its order'), A('dab', 'as long as the ink that was given'), A('desk', 'slopes, so the dabs can be seen'), A('chalk', 'adds up what was given')),
    G('One beat', A('rail', 'carries both to and fro together'), A('roller', 'draws the paper on between two dabs')),
  ], [
    C('the store and the part that is given', 'brush', 'wood', 'w20:slow',
      ['each dab takes a fixed part of what is there, so the store falls by steps', 'two brushes with equal hair; the dark part shortens at each dab, more in the broad one', 'w20.give', 'A real brush gives by pressure and time, not an exact share of its ink.']),
    C('the recovery between pulses', 'felt pad', 'earth', 'w20:rule',
      ['what is missing shrinks by one factor in each pause', 'the hair darkens on the wet pad, more the drier it came', 'w20.refill', 'A synapse refills all the time; here all of it comes while the brush is on the pad.']),
    C('one response', 'ink', 'wax', 'w20:quick',
      ['the sixth response of the stronger synapse is the smaller one at quick beats', 'two dabs side by side in their lanes; the sixth broad one is the shorter at 23 a second', 'w20.cross', 'Real ink runs on in paper by its own law; the lane only makes the length readable.']),
    C('the whole burst', 'paper', 'chalk', 'w20:sums',
      ['the total given so far is never less for the larger part', 'the strip keeps every dab; two bars on the slate add them up', 'w20.total', 'What a cell makes of a burst depends also on how fast its own answer fades.']),
  ]);
