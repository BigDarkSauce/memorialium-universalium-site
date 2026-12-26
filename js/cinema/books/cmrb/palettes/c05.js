// c05 · Constructing reality: boundaries, surfaces and painters: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c05-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c05', 'Boundaries are completed inward, oriented and blind to contrast sign, and are invisible; surfaces flow outward, unoriented and sensitive to contrast, and are seen only where boundaries close them.',
  'banks that hold and floods that fill', [
    G('Water and ink', A('ink', 'colour flowing through wet paper'), A('flood', 'surface filling-in spreads until something stops it'), A('dike', 'a boundary that blocks the flow without colouring it')),
    G('Fibres', A('rope bridge', 'a boundary strung inward between two posts'), A('rope', 'a line that holds only when pulled from both ends'), A('thread', 'a seam traced but not dyed')),
    G('Wax and stone', A('wax', 'lines drawn in wax keep ink inside wet paper'), A('stone', 'the inducers, solid marks that start a boundary'), A('chalk', 'seams that are seen but not lit')),
    G('Minerals', A('iron filings', 'groupings that emerge under many small magnets'), A('frost', 'fuzzy mist condensing into one sharp line')),
    G('Light and glass', A('lantern', 'a square that rises brighter than the floor'), A('glass', 'stacked trays: filling-in kept to one depth each'), A('starlight', 'returns over five decades of power still read as one picture')),
  ], [
    C('boundary completion', 'rope', 'thread', 'c05:completion',
      ['boundary completion', 'a rope bridge strung only between two posts', 'c05.completion', 'A caption notes that nobody strings the rope: cells with two-sided fields do it, as Chapter 4 shows; and real completion can bend gently.']),
    C('surface filling-in', 'ink', 'ink', 'c05:filling-in',
      ['surface filling-in', 'ink in wet paper held by wax lines', 'c05.filling-in', 'A card: the equation shown is the published model in our notation; real neurons do not move ink, and the wax here is computed by other cells.']),
    C('complementary consistency', 'dike', 'stone', 'c05:banks-and-flood',
      ['complementary consistency', 'riverbanks and flood water', 'c05.banks-and-flood', 'A card: the engineer in the image is a stand-in for automatic feedback from filled surfaces to boundaries.']),
    C('amodal boundaries', 'chalk', 'chalk', 'c05:amodal',
      ['amodal boundaries', 'chalk teeth with an invisible seam', 'c05.amodal', 'A card states that the glass pane is our marker; in the percept there is no pane, only the knowledge of an edge.']),
    C('emergent grouping', 'iron filings', 'iron', 'c05d2:new-geometry',
      ['emergent grouping', 'iron filings under a field of small bar magnets', 'c05d2.new-geometry', 'A card: a magnetic field would also act outward from a single magnet; perceptual grouping does not.']),
    C('depth-selective filling-in domains', 'glass', 'glass', 'c05:depth-webs',
      ['depth-selective filling-in domains', 'stacked glass trays catching honey', 'c05.depth-webs', 'A what-if: with a single tray having only the outer rim, honey pools flat; a card notes that depth here is a percept built by the brain, not a physical height.']),
  ]);
