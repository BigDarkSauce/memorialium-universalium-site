// rf26 · Brain systems: emotion, reward, timing and space: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf26-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf26', 'The brain is a set of specialised systems joined in loops, each with a computed job.',
  'water in canals and buckets, sand in hourglasses, iron gears turning', [
    G('Building and water', A('canal', 'the loop joining the systems'), A('tollgate', 'the thalamus relaying traffic'), A('bell', 'a neuromodulator broadcast to all'), A('bucket', 'passing surprise back along the chain'), A('fountain', 'the reward at the end'), A('sluice gate', 'a weighted gate the basal ganglia lift'), A('pulley', 'disinhibition lifting a weight off the gate')),
    G('Earth and glass', A('hourglass', 'one interval in a graded set'), A('wax tablet', 'the time marks recorded'), A('sand', 'a learned response heaped along time')),
    G('Tools and chalk', A('chalk', 'the stripes of a grid on the floor'), A('gear', 'a module with its own period'), A('milestone', 'a place marked along a walk'), A('tile', 'a crossing point counted on the floor')),
    G('House', A('pail', 'one vessel in the passing chain'), A('cistern', 'a store of transmitter drained by use'), A('lantern', 'an alarm lit when waiting ends')),
  ], [
    C('the systems', 'tollgate', 'stone', 'rf26:town',
      ['the systems', 'a town of workshops round a central canal lock', 'rf26.town', 'A chalk note: real systems share work and overlap; the town gives each one building only for memory.']),
    C('reward prediction', 'bucket', 'water', 'rf26:buckets',
      ['reward prediction', 'a bucket chain to a fountain', 'rf26.buckets', 'A chalk note: the dry fountain dip needs a clock that knows when water was due, which the buckets do not have (c20).']),
    C('the gate', 'sluice gate', 'iron', 'rf26:sluice',
      ['the gate', 'a weighted sluice gate with pulleys', 'rf26.sluice', 'A chalk note: real outputs are graded rates, not a weight on or off.']),
    C('timing', 'hourglass', 'sand', 'rf26d1:hourglasses',
      ['timing', 'graded hourglasses over wax tablets', 'rf26d1.hourglasses', 'A chalk note: our model\'s ratio is near constant, not exactly; the scalar law is a data fact (external).']),
    C('space', 'chalk', 'chalk', 'rf26d2:gears',
      ['space', 'chalk stripes on a stone floor and three gears', 'rf26d2.gears', 'A chalk note: real grid cells are learned and noisy; the gears line up exactly only because their teeth are whole numbers.']),
  ]);
