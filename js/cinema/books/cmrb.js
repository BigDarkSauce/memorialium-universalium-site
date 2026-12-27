/**
 * Conscious Mind, Resonant Brain (Stephen Grossberg, 2021) as a book of the palace (docs/rebuild/cinema/04-BOOKS.md): six
 * boards and twenty-two stations, in the book's order, from the palace plan (docs/rebuild/cmrb-study/01-PALACE-PLAN.md
 * section 2). Each station is a film cNN (deep dives cNNdK) and a lesson unit uN; its palette is ./cmrb/palettes/cNN.js.
 * Each station registers its own film in ./cmrb/reg/cNN.js (one file per builder, so parallel builders never share a file):
 * REG is null until the film is made, then { episode, load, told }; a made station names its episode and shows its film.
 */
import { makeBook } from './kit.js';
import { PALACE as SHAPE } from '../../core/cinema/palaces/drum.js';
import { PALETTES as PAL } from './cmrb/palettes.js';
import { REG as Rc01 } from './cmrb/reg/c01.js';
import { REG as Rc02 } from './cmrb/reg/c02.js';
import { REG as Rc03 } from './cmrb/reg/c03.js';
import { REG as Rc04 } from './cmrb/reg/c04.js';
import { REG as Rc05 } from './cmrb/reg/c05.js';
import { REG as Rc06 } from './cmrb/reg/c06.js';
import { REG as Rc07 } from './cmrb/reg/c07.js';
import { REG as Rc08 } from './cmrb/reg/c08.js';
import { REG as Rc09 } from './cmrb/reg/c09.js';
import { REG as Rc10 } from './cmrb/reg/c10.js';
import { REG as Rc11 } from './cmrb/reg/c11.js';
import { REG as Rc12 } from './cmrb/reg/c12.js';
import { REG as Rc13 } from './cmrb/reg/c13.js';
import { REG as Rc14 } from './cmrb/reg/c14.js';
import { REG as Rc15 } from './cmrb/reg/c15.js';
import { REG as Rc16 } from './cmrb/reg/c16.js';
import { REG as Rc17 } from './cmrb/reg/c17.js';
import { REG as Rc18 } from './cmrb/reg/c18.js';
import { REG as Rc19 } from './cmrb/reg/c19.js';
import { REG as Rc20 } from './cmrb/reg/c20.js';
import { REG as Rc21 } from './cmrb/reg/c21.js';
import { REG as Rc22 } from './cmrb/reg/c22.js';

const lesson = (id, title) => Object.freeze({ href: `./lesson.html?course=cmrb&unit=u${Number(id.slice(1))}`, title });
const S = (id, board, title, blurb, concepts) => ({ id, board, title, blurb, lesson: lesson(id, title), concepts });

const BOARD_DEFS = [
  { id: 'laws', title: 'Foundations · the laws of a mind', short: 'Foundations', tone: 'gold' },
  { id: 'seeing', title: 'Seeing · constructing reality', short: 'Seeing', tone: 'light' },
  { id: 'resonance', title: 'Learning, attention and resonance', short: 'Resonance', tone: 'gold' },
  { id: 'motion', title: 'Change, motion, space and depth', short: 'Motion', tone: 'light' },
  { id: 'action', title: 'Action, speech and feeling', short: 'Action', tone: 'gold' },
  { id: 'code', title: 'Prefrontal, timing, maps and the universal code', short: 'Code', tone: 'light' },
];

