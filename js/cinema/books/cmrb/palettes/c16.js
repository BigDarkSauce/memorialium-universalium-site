// c16 · Reaching, hearing and speaking: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c16-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c16', 'Plans are made in targets and differences, not forces: a difference vector multiplied by one GO signal moves every joint together, and the same design serves looking, reaching and speaking.',
  'a yoke that pulls sledges of different distance home at once', [
    G('Tools', A('bow', 'an archer\'s notch: target minus present position'), A('yoke', 'one pull for every sledge: one GO signal for all joints'), A('pulley', 'rope-and-pulley muscles under an iron plan rod')),
    G('Fluids', A('honey', 'poured from a ladle whose tilt grows: the velocity profile'), A('delta', 'two auditory streams parting from one sound')),
    G('Fibres and weather', A('thread', 'pulled through a snowdrift: the continuity illusion'), A('snow', 'the noise that hides the thread without cutting it'), A('rope', 'a tug-of-war between two ears: interaural differences')),
    G('Vessels', A('sieve', 'holes at harmonic spacing: pitch'), A('bell', 'a sound source known by its partials')),
    G('Organic', A('skeleton', 'joints moved together by one plan'), A('breath', 'the voice the same design moves')),
  ], [
    C('the difference vector', 'bow', 'brass', 'c16:bow',
      ['the difference vector', 'an archer\'s bow and arrow notch', 'c16.bow', 'At contact the wire drops slack and the scene dims (no resonance glow), contrasted with a small inset of a What-stream bell that rings louder at a match.']),
    C('synergy, synchrony and speed', 'yoke', 'root', 'c16:yoke',
      ['synergy, synchrony and speed', 'a team of oxen on one yoke pulling sledges of different distance', 'c16.yoke', 'A ghost yoke appears and is struck out: there is no physical coupling, only the shared drum speed, labelled as a signal.']),
    C('the continuity illusion', 'thread', 'thread', 'c16:continuity',
      ['the continuity illusion', 'a thread pulled through a snowdrift', 'c16.continuity', 'In row 1 the thread inside the snow is drawn as selected snow grains turning gold (selection from noise), not a pre-existing thread.']),
    C('harmonic sieve for pitch', 'sieve', 'glass', 'c16:harmonic-sieve',
      ['harmonic sieve for pitch', 'a sieve with holes at harmonic spacing', 'c16.harmonic-sieve', 'The sieve hole pattern slowly reshapes over many trials and a top-down lid clamps it when stable: learned and ART-stabilized, not fixed.']),
    C('stream-shroud resonance', 'rope', 'thread', 'c16:tug-of-war',
      ['stream-shroud resonance', 'a tug-of-war rope between two ears', 'c16.tug-of-war', 'A grid map fades in and is crossed out: no map, only the rope\'s balance.']),
  ]);
