// c04 · Feeling's first circuits: conditioning and the gated dipole: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c04-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c04', 'Opponent feelings come from a pair of channels whose transmitters tire with use; a change in input, not its level, drives the rested channel to rebound.',
  'two cisterns feeding two opposed wheels, each draining while it works', [
    G('Water', A('cistern', 'a habituative transmitter: drains with use, refills slowly'), A('water wheel', 'the gated signal turns as the store pours'), A('canal', 'a lock that lets a cue act only when the drive admits it')),
    G('Weights', A('balance', 'fear and relief as opposed pans'), A('sand', 'a curved tray of generalisation: the peak shifts away'), A('seesaw', 'two opponent sides: one rises exactly as the other falls')),
    G('Fire and air', A('lantern', 'cues kept alight in short-term memory after they end'), A('gust', 'the disconfirming moment that resets the shelf'), A('spark', 'a cue that arrives just before the meal')),
    G('Acoustics and home', A('bell', 'the conditioned cue struck before the meal'), A('honey', 'the meal itself, the unconditioned reward'), A('bellows', 'the arousal pedal of a pump organ: too little or too much starves the note')),
    G('Time', A('hourglass', 'a slow refill that sets how long relief lasts')),
  ], [
    C('the habituative transmitter gate', 'cistern', 'water', 'c04:twin-cisterns',
      ['the habituative transmitter gate', 'two water reservoirs feeding two mills that push against each other', 'c04.twin-cisterns', 'A caption: water is conserved but transmitter is made and destroyed; the spring is labelled "production", the drain "inactivation", and the mills are shown without flywheels.']),
    C('opponent ON and OFF channels', 'water wheel', 'water', 'c04:twin-cisterns',
      ['the ON and OFF channels, whose gated outputs are subtracted', 'two wheels turned by their own cisterns, pushing against one shaft', 'c04.twin-cisterns-opponent', 'Wheels keep spinning by momentum; the channels have none, so the shaft turns back the instant the gated signals cross.']),
    C('an antagonistic rebound', 'balance', 'brass', 'c04:relief',
      ['an antagonistic rebound', 'a balance scale with fear and relief pans', 'c04.relief', 'A caption: the overshoot here is inertia only for the picture; the real cause, a fatigued transmitter in the fear channel, is promised for the gated dipole scene (an arrow to it).']),
    C('blocking and unblocking', 'lantern', 'fire', 'c04:blocking',
      ['blocking and unblocking', 'lanterns on a shelf and a gust of wind', 'c04.blocking', 'A caption: the gust only resets and searches; which cue wins is decided by matching against the new outcome; an arrow from the outcome window to the light lantern marks that second step.']),
    C('the Inverted U of arousal', 'bellows', 'brass', 'c04:inverted-u',
      ['the Inverted U of arousal', 'a pump organ with a bellows pedal', 'c04.inverted-u', 'A caption: overarousal reduces gain by depleting transmitter; the hiss sound is replaced by a visibly narrowed bellows outlet to mark division rather than noise.']),
    C('peak shift by normalisation', 'sand', 'sand', 'c04d1:peak-shift',
      ['peak shift by normalisation', 'sand on a curved tray', 'c04d1.peak-shift', 'A caption: the network conserves activity only approximately; a few grains are shown spilling to mark the approximation.']),
  ]);
