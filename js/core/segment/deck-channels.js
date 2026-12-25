// Evidence channels for slide decks (research note 08, B4). A slide is an atom; none of these
// cues makes a slide a unit by itself.
import { contentStems } from '../util/text.js';
import { channel, anti, mark } from './channels.js';
import { normTitle } from './titles.js';

const AGENDA_TITLE = /^(?:agenda|outline|contents|overview|plan|roadmap|topics|today|содержание|план|оглавление|структура|темы)\b/iu;
const CLOSING_TITLE = /^(?:questions?\??|any questions\??|q\s*&\s*a|thank you|thanks|summary|recap|conclusions?|references|further reading|спасибо|вопросы\??|итоги|выводы|заключение|литература)/iu;
// A line inside a slide that announces a list of what is to come ("Overview/roadmap:").
const AGENDA_CUE = /^(?:agenda|outline|contents|overview|roadmap|plan|topics|today(?:['’]s (?:plan|topics|lecture))?|содержание|план|оглавление|темы)(?:\s*\/\s*\p{L}+)?\s*:?\s*$/iu;
const SENTENCE_TITLE_WORDS = 4;
// A notice of rights or availability, as decks carry on their first slide.
const NOTICE = /©|(?<![\p{L}])(?:copyright|all rights reserved|creative commons|licen[cs]ed under|freely available|a note on the use of these|note to other teachers|все права защищены)(?![\p{L}])/iu;

/**
 * Does the title of a slide read as a heading? Not when it is a sentence that ends in a full
 * stop or an exclamation mark ("k-Nearest Neighbor on images never used."), and not when it is a
 * question put over a slide with nothing else on it ("What does this look like?" above a
 * picture): such a line is the slide's punch line or prompt. A question over a slide that then
 * answers it is a heading like any other.
 * @param {import('./atoms.js').Atom} atom
 * @returns {boolean}
 */
export function headingLike(atom) {
  const title = (atom.title ?? '').trim();
  if (!title) return false;
  const words = title.split(/\s+/).length;
  if (/[.!]["”’)]?$/u.test(title) && !/(?:\betc|\bvs|\p{Lu})\.$/u.test(title) && words >= SENTENCE_TITLE_WORDS) return false;
  if (/\?["”’)]?$/u.test(title) && atom.bodyWords === 0) return false;
  return true;
}

const TITLE_STEM =/^(.{2,48}?)\s*(?::|\s[-–—]\s)\s*\S/u; // the part of a slide title before a colon or a spaced dash
const RECURRING_SHOWS = 3;        // times a slide must appear unchanged to be a recurring roadmap
const DIVIDER_WORDS = 8;
const AGENDA_MATCH = 0.6;
const FRONT_WORDS = 14;

function jaccard(a, b) {
  const x = new Set(a), y = new Set(b);
  if (!x.size || !y.size) return 0;
  let both = 0;
  for (const t of x) if (y.has(t)) both++;
  return both / (x.size + y.size - both);
}

/**
 * Roles of every slide: front matter, agenda, divider, closing. A slide that comes back several
 * times with the same title and the same bullets is a roadmap shown again at the start of each part
 * (`recurring`): it is an agenda, and every return of it opens a part.
 */
export function slideRoles(atoms) {
  const titleStems = atoms.map((a) => contentStems(a.titleKey));
  const face = (a) => (a.titleKey && a.bullets.length >= 2 ? `${a.titleKey}\u0001${a.bullets.join('\u0001')}` : '');
  const shown = new Map();
  for (const a of atoms) if (face(a)) shown.set(face(a), (shown.get(face(a)) ?? 0) + 1);
  return atoms.map((a, k) => {
    const recurring = (shown.get(face(a)) ?? 0) >= RECURRING_SHOWS;
    const closing = CLOSING_TITLE.test(a.title.trim());
    const matches = a.bullets.map((b) => {
      const stems = contentStems(b);
      for (let j = k + 1; j < atoms.length; j++) if (jaccard(stems, titleStems[j]) >= AGENDA_MATCH) return j;
      return -1;
    });
    const hits = matches.filter((j) => j >= 0).length;
    const agenda = a.bullets.length >= 2 && (AGENDA_TITLE.test(a.title.trim()) ? hits >= 1 : a.bullets.length >= 3 && hits >= a.bullets.length * AGENDA_MATCH);
    // The first slide is front matter when it is laid out as a title, is nearly empty, or carries
    // the deck's notice of rights or availability under its title: however long the notice is.
    const front = k === 0 && (a.layout === 'title' || a.words <= FRONT_WORDS || [...(a.paras ?? []), ...a.bullets].some((line) => NOTICE.test(line)));
    const divider = !front && !closing && headingLike(a) && a.bullets.length === 0 && !a.picture && a.words <= DIVIDER_WORDS;
    // A slide that lists what is to come, by its title or by a line above its bullets: nothing on it is taught.
    const roadmap = a.bullets.length >= 2 && (AGENDA_TITLE.test(a.title.trim()) || (a.paras ?? []).some((p) => AGENDA_CUE.test(p.trim())));
    return { front, agenda: agenda || recurring, recurring, closing, divider, roadmap, targets: agenda ? matches : [] };
  });
}

/**
 * The title of every slide as far as it is shared with a neighbour: "Challenges: Occlusion" next
 * to "Challenges: Clutter" is "challenges", and so is a slide titled just "Challenges" beside them.
 * A deck without section slides often carries its structure in such title stems.
 */
function sharedStems(atoms) {
  const stem = atoms.map((a) => { const m = TITLE_STEM.exec(a.title); return m ? normTitle(m[1]).key : ''; });
  return atoms.map((a, k) => {
    const shares = (j) => j >= 0 && j < atoms.length && stem[k] && (stem[j] === stem[k] || atoms[j].titleKey === stem[k]);
    return shares(k - 1) || shares(k + 1) ? stem[k] : a.titleKey;
  });
}

/** Length of the run of slides around k that share k's title or title stem (untitled slides extend a run). */
function runLengths(atoms) {
  const own = sharedStems(atoms);
  const key = [];
  atoms.forEach((a, k) => { key.push(own[k] || key[k - 1] || ''); });
  const len = new Array(atoms.length).fill(1);
  let start = 0;
  for (let k = 1; k <= atoms.length; k++) {
    if (k < atoms.length && key[k] === key[start]) continue;
    for (let j = start; j < k; j++) len[j] = k - start;
    start = k;
  }
  return { key, len };
}

function sectionChannel(doc, atoms, labels, gaps) {
  const ch = channel('section', gaps, { chapter: true });
  for (const section of doc.sections ?? []) {
    const k = atoms.findIndex((a) => a.loc >= section.fromLoc);
    if (k < 0) continue;
    mark(ch, k, 1, 1);
    (labels[k] ??= []).push({ from: 'section', title: section.title, level: 1 });
  }
  return ch;
}

/**
 * Structural evidence for a deck.
 * @param {import('../ingest/common.js').SourceDoc} doc
 * @param {import('./atoms.js').Atom[]} atoms
 * @returns {{ positive: import('./channels.js').Channel[], negative: import('./channels.js').Anti[], labels: import('./channels.js').Label[][], roles: object[] }}
 */
export function deckChannels(doc, atoms) {
  const gaps = Math.max(0, atoms.length - 1);
  const labels = [];
  const roles = slideRoles(atoms);
  const runs = runLengths(atoms);
  const layout = channel('layout', gaps, { chapter: true });
  const divider = channel('divider', gaps, { chapter: true });
  const agenda = channel('agenda', gaps, { chapter: true });
  const titleRun = channel('title-run', gaps);
  const closing = channel('closing', gaps);
  const sameTitle = anti('same-title', gaps), continued = anti('continued', gaps), untitled = anti('untitled', gaps);
  const front = anti('front-matter', gaps), closingSlide = anti('closing-slide', gaps);
  const agendaTargets = new Set(roles.flatMap((r) => r.targets.filter((j) => j >= 0)));

  atoms.forEach((a, k) => {
    for (const j of roles[k].targets) {
      if (j < 0) continue;
      mark(agenda, j, 1, 1);
      (labels[j] ??= []).push({ from: 'contents', title: a.bullets[roles[k].targets.indexOf(j)], level: 1 });
    }
    // A title that is a sentence or a bare prompt names nothing: the unit goes by the next slide that has a heading.
    if (headingLike(a)) (labels[k] ??= []).push({ from: 'heading', title: a.title, level: roles[k].divider ? 1 : 2 });
    if (k === 0) return;
    const prev = atoms[k - 1], g = k - 1;
    if (a.layout === 'secHead' || a.layout === 'title') mark(layout, k, 1, 1);
    // With an agenda, only the dividers it names open chapters; without one, every divider does.
    if (roles[k].divider) mark(divider, k, 0.8, !agendaTargets.size || agendaTargets.has(k) ? 1 : 2);
    if (roles[k].recurring) mark(divider, k, 0.8, 1);
    if (runs.key[k] !== runs.key[k - 1] && (runs.len[k] >= 2 || runs.len[k - 1] >= 2)) mark(titleRun, k, 0.6, 2);
    if (roles[k - 1].closing && !roles[k].closing) mark(closing, k, 0.6, 2);
    if (a.titleKey && prev.titleKey && runs.key[k] === runs.key[k - 1]) sameTitle.a[g] = 1;
    if (a.continued) continued.a[g] = 1;
    if (!a.title && !roles[k].divider) untitled.a[g] = 1;
    if (roles[k - 1].front || roles[k - 1].agenda) front.a[g] = 1;
    if (roles[k].closing) closingSlide.a[g] = 1;
  });

  return {
    positive: [sectionChannel(doc, atoms, labels, gaps), layout, divider, agenda, titleRun, closing],
    negative: [sameTitle, continued, untitled, front, closingSlide],
    labels,
    roles,
  };
}
