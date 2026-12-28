// w17 · The net that must come to rest: its metaphor palette (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 7; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w17-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w17', 'When every two rivals press on each other equally hard, one number of the whole can only fall, so the whole must settle.',
  'stones in a net rise and sink against each other until the cork that counts every cord once can fall no further', [
    G('A net in still water', A('net', 'many cords, one whole'), A('stone', 'one cell, hung at the height of its activity'), A('cord', 'one thing with two ends, equally strong at both'), A('knot', 'a condition: untied, the net does not hold'), A('stream', 'runs one way only')),
    G('Under water', A('pebble', 'worn round by what it rubs against'), A('sand', 'where a stone that lost its share lies nearly down')),
    G('A gauge', A('cork', 'shows one number of the whole net'), A('glass', 'the tube the cork sinks in'), A('gauge', 'its brass ring marks the lowest the cork has been')),
    G('Counting', A('slate', 'the ledger where each cord is counted once'), A('bead', 'one net among 24'), A('rod', 'a whole line of rest states')),
  ], [
    C('an activity', 'stone', 'stone', 'w17:release',
      ['the height of a stone is the activity of its cell at every moment of the run', 'four worn stones lashed into a hand-knotted net that rise and sink with the law', 'w17.height', 'A real stone sinks by its weight; an activity has none.']),
    C('the falling number', 'cork', 'wood', 'w17:number',
      ['one number of the whole net falls as long as the net moves, and never rises', 'a cork in a glass tube that sinks while single stones rise and sink', 'w17.cork', 'With unequal strengths the same number may rise.']),
    C('a pair of rivals', 'cord', 'thread', 'w17:count',
      ['one count of a cord serves both its ends', 'a cord of two twisted strands between two stones, and its count on a slate', 'w17.squares', 'A cord pulls its two ends together; rivals press each other down.']),
    C('a one-way link', 'stream', 'water', 'w17:ring',
      ['one-way strengths let the number rise, and the ring never rests', 'drops running from stone to stone round a ring while the cork climbs again', 'w17.ring', 'Many nets with unequal strengths rest all the same.']),
  ]);
