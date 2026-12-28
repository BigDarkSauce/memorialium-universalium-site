// w02 · Bells of a stopped tower: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w02-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w02', 'A common factor cancels: what fades at one rate loses its size and keeps its proportions.',
  'sleeves of wax that shrink together under bells that keep their chord', [
    G('Bells', A('bell', 'an answer that can be loud or faint'), A('chime', 'several answers heard as one'), A('echo', 'the same shape, smaller')),
    G('Levers and wires', A('lever', 'one push that reaches many'), A('wire', 'a link that carries the push'), A('rope', 'a link with weather of its own')),
    G('Wax and rain', A('wax', 'takes the measure of the blows and wears away'), A('rain', 'fading that may fall on one rope alone')),
    G('Pictures in stone', A('mosaic', 'parts that stay the same in any light'), A('tile', 'one countable part'), A('tower', 'what stands still while nobody calls')),
    G('Light', A('sunlight', 'a size that rises and falls for all parts together'), A('dawn', 'little light, the same picture')),
  ], [
    C('one sender of many links', 'lever', 'wood', 'w02:tower',
      ['one pull reaches every bell at once: one cell that sends to many', 'a wooden baton, a crank and one wire hitched to four clappers', 'w02.lever', 'In a carillon every bell has a lever of its own; here one lever plays the whole chord.']),
    C('a still pattern', 'mosaic', 'stone', 'w02:mosaic',
      ['a colour\'s part of the tiles is its part of the pattern; the light on all of them is the size', 'twenty stone tiles in four colours', 'w02.mosaic', 'Tiles lie next to each other; the law knows no neighbours and would learn them shuffled as well.']),
    C('the traces', 'wax', 'wax', 'w02:stop',
      ['the length of a sleeve is the size of its trace, its part of all the wax is the share', 'sleeves of wax on iron clappers, over a strip of four tiles', 'w02.wax', 'Wax is lost to the air or the floor; a trace only gets smaller, and nothing is found below it.']),
    C('the answer to a cue', 'bell', 'brass', 'w02:pull',
      ['the wider the ring round a bell, the stronger that receiver answers', 'four bells bolted to a beam, with rings of sound', 'w02.bell', 'Bells differ in pitch, and that is how we hear a chord; receivers differ only in how strongly they answer.']),
  ]);
