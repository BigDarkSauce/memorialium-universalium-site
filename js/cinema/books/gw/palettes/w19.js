// w19 · The cord that stretches as a whole: its metaphor palette (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w19-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w19', 'When something new comes in, all the past changes by one factor, so no order laid down is ever changed.',
  'a newcomer is let on at the end of a rubber cord, and the block draws or lets go the whole: every old gap changes by one factor', [
    G('A rubber cord', A('rubber cord', 'one pull everywhere, so one factor for every gap'), A('brass ring', 'crimped on, it keeps its place in the row'), A('name tag', 'which thing on the list it is'), A('spool', 'pays out the newcomer\'s own piece')),
    G('A frame', A('post', 'holds the start of the list'), A('hook', 'the end that never moves'), A('screw', 'sets how long the whole may be'), A('crank', 'moves the end a share of the open way'), A('rail', 'the block can only draw or let go')),
    G('A list to say', A('bread', 'one word among others'), A('salt', 'its neighbour, before or behind it')),
    G('Measuring', A('callipers', 'find the widest gap, which is said first'), A('slate', 'the gaps stood upright side by side'), A('peg', 'holds the cord as it was before')),
  ], [
    C('the list held in memory', 'rubber cord', 'thread', 'w19:factor',
      ['every older strength is multiplied by one common factor when something new comes in', 'a rubber cord whose old gaps all change by one factor as the block moves', 'w19.factor', 'A real cord stretches evenly only if it is alike everywhere and hangs free of the rings\' weight.']),
    C('one thing on the list', 'brass ring', 'brass', 'w19:proof',
      ['the order of two old things is never changed by what comes later', 'rings crimped to the cord, so that none can pass or near another on its own', 'w19.order', 'A ring cannot fade or be silenced; a thing said back is.']),
    C('how much the whole may hold', 'screw', 'iron', 'w19:rule',
      ['the length of the whole alone fixes the factor for the old', 'a long screw that moves the block a fifth of the open way to the stop', 'w19.whole', 'No screw is known in a brain; how cells find the factor is not said by these rules.']),
    C('the strengths of the list', 'slate', 'stone', 'w19:bow',
      ['with equal newcomers the lowest place is where the whole stops gaining more than one newcomer', 'the eight gaps stood upright on a slate, lowest at the third', 'w19.bow', 'The strips are drawn larger than the gaps; only their heights against each other count.']),
  ]);
