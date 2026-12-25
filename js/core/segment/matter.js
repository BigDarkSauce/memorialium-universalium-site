// Front and back matter of a prose document: the stretches a reader keeps for reference and no
// lesson should be built on (references, bibliography, index, glossary, exercises,
// acknowledgements, the names and addresses on a title page). They stay in the outline, flagged.
import { wordCount } from '../util/text.js';
import { stripNumbering } from './titles.js';

// Headings that are reference apparatus wherever they stand.
const BACK_HEADING = new RegExp('^(?:' + [
  'references?(?: and notes)?', 'bibliography', 'works cited', 'literature cited', 'further reading', 'external links', 'see also',
  'notes(?: and references)?', 'footnotes', 'endnotes', 'citations', 'sources', '(?:subject |author )?index',
  'glossary', 'exercises?', 'problems', 'review questions',
  'список (?:использованной )?литературы', 'литература', 'библиография', 'библиографический список', 'источники', 'примечания', 'ссылки',
  'см\\. также', '(?:предметный |алфавитный )?указатель', 'глоссарий', 'упражнения', 'задачи', 'задания', 'контрольные вопросы', 'вопросы для самопроверки',
  'παραπομπές', 'βιβλιογραφία', 'εξωτερικοί σύνδεσμοι', 'δείτε επίσης', 'σημειώσεις', 'πηγές', '(?:επιπλέον|περαιτέρω) ανάγνωση',
  '参考文献', '參考文獻', '参考资料', '參考資料', '外部链接', '外部連結', '参见', '參見', '参見', '注释', '註釋', '延伸阅读', '延伸閱讀',
].join('|') + ')$', 'iu');
// Headings that are front matter at the start of a document and back matter at its end.
const EITHER_HEADING = /^(?:acknowledge?ments?|contributor list|contributors|about the authors?|author contributions|copyright|dedication|colophon|благодарности|об авторах?)$/iu;

const FRONT_SHARE = 0.2;          // a movable heading in the first fifth of the document is front matter
const LEAD_WORDS = 150;           // the most words before the first heading that can still be a title page
const SENTENCE_WORDS = 12;        // a block shorter than this is a name, an address or a caption, whatever it says
const LOWER_SHARE = 0.5;          // share of words in lower case at which a block reads as running text
const PROSE_SHARE = 0.5;          // share of prose above which the text before the first heading is the lead of the document

const clean = (text) => stripNumbering(text).replace(/[\s:.]+$/u, '').trim();

/** The role a heading declares: "back", "either" (by position) or "". */
function headingRole(text) {
  const t = clean(text);
  return BACK_HEADING.test(t) ? 'back' : EITHER_HEADING.test(t) ? 'either' : '';
}

/** The heading that stands directly over the text of an atom. */
const ownHeading = (atom) => atom.heads[atom.heads.length - 1] ?? null;

/**
 * Running text, as against a line of names, affiliations or addresses: no e-mail address, and at
 * least half of its words begin in lower case (a list of authors is capitalised throughout).
 * Scripts without case are prose by their length alone. The way the block ends is no guide: an
 * encyclopaedia sentence ends in a footnote mark, a list of authors may end in a full stop.
 */
