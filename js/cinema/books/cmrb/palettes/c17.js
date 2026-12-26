// c17 · Working memory, numbers and chunks: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c17-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c17', 'Order is stored as relative size: each new item takes a slice and every old item keeps the same share of what it had, so the code never forces relearning.',
  'a cake re-sliced as each guest arrives, each old slice shrinking by the same factor', [
    G('Wax and fire', A('candle', 'candles of different heights lit by a sweeping draught: competitive queuing'), A('wax', 'nesting bowls filled by drips: masking fields'), A('bonfire', 'two bonfires competing for the same logs: word against word')),
    G('Glass and water', A('jar', 'water levels in connected jars on a shared tray: LTM invariance'), A('stencil', 'laid over a dusty window: the future restoring the past'), A('dust', 'the noise that covers the missing sound')),
    G('Home', A('honey', 'the glaze of a cake re-sliced as each guest arrives'), A('cake', 'slices that must sum to one whole'), A('spice rack', 'numbered drawers per spice: item, order and rank'), A('bowl', 'nesting bowls of every size: chunks of every length')),
    G('Earth', A('stepping stones', 'the spans: seven stones and four'), A('sand', 'poured onto a sloped trough: the number line'), A('trough', 'the sloped channel that holds the number line')),
  ], [
    C('competitive queuing read-out', 'candle', 'wax', 'c17:candles',
      ['competitive queuing read-out', 'candles of different heights in a row lit by a sweeping draught', 'c17.candles', 'Late in a long list the last candles grow taller than middle ones (bow), and a sign notes heights are held by mutual support, not by burning.']),
    C('LTM invariance', 'jar', 'water', 'c17:jars',
      ['LTM invariance', 'water levels in connected glass jars on a shared tray', 'c17.jars', 'Arrows of mutual inhibition between jars replace the tilted tray: the scaling is done by competition.']),
    C('primacy, recency and bow', 'honey', 'honey', 'c17:cake',
      ['primacy, recency and bow', 'a cake re-sliced as each guest arrives', 'c17.cake', 'A sixth guest given a bigger share (u_i large) shows von Restorff; cake swapped for interacting cells in the network version.']),
    C('masking fields', 'bowl', 'wax', 'c17:bowls',
      ['masking fields', 'nesting bowls of wax filled by drips', 'c17.bowls', 'A growth time-lapse shows bowls enlarging during development until drips no longer overflow them easily (self-similar growth).']),
    C('phonemic restoration', 'stencil', 'glass', 'c17:stencil',
      ['phonemic restoration', 'a stencil laid over a dusty window', 'c17.stencil', 'Clean glass panel stays blank under any stencil.']),
  ]);
