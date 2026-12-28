// w01 · Four ways to wear a rope: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). Each cast part names the scene it plays in, what maps to what, the proof in the film's rigor file
// (../episodes/w01-rigor.js PROOFS, id w01.<scene>) and where the likeness ends.
import { A, G, C, P } from './kit.js';

export default P('w01', 'At a link there are four moments: one writes and three may erase, and a forgetting law is a choice among the three.',
  'cords laid by two hands and washed away by rain', [
    G('Rope', A('rope bridge', 'a link that joins two banks'), A('cord', 'one twentieth of what a lesson left'), A('strand', 'a thin part of a thicker whole'), A('knot', 'a join that holds two ends')),
    G('Water', A('rain', 'wear that falls only in its own moment'), A('pail', 'a weight that is shut, half open or open'), A('cloud', 'weather that comes and goes'), A('river', 'the gap the link must cross')),
    G('Wood', A('post', 'an end of the link, busy or idle'), A('beam', 'what the three pails hang from'), A('plank', 'a floor counted piece by piece')),
    G('Time', A('hourglass', 'time that wears a memory'), A('sluice gate', 'a signal that lets time run'), A('sundial', 'time that runs unasked')),
    G('Stone', A('slate', 'the loss written term by term'), A('gauge', 'how much of the floor is left')),
  ], [
    C('the trace of a link', 'rope bridge', 'thread', 'w01:bridge',
      ['the trace is how much of the floor is laid: full, twenty cords, is what eight lessons left', 'a rope bridge with a floor of grass cords', 'w01.bridge', 'A bridge carries whoever walks; a trace only makes the signal that crosses it stronger or weaker.']),
    C('the two cells', 'post', 'wood', 'w01:moments',
      ['a hand that pulls down is an active cell: left the sender, right the receiver', 'carved hands on ropes that run over the bridge\'s posts', 'w01.moments', 'A hand is up or down by choice; an activity rises and decays by its own law, one lag later at the far end.']),
    C('the three weights of forgetting', 'pail', 'brass', 'w01:pails',
      ['an open pail is a weight of one; it rains only in its own moment: right alone, left alone, nobody', 'three brass pails hung from a beam over the bridge', 'w01.pails', 'Rain wears the same amount each hour; the law takes the same share of what is left.']),
    C('a gated memory', 'hourglass', 'glass', 'w01:clocks',
      ['the clock is the time that wears the trace: one always runs, the other only while the sender holds its gate open', 'two sand clocks, one with a gate at its neck', 'w01.clocks', 'Sand runs evenly to the last grain; a trace fades by shares and never quite ends.']),
  ]);
