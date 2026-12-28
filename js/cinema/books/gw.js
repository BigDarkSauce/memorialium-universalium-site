/**
 * Grossberg's works (gw): all the published works of Stephen Grossberg, studied in waves (docs/rebuild/grossberg-study/00-PLAN.md),
 * registered as a book of the palace (docs/rebuild/cinema/04-BOOKS.md). Each wave is a board. The first, g01, holds the ten
 * films planned in docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; the second, g02, the ten of 21-PALACE-PLAN-WAVE2.md. Each station is a film wNN (deep dives wNNdK) and
 * a lesson unit uN; its palette is ./gw/palettes/wNN.js, written with its film. Each station registers its own film in
 * ./gw/reg/wNN.js (one file per builder, so parallel builders never share a file): REG is null until the film is made, then
 * { episode, load, told }. The computed truth of the films is in js/core/gw.
 */
import { makeBook } from './kit.js';
import { PALACE as SHAPE } from '../../core/cinema/palaces/bridge.js';
import { PALETTES as PAL } from './gw/palettes.js';
import { REG as W01 } from './gw/reg/w01.js';
import { REG as W02 } from './gw/reg/w02.js';
import { REG as W03 } from './gw/reg/w03.js';
import { REG as W04 } from './gw/reg/w04.js';
import { REG as W05 } from './gw/reg/w05.js';
import { REG as W06 } from './gw/reg/w06.js';
import { REG as W07 } from './gw/reg/w07.js';
import { REG as W08 } from './gw/reg/w08.js';
import { REG as W09 } from './gw/reg/w09.js';
import { REG as W10 } from './gw/reg/w10.js';
import { REG as W11 } from './gw/reg/w11.js';
import { REG as W12 } from './gw/reg/w12.js';
import { REG as W13 } from './gw/reg/w13.js';
import { REG as W14 } from './gw/reg/w14.js';
import { REG as W15 } from './gw/reg/w15.js';
import { REG as W16 } from './gw/reg/w16.js';
import { REG as W17 } from './gw/reg/w17.js';
import { REG as W18 } from './gw/reg/w18.js';
import { REG as W19 } from './gw/reg/w19.js';
import { REG as W20 } from './gw/reg/w20.js';

const lesson = (id, title) => Object.freeze({ href: `./lesson.html?course=gw&unit=u${Number(id.slice(1))}`, title });
const S = (id, board, key, title, blurb, concepts) => ({ id, board, key, title, blurb, lesson: lesson(id, title), concepts });

const BOARD_DEFS = [
  { id: 'fields', title: 'Embedding fields, 1957 to 1974', short: 'Fields', tone: 'gold' },
  { id: 'contest', title: 'Fields that choose, 1973 to 2013', short: 'Contest', tone: 'light' },
];

