/**
 * Foundations of Conscious Mind, Resonant Brain (cmrbf): our own programme, registered as a book of the palace
 * (docs/rebuild/cinema/04-BOOKS.md) so it gets boards, stations, films, notes and lessons by the same machinery as geb, cmrb
 * and gebf. Six boards and twenty-six stations climbing from functions, rates and accumulation through dynamics, thresholds,
 * chance and signals to the neuron and the senses, from the palace plan (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md sections
 * 2 and 4). Each station is a film rfNN (deep dives rfNNdK) and a lesson unit uN; its palette is ./cmrbf/palettes/rfNN.js.
 * Each station registers its own film in ./cmrbf/reg/rfNN.js (one file per builder, so parallel builders never share a
 * file): REG is null until the film is made, then { episode, load, told }; a made station names its episode and shows its
 * film. A station's `key` is its word in the plan (functions, derivative, ...), the name the plan's prerequisites and
 * cmrb's foundations links use.
 */
import { makeBook } from './kit.js';
import { PALACE as SHAPE } from '../../core/cinema/palaces/flow.js';
import { PALETTES as PAL } from './cmrbf/palettes.js';
import { REG as Rrf01 } from './cmrbf/reg/rf01.js';
import { REG as Rrf02 } from './cmrbf/reg/rf02.js';
import { REG as Rrf03 } from './cmrbf/reg/rf03.js';
import { REG as Rrf04 } from './cmrbf/reg/rf04.js';
import { REG as Rrf05 } from './cmrbf/reg/rf05.js';
import { REG as Rrf06 } from './cmrbf/reg/rf06.js';
import { REG as Rrf07 } from './cmrbf/reg/rf07.js';
import { REG as Rrf08 } from './cmrbf/reg/rf08.js';
import { REG as Rrf09 } from './cmrbf/reg/rf09.js';
import { REG as Rrf10 } from './cmrbf/reg/rf10.js';
import { REG as Rrf11 } from './cmrbf/reg/rf11.js';
import { REG as Rrf12 } from './cmrbf/reg/rf12.js';
import { REG as Rrf13 } from './cmrbf/reg/rf13.js';
import { REG as Rrf14 } from './cmrbf/reg/rf14.js';
import { REG as Rrf15 } from './cmrbf/reg/rf15.js';
import { REG as Rrf16 } from './cmrbf/reg/rf16.js';
import { REG as Rrf17 } from './cmrbf/reg/rf17.js';
import { REG as Rrf18 } from './cmrbf/reg/rf18.js';
import { REG as Rrf19 } from './cmrbf/reg/rf19.js';
import { REG as Rrf20 } from './cmrbf/reg/rf20.js';
import { REG as Rrf21 } from './cmrbf/reg/rf21.js';
import { REG as Rrf22 } from './cmrbf/reg/rf22.js';
import { REG as Rrf23 } from './cmrbf/reg/rf23.js';
import { REG as Rrf24 } from './cmrbf/reg/rf24.js';
import { REG as Rrf25 } from './cmrbf/reg/rf25.js';
import { REG as Rrf26 } from './cmrbf/reg/rf26.js';

const lesson = (id, title) => Object.freeze({ href: `./lesson.html?course=cmrbf&unit=u${Number(id.slice(2))}`, title });
const S = (id, board, key, title, blurb, concepts) => ({ id, board, key, title, blurb, lesson: lesson(id, title), concepts });

const BOARD_DEFS = [
  { id: 'rates', title: 'Change and accumulation', short: 'Change', tone: 'gold' },
  { id: 'dynamics', title: 'Vectors and dynamical systems', short: 'Dynamics', tone: 'light' },
  { id: 'nonlinear', title: 'Thresholds, rhythms, spreading and choice', short: 'Thresholds', tone: 'gold' },
  { id: 'signals', title: 'Chance, signals and perception', short: 'Chance', tone: 'light' },
  { id: 'neuron', title: 'The neuron and how it learns', short: 'Neuron', tone: 'gold' },
  { id: 'brain', title: 'Senses and brain systems', short: 'Senses', tone: 'light' },
];