const STATION_DEFS = [
  S('c01', 'laws', 'Why a mind is hard to see', 'An illusion and a fact look the same from inside, and only a few laws, matched expectation against input, can tell them apart.', ['autonomous adaptive intelligence', 'stability-plasticity dilemma', 'adaptive resonance', 'complementary computing', 'amodal and modal percepts', 'varieties of resonance', 'the Hard Problem']),
  S('c02', 'laws', 'The birth of brain theory and the equations of memory', 'Physics and psychology split, and list learning shows that memory works in three time scales written as three equations.', ['nonlinear, nonlocal, nonstationary', 'serial learning', 'bowed serial position curve', 'functional stimulus', 'STM, MTM and LTM', 'gated steepest descent', 'Additive and Shunting Models']),
  S('c03', 'laws', 'Cooperation and competition: the shunting network', 'Cells with finitely many sites register patterns over a vast range of brightness by letting each input excite its own cell and inhibit all the others.', ['noise-saturation dilemma', 'shunting on-centre off-surround network', 'ratio processing and normalisation', 'Weber law and shift property', 'signal functions', 'quenching threshold', 'ABC theorem']),
  S('c04', 'laws', 'Feeling\'s first circuits: conditioning and the gated dipole', 'Two cisterns feed two opposed wheels; when the push stops, the rested side wins for a moment, and relief, frustration and exploration follow from that rebound.', ['classical conditioning', 'blocking and unblocking', 'antagonistic rebound', 'gated dipole', 'habituative transmitter', 'drives and satiety', 'Golden Mean and Inverted U', 'peak shift']),
  S('c05', 'seeing', 'Constructing reality: boundaries, surfaces and painters', 'Every line we see is completed by invisible boundaries, and colour pours in to fill what they enclose; painters found the same rules by hand.', ['seeing versus recognising', 'amodal and modal percepts', 'boundary completion', 'surface filling-in', 'complementary consistency', 'neon colour spreading', 'emergent groupings', 'boundary webs', 'lightness anchoring']),
  S('c06', 'seeing', 'Brightness and filling-in', 'The eye discounts the light falling on a scene by comparing neighbours, then fills each region from its edges inward, so the same grey can look light or dark.', ['Craik-O\'Brien-Cornsweet effect', 'discounting the illuminant', 'brightness constancy and contrast', 'feature contours', 'filling-in', 'Koffka-Benussi ring']),
  S('c07', 'seeing', 'How boundaries form and choose', 'Oriented filters lose position at line ends, end cuts repair the gap, and bipole cells and a cooperative-competitive loop choose one sharp grouping out of many fuzzy ones.', ['BCS and FCS', 'simple and complex cells', 'end gaps and end cuts', 'bipole cells', 'the CC Loop', 'texture segregation', 'T-junctions', 'transparency']),
  S('c08', 'resonance', 'Attention and the ART Matching Rule', 'A learned expectation can prime what it predicts but never fire it alone; where expectation and input agree, cells resonate, and only then do they learn.', ['perceiving versus recognising', 'stability-plasticity dilemma', 'stability implies intentionality', 'ART Matching Rule', 'excitatory versus suppressive matching', 'priming and imagery']),
  S('c09', 'resonance', 'Learning categories: the ART cycle', 'Instars learn what a category means, outstars learn what it expects; a mismatch beyond vigilance resets the guess, and the search ends in resonance or a new category.', ['instar and outstar learning', 'adaptive filter as a dot product', 'competitive learning and its instability', 'the ART cycle', 'attentional and orienting systems', 'vigilance and match tracking', 'ART 1 and ARTMAP', 'SMART and acetylcholine']),
  S('c10', 'resonance', 'Conscious seeing and invariant recognition', 'An attentional shroud settles over one surface; while it holds, every view the eyes collect binds to one object, and when it lifts the views are reset.', ['view-specific and invariant categories', 'surface-shroud resonance', 'prototype, surface and boundary attention', 'visual neglect', 'crowding', 'change blindness', 'predictive remapping', 'ARTSCAN']),
  S('c11', 'motion', 'Seeing a changing world', 'Boundaries that hold themselves on must be switched off when the world moves; twin crosswise cisterns rebound at offset and erase the old line.', ['boundary reset', 'visual persistence', 'habituative gates in the BCS', 'perpendicular rebound', 'persistence of real and illusory contours']),
  S('c12', 'motion', 'Object motion', 'Two flashes make a peak glide where nothing moves; local motion signals are ambiguous until feedback from MST captures them into one object\'s direction and speed.', ['form and motion streams', 'aperture problem', 'apparent motion', 'G-wave', 'Korte\'s laws and Ternus displays', 'motion capture', 'motion transparency', 'MODE decisions']),
  S('c13', 'motion', 'Tracking, heading and steering', 'One stream subtracts the background to track an object, the other adds flow to find where you are heading, and goals and obstacles steer by attraction and repulsion.', ['tracking versus navigation', 'optic flow and focus of expansion', 'eye rotation and spiral flow', 'log-polar map', 'MSTd heading', 'smooth pursuit', 'goal-obstacle steering']),
  S('c14', 'motion', 'The laminar cortex', 'One six-layered circuit groups, attends and learns: attention can only prime, grouping needs two flanks, and folded feedback picks the strongest grouping.', ['Laminar Computing', 'attention-preattention interface', 'analog sensitivity', 'modulatory on-centre', 'bipole grouping in layer 2/3', 'folded feedback', 'self-similar hierarchy']),
  S('c15', 'motion', 'Seeing in depth', 'Two eyes give two pictures; false matches lose along each line of sight, monocular edges join every depth, and the same circuit that fuses also rivals.', ['FACADE', 'binocular disparity', 'the Correspondence Problem', 'the disparity filter', 'Monocular-Binocular Interface', 'DaVinci stereopsis', 'size-disparity correlation', 'binocular rivalry']),
  S('c16', 'action', 'Reaching, hearing and speaking', 'Babbling teaches hands and voice what their own movements look and sound like; a difference vector and a GO signal then move every joint in synchrony, and sounds are grouped into streams.', ['circular reactions', 'VITE and difference vectors', 'synergy, synchrony and speed', 'motor equivalence', 'auditory scene analysis', 'pitch (SPINET)', 'stream-shroud resonance', 'speaker normalisation']),
  S('c17', 'action', 'Working memory, numbers and chunks', 'A list is stored as a gradient of activity, read out largest first; chunks of every length compete in a masking field, and the future can restore a sound heard in the past.', ['Item-and-Order working memory', 'LTM Invariance Principle', 'primacy, recency and bowed gradients', 'transient and immediate memory spans', 'Masking Fields', 'phonemic restoration', 'cARTWORD', 'number and place value']),
  S('c18', 'action', 'From knowing to feeling', 'Object, value and object-value cells close a loop that makes a cue feel worth something; the derivation from a thought experiment yields the cistern and the twin cisterns again.', ['CogEM', 'conditioned reinforcer and incentive motivation', 'cognitive-emotional resonance', 'blocking and unblocking', 'gated dipole derived', 'novelty rebound', 'Inverted U and mental disorders', 'READ circuit', 'reconsolidation']),
  S('c19', 'code', 'How prefrontal cortex works', 'Prefrontal regions weigh desirability, availability and credit, and store only what is worth keeping, by the same matching and dipole laws as the rest of the brain.', ['pART macrocircuit', 'value and object-value categories', 'selective satiation', 'MOTIVATOR', 'dopamine and ART mismatch', 'probabilistic availability', 'cognitive plans', 'gated working memory', 'visual search and contextual cueing']),
  S('c20', 'code', 'Adaptively timed learning', 'A spectrum of cells, each rising and fading at its own rate, learns when a reward is due; their sum peaks on time, with a width that grows in proportion.', ['trace conditioning', 'spectral timing', 'Weber law of timing', 'timed inhibition of the orienting system', 'START', 'cerebellar adaptive timing', 'consolidation', 'dopamine bursts and dips', 'basal ganglia gating']),
  S('c21', 'code', 'Learning maps to navigate space', 'Stripe cells integrate movement, their coincidences at sixty degrees form hexagonal grids, and grids of coprime scales make place cells that span a whole town.', ['place cells', 'grid cells', 'stripe cells', 'why hexagons', 'least common multiple', 'spectral spacing', 'ART spatial categories', 'theta and acetylcholine', 'SOVEREIGN']),
  S('c22', 'code', 'A universal developmental code', 'The same laws of cooperation, competition and three memories shape embryos, slime molds and minds; consciousness is resonance, and the brain is a measuring device of the world.', ['a universal code', 'complementarity and uncertainty', 'broken symmetry of values', 'STM, MTM, LTM in all cells', 'reaction-diffusion versus shunting', 'the French Flag Problem', 'slime mold aggregation', 'the brain as a measurement device']),
];

