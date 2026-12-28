// w05 · Five walkers in the snow: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). Each cast part names the scene it plays in, what maps to what, the proof in the film's rigor file
// (../episodes/w05-rigor.js PROOFS) and where the likeness ends.
import { A, G, C, P } from './kit.js';

export default P('w05', 'A mean can move where nobody moves so, and stand still while everything inside it changes.',
  'five tracks in snow under a sheet of glass', [
    G('Snow', A('snow', 'a ground that keeps every step'), A('footprints', 'one trial, kept'), A('snowball', 'a blow that arrives later than it was thrown'), A('path', 'the whole story of one walker')),
    G('Wood', A('chess pieces', 'figures that stand or leap, one square or another'), A('plank', 'a way across by small steps'), A('fence', 'what hides the rest of the row')),
    G('Glass', A('pane', 'a surface that shows one number and not its makers'), A('window', 'a view of a single place'), A('jar', 'a part of a whole that is shared out')),
    G('Metal', A('balance', 'a total, blind to its parts'), A('lantern', 'one place that brightens and dims'), A('gauge', 'one reading at a time')),
  ], [
    C('the average curve', 'pane', 'glass', 'w05:slope',
      ['each print on the glass is the mean of the five places under it, after every second trial', 'a sheet of glass in a wooden frame behind the field, with prints of gold', 'w05.pane', 'A real sheet of glass would show the field behind it; a mean shows nothing of what it was made from.']),
    C('a single learner', 'footprints', 'snow', 'w05:five',
      ['one pair of prints is one trial: on the near bank not yet known, on the far bank known, and nothing between', 'five tracks pressed in two banks of snow with a ditch between them', 'w05.track', 'A track shows every step; of a real learner one sees only answers, and a lucky guess looks like knowing.']),
    C('the five who learn', 'chess pieces', 'wood', 'w05:five',
      ['each figure stands, then leaps once at a trial of its own; to trade trials changes the figures and not the slope', 'five figures turned in wood, each in its own colour', 'w05.crowds', 'A turned figure jumps when we say so; why a learner gets it at one trial and not another is not told here.']),
    C('a mean that cannot see learning', 'balance', 'brass', 'w05:scale',
      ['the pan holds the whole answer, so the beam stays level however the four jars share it', 'a beam balance: four jars in one pan, one weight in the other', 'w05.scale', 'The balance weighs one total; the mean here is of a test that dies away, taken at its highest moment.']),
    C('one place watched alone', 'lantern', 'brass', 'w05:window',
      ['the last lamp dims when a snowball from a lamp farther back lands, which looks like its own doing', 'a row of oil lamps on posts, seen first through one window in a wall', 'w05.window', 'A snowball lands once and melts; a brake in the model is a graded signal that lasts as long as its sender\'s.']),
  ]);
