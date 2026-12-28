// w08 · All at once: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w08-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w08', 'If speed grows with length and learning shrinks with width, neither distance nor size of a path shows in what arrives.',
  'water let out by one gate runs to basins near and far and falls into all of them in one splash', [
    G('Waterworks', A('canal', 'length and speed decide when water comes'), A('sluice gate', 'lets through width times opening'), A('aqueduct', 'carries water far on a slope'), A('basin', 'shows the moment the water arrives'), A('trough', 'holds back water for all at once')),
    G('Vessels', A('jar', 'shows a share as a height'), A('fountain', 'many jets fed from one source'), A('tap', 'opened as far as it was taught')),
    G('Strings', A('loom', 'many threads side by side at one tension'), A('thread', 'one long path among many'), A('harp', 'strings of many lengths in one frame'), A('wire', 'one line that crosses every string')),
    G('Sounds', A('bell', 'rings when the runner comes in'), A('organ pipe', 'its length decides its answer')),
  ], [
    C('a path to one receiver', 'canal', 'stone', 'w08:gate',
      ['the time a signal needs is the length of its path over its speed', 'five stone channels, one arch under each unit of length, wet as far as the water has come', 'w08.canal', 'Water needs a slope and slows down; a nerve signal is made anew all along its way.']),
    C('what a path has learned', 'sluice gate', 'iron', 'w08:divide',
      ['a path passes its width times what it has learned', 'an iron plate over a channel: water let through is the width times the opening', 'w08.sluice', 'Real water also runs faster under a small opening; here only the area counts.']),
    C('one part of the picture', 'jar', 'glass', 'w08:picture',
      ['the share that comes through against the share that is wanted', 'a glass jar filled to its share, with a brass ring where it should stand', 'w08.jar', 'A jar keeps what it gets; a cell forgets.']),
    C('many arrival times', 'loom', 'thread', 'w08:many',
      ['fibres of many lengths, each as fast as it is long, pass one place at many moments', 'ten threads of length 1 to 10, a bead on each, a wire across them all', 'w08.loom', 'A bead stays whole; a signal may fail on the way.']),
  ]);