const REGS = { c01: Rc01, c02: Rc02, c03: Rc03, c04: Rc04, c05: Rc05, c06: Rc06, c07: Rc07, c08: Rc08, c09: Rc09, c10: Rc10, c11: Rc11, c12: Rc12, c13: Rc13, c14: Rc14, c15: Rc15, c16: Rc16, c17: Rc17, c18: Rc18, c19: Rc19, c20: Rc20, c21: Rc21, c22: Rc22 };
const made = Object.entries(REGS).filter(([, r]) => r);
const stations = STATION_DEFS.map((s) => (REGS[s.id] ? { ...s, episode: REGS[s.id].episode } : s));
const told = Object.fromEntries(made.map(([id, r]) => [id, r.told ?? []]));
// A film is numbered by its station (c04 is episode 4), whichever films are made so far.
const episodes = Object.fromEntries(made.map(([id, r]) => [r.episode, { station: id, load: r.load, number: Number(id.slice(1)) }]));

const book = makeBook({ boards: BOARD_DEFS, stations, told, episodes, casts: {}, palace: SHAPE, palettes: PAL });
export const { BOARDS, STATIONS, EPISODES, PALETTES, PALACE, stationById, conceptIndex, episodeIdOf, castOf, paletteOf } = book;
/** Said on a board where no station stands yet (every board has its stations now, so the palace card is not shown). */
export const BUILDING = Object.freeze({
  lead: 'This palace is being built.',
  note: 'Every station is planned from the deep study of the book; its film and its lesson are in production.',
});
