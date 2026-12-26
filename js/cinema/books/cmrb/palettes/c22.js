// c22 · A universal developmental code: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c22-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c22', 'A few laws, shunting cooperation and competition with three memories, recur from embryos to minds; a mind is a self-organising measuring device whose conscious states are resonances.',
  'tiles that cooperate and compete to make one mosaic at any size', [
    G('Acoustics', A('bell', 'many bells cast from one bronze: all resonances share one law'), A('tuning fork', 'a measuring instrument that answers only its own note')),
    G('Glass and clay', A('mosaic', 'a workshop where tiles cooperate and compete'), A('clay', 'the same stuff shaped into embryo or mind')),
    G('Fire', A('fire', 'fire and smoke on a dry hillside: activator and inhibitor'), A('smoke', 'the inhibitor that runs ahead of the flame'), A('campfire', 'slime mould centres pulsing at dusk')),
    G('Fibres and organic', A('rubber sheet', 'a flag kept in proportion as it stretches'), A('vine', 'climbing vines and sticky posts: the embryo\'s memory law'), A('trellis', 'posts that hold where the vine has been')),
    G('Tools', A('balance', 'a self-adjusting balance: the brain as a measuring device'), A('mirror', 'tools on one pan, a mirror on the other')),
    G('Organic forms', A('slime mould', 'single cells that gather into one body')),
  ], [
    C('one law for all resonances', 'bell', 'brass', 'c22:one-bronze',
      ['one law for all resonances', 'many bells tuned to one bronze', 'c22.one-bronze', 'Chip: neural resonance is mutual reinforcement of activity patterns, not sound.']),
    C('cooperation and competition in all cells', 'mosaic', 'glass', 'c22:mosaic-workshop',
      ['cooperation and competition in all cells', 'a mosaic workshop where tiles cooperate and compete', 'c22.mosaic-workshop', 'Chip: no artisan; tiles adjust themselves by local rules.']),
    C('reaction-diffusion versus shunting', 'fire', 'fire', 'c22:hillside-fire',
      ['reaction-diffusion versus shunting', 'fire and smoke on a dry hillside', 'c22.hillside-fire', 'Chip: fire can grow without limit, but cells are bounded, which shunting equations add.']),
    C('form invariant under growth', 'rubber sheet', 'ink', 'c22d2:french-flag',
      ['form invariant under growth', 'a flag on a stretching rubber sheet', 'c22d2.french-flag', 'Chip: the sheet is passive; real cells compute the ratio through shunting interactions.']),
    C('the brain as a measurement device', 'balance', 'brass', 'c22:balance',
      ['the brain as a measurement device', 'a self-adjusting balance', 'c22.balance', 'Chip: analogies to quantum physics are the author\'s open questions, not established links.']),
  ]);
