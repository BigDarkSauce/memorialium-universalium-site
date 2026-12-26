// c01 · Why a mind is hard to see: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c01-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c01', 'A brain never sees the world directly; it lights up what its learned expectations confirm, and only those lit states are conscious.',
  'two flames that light a lantern only when they meet', [
    G('Fire and light', A('lantern', 'a state lit only while the flame from below and the flame from above meet'), A('ember', 'raw input glowing on the floor, not yet seen'), A('shadow', 'the amodal: completed but never lit')),
    G('Water and maps', A('ink', 'two maps of one valley drawn in different inks: brain and mind'), A('tide', 'the world changing under a map that must stay stable'), A('map', 'a survey that is useful only while it stays true')),
    G('Earth', A('clay', 'fast learning that hardens only where it is pressed'), A('stone', 'old memories that new learning must not erase')),
    G('Acoustics', A('bell', 'six kinds of resonance hang as six bells, unlabelled ones in the cellar'), A('tuning fork', 'a resonance sings the feature it is struck with')),
    G('Instruments', A('compass', 'two surveyors with different instruments: complementary streams'), A('bead', 'line ends threaded in the dark on a thread no one sees')),
    G('Architecture', A('staircase', 'a spiral through the tower: the order of the book'), A('window', 'what introspection shows is a pane, not the machinery behind it')),
  ], [
    C('brain and mind, two descriptions of one system', 'ink', 'ink', 'c01:gap',
      ['brain and mind, two descriptions of one system', 'two maps of one valley drawn in different inks', 'c01.gap', 'A caption over the valley in the middle notes that the book claims the right map is produced by the left, so the shared valley is a teaching device; the middle valley fades to show there is no third thing.']),
    C('an illusion that cannot be told from reality from inside', 'shadow', 'shadow', 'c01:illusion',
      ['an illusion that cannot be told from reality from inside', 'a thread drawn through beads in the dark', 'c01.illusion', 'A caption warns that recognition is not a feeling of touch; the tremor of the thread is drawn in a neutral grey with the label "recognised, not seen".']),
    C('learning without forgetting', 'clay', 'chalk', 'c01:clay',
      ['learning without forgetting', 'a sculptor\'s clay that hardens where it is pressed', 'c01.clay', 'A caption notes no sculptor exists in the brain; the sculptor\'s hands fade into a mesh of arrows (matching and reset).']),
    C('a conscious, resonant state', 'lantern', 'fire', 'c01:lanterns',
      ['a conscious, resonant state', 'lanterns that light only when two flames meet', 'c01.lanterns', 'The visitor figure is shown as a dotted outline that dissolves, with a caption that no inner viewer exists: the glow itself is the proposed state.']),
    C('complementary streams', 'compass', 'brass', 'c01:surveyors',
      ['complementary streams', 'two surveyors with different instruments', 'c01.surveyors', 'A caption: streams exchange signals continuously, not notes at stations; dotted threads between the surveyors pulse continuously to mark this.']),
    C('the six conscious resonances', 'bell', 'brass', 'c01:bells',
      ['the six conscious resonances', 'six bells in a tower with unlabeled bells in the cellar', 'c01.bells', 'A caption: no listener is needed; the square is shown empty, and the label notes the ringing itself is the proposed experience.']),
  ]);