function readsAsProse(text) {
  if (text.includes('@')) return false;
  const words = text.match(/\p{L}[\p{L}\p{M}'’-]*/gu) ?? [];
  const cased = words.filter((w) => w[0].toLowerCase() !== w[0].toUpperCase());
  if (cased.length < words.length / 2) return true;
  return cased.filter((w) => w[0] === w[0].toLowerCase()).length >= cased.length * LOWER_SHARE;
}

/**
 * Atoms before the first heading that are a title page: little text, and most of it names,
 * affiliations and addresses, not sentences.
 */
function titlePage(doc, atoms) {
  const first = atoms.findIndex((a) => a.heads.some((h) => h.kind === 'heading'));
  if (first <= 0) return 0;
  let words = 0, prose = 0;
  for (let i = atoms[0].from; i < atoms[first].from; i++) {
    const b = doc.blocks[i];
    if (b.hidden || b.kind === 'note' || b.kind === 'caption' || b.kind === 'title' || b.kind === 'heading') continue;
    const n = wordCount(b.text);
    words += n;
    if (n >= SENTENCE_WORDS && readsAsProse(b.text)) prose += n;
  }
  return words > 0 && words <= LEAD_WORDS && prose < PROSE_SHARE * words ? first : 0;
}

/**
 * The matter of every atom of a prose document.
 * `role[k]` is "front", "back" or "" (taught text). `zone[k]` is 0 for taught text and otherwise
 * the number of the stretch of matter the atom lies in. The names and addresses before the first
 * heading (a title page) are one stretch of front matter. A stretch that a heading declares runs from
 * its heading ("References", "Glossary") to the next heading of the same or a higher tier, and
 * a stretch of the same role that follows under a heading of the same or a lower tier is part of
 * it ("Glossary", then "Exercises"). A boundary must fall wherever `zone`
 * changes and nowhere inside a zone.
 * @param {import('../ingest/common.js').SourceDoc} doc
 * @param {import('./atoms.js').Atom[]} atoms prose atoms
 * @returns {{ role: Array<""|"front"|"back">, zone: number[] }}
 */
export function matter(doc, atoms) {
  const role = atoms.map(() => '');
  const zone = atoms.map(() => 0);
  let open = null, zones = 0;
  atoms.forEach((atom, k) => {
    const head = ownHeading(atom);
    const declared = head ? headingRole(head.text) : '';
    if (declared) {
      const as = declared === 'either' ? (k < FRONT_SHARE * atoms.length ? 'front' : 'back') : declared;
      const level = head.level || Infinity;
      // "Exercises" after "Glossary" is the same stretch; "Index" after the last chapter's exercises is not.
      const continues = open && open.role === as && zone[k - 1] === open.id && level >= open.level;
      open = continues ? open : { role: as, id: ++zones, level };
    } else if (open && atom.heads.some((h) => h.kind === 'title' || (h.level > 0 && h.level <= open.level))) {
      open = null;
    }
    if (open) { role[k] = open.role; zone[k] = open.id; }
  });
  const lead = titlePage(doc, atoms);
  if (lead && !zone.slice(0, lead).some(Boolean)) {
    zones++;
    for (let k = 0; k < lead; k++) { role[k] = 'front'; zone[k] = zones; }
  }
  return { role, zone };
}

// Slides about the running of a course, not about its subject.
const ADMIN_SLIDE = /^(?:administrative|administrivia|admin|logistics|announcements?|housekeeping|course (?:logistics|information|info|policies|staff)|организационные вопросы|объявления)(?![\p{L}\p{N}])/iu;
// Slides that close a talk without teaching anything (a summary does teach, and is not one of them).
const CLOSING_SLIDE = /^(?:questions?\??|any questions\??|q\s*&\s*a|thank you!?|thanks!?|references|bibliography|further reading|acknowledge?ments?|credits|спасибо(?: за внимание)?!?|вопросы\??|литература|список литературы|благодарности)\s*$/iu;

/**
 * The matter of every slide of a deck: "front" for the title slide (with whatever licence or
 * availability notice it carries), for slides of course administration ("Administrative: office
 * hours") and for agenda, outline and roadmap slides, "back" for the slides that close a talk
 * ("Questions?", "References"), "" for the rest. Decks have no zones: nothing is cut by force, so
 * a unit is flagged only when every slide in it is matter of one kind; a title slide or an agenda
 * that shares a unit with taught slides stays in it, and the lesson author leaves it out.
 * @param {import('./atoms.js').Atom[]} atoms deck atoms
 * @param {Array<{ front: boolean, agenda?: boolean, roadmap?: boolean }>} slideRoles from `slideRoles`
 * @returns {Array<""|"front"|"back">}
 */
export function deckMatter(atoms, slideRoles) {
  return atoms.map((a, k) => {
    const title = a.title.trim();
    const r = slideRoles[k];
    if (r?.front || r?.agenda || r?.roadmap || ADMIN_SLIDE.test(title)) return 'front';
    return CLOSING_SLIDE.test(title) ? 'back' : '';
  });
}

/**
 * Choose boundaries piece by piece: between declared zones a boundary is certain, inside one there
 * is none, and every stretch of taught text is segmented on its own evidence.
 * @param {number[]} zone zone per atom (see `matter`)
 * @param {(from: number, to: number) => number[]} choose boundaries of the atoms [from, to), as gap indices of the whole document
 * @returns {number[]} gap indices, ascending
 */
export function cutAroundMatter(zone, choose) {
  const cuts = [];
  let start = 0;
  for (let k = 1; k <= zone.length; k++) {
    if (k < zone.length && zone[k] === zone[start]) continue;
    if (zone[start] === 0) cuts.push(...choose(start, k));
    if (k < zone.length) cuts.push(k - 1);
    start = k;
  }
  return cuts;
}

/** The role shared by every member of a group, or "" when they differ or the group is empty. */
export function sharedRole(roles) {
  return roles.length && roles[0] && roles.every((r) => r === roles[0]) ? roles[0] : '';
}