const STATION_DEFS = [
  S('rf01', 'rates', 'functions', 'Functions and the shapes a brain uses', 'Six shapes, each a rule giving one output per input, are enough to build every cell in the book; which shape a cell uses decides what it remembers.', ['function', 'domain and range', 'composition', 'inverse', 'exponential', 'logarithm', 'power law', 'rectification', 'threshold', 'sigmoid', 'Hill exponent', 'Gaussian', 'difference of Gaussians']),
  S('rf02', 'rates', 'derivative', 'Rates of change: the derivative', 'A slope is a limit of chords; from it come peaks, bends and the proof that a moving dot of light glides only when its two flashes are close enough.', ['difference quotient', 'limit', 'derivative', 'tangent', 'power, product, quotient and chain rules', 'e and ln', 'relative rate', 'maximum and minimum', 'second derivative', 'inflection', 'Taylor polynomial', 'Newton\'s method']),
  S('rf03', 'rates', 'integral', 'Accumulation: the integral', 'Add up thin slices and an area appears; run the sum backwards and you get the rate; the same sum moves a hand, fades a flash and finds an edge.', ['Riemann sum', 'definite integral', 'antiderivative', 'fundamental theorem', 'improper integral', 'average value', 'position from velocity', 'synchrony', 'leaky integration', 'convolution', 'kernel']),
  S('rf04', 'rates', 'decay', 'First-order differential equations: approach and decay', 'A tap and a leak: every cell in the book is a cistern filling toward a level it never quite reaches, and the interesting ones refuse to add.', ['differential equation', 'equilibrium', 'exponential approach', 'time constant', 'half-time', 'uniqueness', 'separation of variables', 'integrating factor', 'superposition', 'shunting law', 'transmitter gate', 'overshoot and undershoot', 'separated time scales', 'quasi-steady state', 'gated steepest descent']),
  S('rf05', 'rates', 'numerics', 'Simulating change: Euler, Runge-Kutta and the stable step', 'A computer walks along the slope one stride at a time; walk carelessly and the numbers explode, walk with four compasses and they stay true.', ['Euler\'s method', 'local and global error', 'order of accuracy', 'Runge-Kutta 4', 'cost', 'stability of a step', 'stability limit', 'stiffness', 'implicit step', 'quasi-steady reduction', 'closed-form check', 'invariant', 'step halving', 'determinism', 'artefact']),
  S('rf06', 'dynamics', 'vectors', 'Vectors, dot products and normalisation', 'A pattern of activity is an arrow: its direction is what you see, its length is how bright the world happens to be.', ['vector', 'component', 'addition head to tail', 'scaling', 'L1, L2 and maximum norms', 'triangle inequality', 'dot product', 'angle', 'Cauchy-Schwarz', 'cosine similarity', 'normalisation', 'ratio invariance', 'fuzzy AND', 'projection', 'normal component', 'intersection of constraints', 'population vector']),
  S('rf07', 'dynamics', 'matrices', 'Matrices, linear maps and eigenvalues', 'Move two pins and the whole plane follows; a few directions refuse to turn, and they tell you what the map will do forever.', ['linear map', 'matrix columns', 'rotation, scaling, shear', 'composition', 'non-commutativity', 'determinant', 'inverse', '2-by-2 system', 'eigenvector', 'eigenvalue', 'characteristic polynomial', 'complex eigenvalues', 'diagonalisation', 'symmetric matrix', 'uniform and pattern modes']),
  S('rf08', 'dynamics', 'phase', 'Systems of equations and the phase plane', 'Two quantities that push each other trace a path in a plane, and where the paths can and cannot go is written in the arrows.', ['state', 'phase plane', 'vector field', 'trajectory', 'uniqueness', 'nullcline', 'equilibrium', 'basin', 'linear system', 'eigen-solution', 'trace-determinant plane', 'node', 'saddle', 'focus', 'centre', 'Jacobian', 'linearisation', 'Hartman-Grobman', 'separation of time scales']),
  S('rf09', 'dynamics', 'lyapunov', 'Energy, Lyapunov functions and the Cohen-Grossberg theorem', 'If some quantity can only go down, the network must come to rest; symmetry is what lets you build that quantity.', ['energy', 'damping', 'gradient system', 'Lyapunov function', 'level set', 'asymptotic stability', 'LaSalle\'s principle', 'content-addressable memory', 'outer-product storage', 'spurious memory', 'capacity', 'Cohen-Grossberg system', 'symmetric interaction', 'the Cohen-Grossberg function', 'heteroclinic cycle']),
  S('rf10', 'nonlinear', 'bifurcation', 'Bifurcations, thresholds and hysteresis', 'Turn a dial slowly and nothing changes, until at one exact value a hollow vanishes, a switch snaps, and the past starts to matter.', ['phase line', 'fixed point', 'linear stability', 'bifurcation diagram', 'saddle-node', 'transcritical', 'pitchfork', 'hysteresis', 'bistability', 'bottleneck', 'critical slowing', 'quenching threshold']),
  S('rf11', 'nonlinear', 'rhythm', 'Oscillations, limit cycles and synchrony', 'A swing that forgets how it started, a kettle that begins to sing, and two clocks that agree because the plank between them sways.', ['complex eigenvalues', 'damping', 'centre', 'limit cycle', 'van der Pol', 'Poincaré-Bendixson', 'Dulac\'s criterion', 'Hopf bifurcation', 'heteroclinic cycle', 'phase oscillator', 'locking', 'order parameter', 'relaxation oscillation']),
  S('rf12', 'nonlinear', 'diffusion', 'Diffusion, filling-in and Turing patterns', 'Ink spreads and fades and keeps its total, stops at a wax line, and, when its inhibitor runs faster than it, breaks into evenly spaced fires.', ['random walk', '√n spreading', 'Fick\'s law', 'conservation', 'diffusion equation', 'discrete Laplacian', 'stable step', 'modes', 'decay rate', 'permeability', 'filling-in', 'compartment mean', 'reaction-diffusion', 'Turing instability', 'wavelength band']),
  S('rf13', 'nonlinear', 'competition', 'Competition: shunting, normalisation and winner-take-all', 'Cells with a finite number of sites can keep a pattern over any range only by sharing one budget, and what they keep afterwards depends on the shape of their signal.', ['noise-saturation dilemma', 'finite sites', 'additive interaction', 'shunting interaction', 'on-centre off-surround', 'ratio θ_i', 'normalisation', 'approach rate', 'recurrent network', 'signal function', 'relative activity', 'quenching threshold', 'winner-take-all', 'tie', 'ABC system']),
  S('rf14', 'signals', 'chance', 'Probability, distributions, the Gaussian and surprise', 'Chance has rules: a share of a tray of outcomes, a bell built from many small left-or-right choices, and a surprise counted in doors.', ['sample space', 'event', 'axioms of probability', 'conditional probability', 'independence', 'random variable', 'expectation', 'variance', 'binomial distribution', 'Gaussian', 'central limit theorem', 'standard error', 'surprisal', 'entropy', 'bit']),
  S('rf15', 'signals', 'detection', 'Bayes\' rule and signal detection', 'A test that is right nine times in ten can still be wrong most times it says yes, and a wall slid through two heaps of salt shows why being cautious is not being blind.', ['Bayes\' rule', 'prior', 'likelihood', 'posterior', 'base rate', 'odds', 'likelihood ratio', 'explaining away', 'signal detection', 'criterion', 'hit', 'false alarm', 'd prime', 'ROC curve', 'ROC area', 'optimal criterion', 'two-alternative forced choice']),
  S('rf16', 'signals', 'psychophysics', 'Psychophysics: thresholds, Weber, Fechner and contrast', 'We notice ratios, not differences: one candle in a dark room, twenty in a bright one, and a network on a shared tray computes exactly that.', ['absolute threshold', 'difference threshold', 'psychometric function', 'staircase', 'Weber\'s law', 'Weber fraction', 'just noticeable difference', 'Fechner\'s law', 'Stevens\' power law', 'Weber contrast', 'Michelson contrast', 'brightness constancy', 'Mach bands', 'shift property']),
  S('rf17', 'signals', 'fourier', 'Waves, Fourier analysis and filters', 'Any repeating shape is a chord of pure tones, a receptive field is a stencil that hears only some of them, and a fence can make fine stripes lie.', ['sinusoid', 'frequency', 'amplitude', 'phase', 'superposition', 'beats', 'harmonic series', 'Fourier series', 'Gibbs overshoot', 'orthogonality', 'discrete Fourier transform', 'Parseval\'s identity', 'convolution', 'frequency response', 'low-pass filter', 'band-pass filter', 'difference of Gaussians', 'sampling', 'aliasing', 'Nyquist limit', 'Gabor patch', 'uncertainty relation']),
  S('rf18', 'neuron', 'membrane', 'The membrane: ions, potentials and the membrane equation', 'A thin sheet of fat between two salt waters is a leaky tank of charge, and its law, written in the right letters, is the shunting equation that keeps every cmrb activity between a floor and a ceiling.', ['charge', 'current', 'Ohm\'s law', 'capacitance', 'time constant RC', 'Nernst potential', 'Goldman-Hodgkin-Katz equation', 'resting potential', 'conductance', 'reversal potential', 'membrane equation', 'shunting inhibition', 'hyperpolarising inhibition', 'space constant']),
  S('rf19', 'neuron', 'spike', 'The action potential: Hodgkin and Huxley', 'Gates that open faster than they close turn the membrane\'s tank into a firework that resets itself, and averaging the fireworks gives the smooth rates every cmrb equation uses.', ['voltage-gated channel', 'gating variable', 'steady state and time constant of a gate', 'activation', 'inactivation', 'Hodgkin-Huxley equations', 'threshold', 'all-or-none', 'refractory period', 'firing-rate curve', 'rheobase', 'depolarisation block', 'integrate-and-fire', 'rate coding', 'FitzHugh-Nagumo', 'separatrix', 'Hopf bifurcation']),
  S('rf20', 'neuron', 'synapse', 'Synapses, transmitters, habituation and the gated dipole', 'A store that empties with use and refills slowly makes every signal report its changes, and two such stores in opposition give the backward kick of relief.', ['chemical synapse', 'quantal release', 'release probability', 'transmitter store', 'medium-term memory', 'gated signal', 'habituation', 'overshoot and undershoot', 'spontaneous recovery', 'gated dipole', 'tonic arousal', 'phasic input', 'antagonistic rebound', 'novelty rebound', 'Inverted U', 'neuromodulator']),
  S('rf21', 'neuron', 'learning', 'Learning rules and why they converge', 'A connection that only grows destroys what it learns; one that moves toward its input only while its cell listens keeps old memories and learns new ones.', ['Hebb\'s postulate', 'unbounded growth', 'decay', 'gating', 'instar', 'outstar', 'gated steepest descent', 'time average', 'learning rate', 'memory window', 'competitive learning', 'prototype', 'dead unit', 'Oja\'s rule', 'principal component', 'delta rule', 'back propagation', 'catastrophic forgetting', 'Lyapunov function', 'long-term potentiation', 'long-term depression', 'spike-timing-dependent plasticity']),
  S('rf22', 'brain', 'eye', 'The eye: optics, retina and receptive fields', 'A lens throws a small upside-down picture onto a mosaic of counters that cannot tell colour from brightness, through a hole and a web of veins, and the eye never stops moving.', ['refraction', 'thin-lens equation', 'dioptre', 'accommodation', 'visual angle', 'cone spacing', 'Nyquist limit', 'acuity', 'univariance', 'adaptation', 'Naka-Rushton response', 'receptive field', 'difference of Gaussians', 'area summation', 'blind spot', 'saccade']),
  S('rf23', 'brain', 'cortex', 'Visual pathways, maps and the laminar cortex', 'The picture is torn in half at a crossing, stretched over a logarithmic sheet, read by needles that know only angle, and primed from above by a mill that cannot turn its own stones.', ['optic chiasm', 'LGN', 'V1', 'What and Where streams', 'retinotopy', 'cortical magnification', 'log-polar map', 'simple cell', 'complex cell', 'orientation tuning', 'hypercolumn', 'six layers', 'modulatory on-centre', 'attention crossover', 'receptive field growth', 'feedback']),
  S('rf24', 'brain', 'stereo', 'Two eyes: binocular geometry and disparity', 'Two lighthouses a few centimetres apart cross their beams on what we look at, and every other point casts two shadows whose gap is depth.', ['vergence', 'horopter', 'Vieth-Muller circle', 'inscribed angle theorem', 'crossed and uncrossed disparity', 'disparity', 'depth threshold', 'relative depth', 'correspondence problem', 'uniqueness', 'continuity', 'ordering', 'Panum\'s area', 'size-disparity', 'da Vinci stereopsis', 'binocular rivalry']),
  S('rf25', 'brain', 'hearing', 'Sound, the cochlea and pitch', 'A tapering harp in the inner ear sorts a sound into strings, and a comb finds the pitch even where no string rings.', ['pressure wave', 'wavelength', 'decibel', 'inverse square law', 'basilar membrane', 'tonotopy', 'Greenwood map', 'hair cell', 'rectification', 'harmonics', 'missing fundamental', 'harmonic sieve', 'de Boer shift', 'interaural time difference', 'duplex theory', 'Jeffress model', 'auditory stream', 'formant']),
  S('rf26', 'brain', 'brainmap', 'Brain systems: emotion, reward, timing and space', 'A town of workshops loops its canals through one lock: buckets pass surprise back to the gate, a weight is lifted off a sluice, hourglasses keep time and gears find where you are.', ['cortico-basal ganglia loop', 'cerebellar loop', 'thalamus', 'neuromodulators', 'reward prediction error', 'temporal-difference learning', 'disinhibition', 'direct and indirect pathways', 'conditioned eyeblink', 'spectral timing', 'scalar timing', 'place cell', 'grid cell', 'hexagonal lattice', 'least common multiple']),
];