const STATION_DEFS = [
  S('w01', 'fields', 'fading', 'Four ways to wear a rope', 'A link meets four moments: one writes, and three may erase. Every forgetting law of these years is a choice of three weights.', ['link between two cells', 'trace', 'sender and receiver', 'free fading', 'gated fading', 'three weights of forgetting', 'silence', 'cue without reward', 'half-strength signal', 'share of a pattern', 'equal rates', 'open questions of the law']),
  S('w02', 'fields', 'shares', 'Bells of a stopped tower', 'If every trace fades toward nothing, how is the pattern still there a year later? A common factor cancels.', ['outstar', 'pattern variables', 'common factor', 'fair fading', 'ratio of traces', 'silence inside a pattern']),
  S('w03', 'fields', 'group', 'Three bowls, no visitor', 'What does a group remember if its members only talk to one another? Usually one blend, and one number decides.', ['closed group', 'blend', 'drift', 'frozen pattern', 'the number sigma', 'steady visitor']),
  S('w04', 'fields', 'recall', 'The question that rewrites the answer', 'Speaking uses the same road as learning, so every question is a small lesson. Does it wear or strengthen?', ['recall as input', 'wear of a trace', 'written against washed out', 'signal threshold', 'performer that no longer learns']),
  S('w05', 'fields', 'averages', 'Five walkers in the snow', 'The class improved smoothly. Did anyone? An average can move where nobody moves, and stand still where all change.', ['average curve', 'single learner', 'jump', 'hidden change of shares', 'what to measure instead']),
  S('w06', 'fields', 'list', 'The weakest span', 'Why is the middle of a list hardest, and when is it not? A link is weak through its rivals.', ['serial list', 'rivals of a link', 'bowed curve', 'rest between trials', 'threshold and the end of the list', 'primacy and recency']),
  S('w07', 'fields', 'avalanche', 'A movement cut into stills', 'How can cells that know only still pictures learn a dance? Stamp it at intervals and let one signal run past.', ['avalanche', 'sampling a movement', 'spacing of samples', 'playback', 'ritual performance']),
  S('w08', 'fields', 'distance', 'All at once', 'The near post hears first. Let speed grow with length, and learning shrink with width, and distance disappears.', ['arrival time', 'speed and length', 'width of a fibre', 'parallel fibres', 'cerebellum as a likeness']),
  S('w09', 'fields', 'brake', 'The brake from the side', 'How does a cell say now and then fall quiet while the light still shines? The brake must be driven by the light.', ['self-inhibition', 'inhibition from the side', 'a single burst', 'onset', 'change out of level']),
  S('w10', 'fields', 'layers', 'The second floor', 'Two orders over the same places cannot be laid in one plane without meeting. A second level takes the crossing out.', ['order of arrival', 'crossing paths', 'second level', 'layer', 'distance and surface']),
  S('w11', 'contest', 'bubbles', 'Two bubbles on one pipe', 'Why does the same rivalry make one winner, or keep a pattern, or level everything? What counts is the signal per unit of itself.', ['competition', 'shunting', 'signal per unit', 'one winner', 'kept pattern', 'levelling']),
  S('w12', 'contest', 'share', 'The same sapling in two woods', 'How strong must a small thing be to stay? The threshold is a share of the whole, not a height.', ['quenching threshold', 'share of the whole', 'sigmoid signal', 'noise and pattern']),
  S('w13', 'contest', 'places', 'Two crystals in one jar', 'Which counts more, the better place or the head start? The shape of the signal decides.', ['bias of attention', 'head start', 'change of leader', 'total held in bounds']),
  S('w14', 'contest', 'cones', 'Two pits in one wet sand', 'What does a field keep when its brakes come late? The sum of what it sees and what it saw.', ['late inhibition', 'persistence', 'distance-dependent brakes', 'travelling and standing patterns']),
  S('w15', 'contest', 'boats', 'Four boats and a walker on the quay', 'If things sort themselves, does the sorting ever stop? For one order of visits, yes.', ['self-organising code', 'winner learns', 'stability of a code', 'order of visits']),
  S('w16', 'contest', 'ring', 'Three crusts on one reef stone', 'In a ring where each beats the next, who follows whom? And why does each reign last longer than the one before?', ['voting paradox', 'ring of rivals', 'lengthening reigns', 'no lasting winner']),
  S('w17', 'contest', 'rest', 'The net that must come to rest', 'What makes it certain that many rivals settle? Equal pull at both ends of every cord.', ['symmetric links', 'function that only falls', 'storing in a network', 'one-way links that never rest']),
  S('w18', 'contest', 'lamp', 'The oil lamp that is early, then late again', 'How can more light make an answer faster, and still more light make it slower again? A store and its supply.', ['transmitter store', 'time of the peak', 'supply driven by the flash', 'photoreceptor']),
  S('w19', 'contest', 'cord', 'The cord that stretches as a whole', 'How can a list be held so that the new never spoils the old? One factor for all the past.', ['working memory', 'invariance of ratios', 'primacy gradient', 'recency gradient']),
  S('w20', 'contest', 'brushes', 'Two brushes, one beat', 'Why is a stronger synapse weaker in the middle of a burst? To give more each time is to have less left.', ['release and store', 'frequency-dependent synapse', 'train of pulses', 'learning the release']),
];

const REGS = { w01: W01, w02: W02, w03: W03, w04: W04, w05: W05, w06: W06, w07: W07, w08: W08, w09: W09, w10: W10,
  w11: W11, w12: W12, w13: W13, w14: W14, w15: W15, w16: W16, w17: W17, w18: W18, w19: W19, w20: W20 };
const made = Object.entries(REGS).filter(([, r]) => r);
const stations = STATION_DEFS.map((s) => (REGS[s.id] ? { ...s, episode: REGS[s.id].episode } : s));
const told = Object.fromEntries(made.map(([id, r]) => [id, r.told ?? []]));
// A film is numbered by its station (w04 is episode 4), whichever films are made so far.
const episodes = Object.fromEntries(made.map(([id, r]) => [r.episode, { station: id, load: r.load, number: Number(id.slice(1)) }]));

const book = makeBook({ boards: BOARD_DEFS, stations, told, episodes, casts: {}, palace: SHAPE, palettes: PAL });
export const { BOARDS, STATIONS, EPISODES, PALETTES, PALACE, stationById, conceptIndex, episodeIdOf, castOf, paletteOf } = book;
/** Said on a board where no station's film stands yet. */
export const BUILDING = Object.freeze({
  lead: 'This palace is being built.',
  note: 'Every station is planned from the study of the published works, wave by wave; its film and its lesson are in production. In the palace each bridge is a link. The likeness ends in two places: a rope rots whether it is used or not, while some laws keep a silent link whole; and a bridge is walked both ways, while a link has a direction.',
});
