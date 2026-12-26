// rf17 · Waves, Fourier analysis and filters: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf17-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf17', 'Signals are sums of sinusoids, and a linear filter changes only how loud each one is.',
  'strings and pipes sound and add; a stencil slides over a row; a fence folds fine stripes into coarse ones', [
    G('Fibre', A('violin string', 'a pure sinusoid'), A('loom', 'woven stripes, a grating'), A('harp', 'strings tuned to a harmonic series')),
    G('Tools', A('tuning fork', 'two near tones that beat'), A('organ pipe', 'one harmonic adding to the sum'), A('bell', 'one bin of the discrete transform')),
    G('Building', A('stencil', 'the windows of a receptive field'), A('picket fence', 'samples taken at a fixed spacing'), A('wagon wheel', 'spokes that seem to turn backwards')),
    G('Earth and mercury', A('mercury', 'the filter output under the stencil'), A('chalk', 'traces of waveforms'), A('mosaic', 'cone dots sampling the image')),
  ], [
    C('sinusoids and beats', 'violin string', 'thread', 'rf17:strings',
      ['sinusoids and beats', 'a violin string and two tuning forks', 'rf17.strings', 'The string is squeezed against a fret that clips its motion (a nonlinearity): new harmonics appear that the input never had.']),
    C('the Fourier series', 'organ pipe', 'brass', 'rf17:pipes',
      ['the Fourier series', 'organ pipes building a square wave', 'rf17.pipes', 'With 199 harmonics the ear is as tall as with 49: adding terms does not remove the overshoot, only narrows it.']),
    C('convolution and band-pass', 'stencil', 'brass', 'rf17:stencil',
      ['convolution and band-pass', 'a stencil sliding over a row, mercury columns below', 'rf17.stencil', 'A curved edge and a bright noise speck are slid under it: the stencil answers the speck as strongly as an edge, since a linear filter cannot tell them apart.']),
    C('the DFT', 'bell', 'brass', 'rf17d1:bells',
      ['the DFT', 'a row of tuned bells under one blow', 'rf17d1.bells', 'A tone that does not fit the window makes neighbouring bells ring too (leakage): the bells smear a single frequency.']),
    C('aliasing', 'picket fence', 'iron', 'rf17d2:fence',
      ['aliasing', 'a striped banner behind an iron picket fence', 'rf17d2.fence', 'The banner is replaced by a tone of 400, 600, 800 Hz on strings: no fence or filter shows energy at 200 Hz, yet 200 Hz is heard; linear analysis alone misses it.']),
  ]);