const REGS = { rf01: Rrf01, rf02: Rrf02, rf03: Rrf03, rf04: Rrf04, rf05: Rrf05, rf06: Rrf06, rf07: Rrf07, rf08: Rrf08, rf09: Rrf09, rf10: Rrf10, rf11: Rrf11, rf12: Rrf12, rf13: Rrf13, rf14: Rrf14, rf15: Rrf15, rf16: Rrf16, rf17: Rrf17, rf18: Rrf18, rf19: Rrf19, rf20: Rrf20, rf21: Rrf21, rf22: Rrf22, rf23: Rrf23, rf24: Rrf24, rf25: Rrf25, rf26: Rrf26 };
const made = Object.entries(REGS).filter(([, r]) => r);
const stations = STATION_DEFS.map((s) => (REGS[s.id] ? { ...s, episode: REGS[s.id].episode } : s));
const told = Object.fromEntries(made.map(([id, r]) => [id, r.told ?? []]));
// A film is numbered by its station (rf04 is episode 4), whichever films are made so far.
const episodes = Object.fromEntries(made.map(([id, r]) => [r.episode, { station: id, load: r.load, number: Number(id.slice(2)) }]));

const book = makeBook({ boards: BOARD_DEFS, stations, told, episodes, casts: {}, palace: SHAPE, palettes: PAL });
export const { BOARDS, STATIONS, EPISODES, PALETTES, PALACE, stationById, conceptIndex, episodeIdOf, castOf, paletteOf } = book;
/** Said on a board where no station's film stands yet. */
export const BUILDING = Object.freeze({
  lead: 'This palace is being built.',
  note: 'Every station is planned from the foundations study, climbing from rates of change to the neuron and the senses; its film and its lesson are in production.',
});
