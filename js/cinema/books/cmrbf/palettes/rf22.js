// rf22 · The eye: optics, retina and receptive fields: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf22-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf22', 'The eye samples a broken, moving image and sends contrast, not a picture.',
  'light grains through glass settle on wax and tile', [
    G('Optics', A('camera obscura', 'the eyeball throwing an image'), A('lens', 'the cornea and lens bending light'), A('screen', 'the retina receiving the image'), A('stained glass window', 'an image broken by veins and a hole'), A('sun', 'a light source that jumps as the eye jumps'), A('floor', 'the picture the light lays down, like the retina\'s image'), A('vessel', 'a blood vessel lying in front of the receptors')),
    G('Earth', A('mosaic', 'the lattice of cones'), A('tile', 'one single cone of the lattice'), A('sombrero', 'a centre-surround field shape'), A('trench', 'the surround around the centre')),
    G('Water', A('rain gauge', 'a cone counting photons'), A('funnel', 'catching light of any colour alike'), A('collar', 'adaptation sliding the working range'), A('trough', 'many receptors drained into one channel')),
    G('Tools', A('balance', 'the net response of the cell')),
  ], [
    C('the image-forming eye', 'camera obscura', 'glass', 'rf22:obscura',
      ['the image-forming eye', 'a camera obscura with a lens', 'rf22.obscura', 'A chalk silhouette of a little viewer appears at the back of the room and is crossed out: there is no one to look at the image.']),
    C('sampling and acuity', 'mosaic', 'stone', 'rf22:mosaic',
      ['sampling and acuity', 'a mosaic of tiles under a striped cloth', 'rf22.mosaic', 'A lens blur pass is drawn over the cloth before the tiles: in the real eye optics remove most aliasing, which the bare mosaic hides.']),
    C('the ganglion cell', 'sombrero', 'sand', 'rf22:sombrero',
      ['the ganglion cell', 'a sombrero mound weighed on a balance', 'rf22.sombrero', 'A chalk minus sign is painted into the moat: real sand cannot weigh less than nothing, the analogy needs negative weight.']),
    C('univariance and adaptation', 'rain gauge', 'water', 'rf22d1:funnels',
      ['univariance and adaptation', 'rain gauge funnels with sliding collars', 'rf22d1.funnels', 'A chalk note under the single funnel: it cannot tell red rain from strong rain; only the three together can.']),
    C('the broken image', 'stained glass window', 'glass', 'rf22d2:window',
      ['the broken image', 'a stained glass window with a missing pane', 'rf22d2.window', 'The empty pane follows the viewer\'s head as it moves, unlike a real window: the blind spot travels with the eye.']),
  ]);
