// Paragraph drafts -> SourceDoc blocks: title, headings in tiers, lists, captions, tables, notes.
// A heading has to earn the name: it reads as words, stands apart, is set in a style that the
// document uses for headings (larger, or bold, or capitals, or numbered) and text follows it.
import { wordCount, readingWords, endsSentence, startsLower, upperShare } from '../util/text.js';
import { median } from './pdf-furniture.js';
import { BULLET, LIST_NUMBER, HEADING_MAX_WORDS } from './pdf-blocks.js';
import { isWordy } from './pdf-shape.js';

const BODY_TOLERANCE = 1.15;      // "same size as body" tolerance
const HEADING_RATIO = 1.12;       // a line this much larger than body is a heading candidate
const CLEAR_RATIO = 1.2;          // a line this much larger needs no second member of its style
const STANDS_APART = 0.3;         // blank space above, in line pitches, that sets a heading apart
const STANDS_CLEAR = 0.5;         // the same when the font says nothing about weight
const SHORT_HEAD = 0.8;           // share of the column a heading of unknown weight may fill
const MAX_HEAD_STACK = 3;         // headings directly under one another before text must follow
const SAME_TIER = 1.04;           // sizes this close are one tier
const SLIDE_TITLE_ZONE = 0.3;     // a slide title of an unusual size still sits in the top of the slide
const TITLE_ZONE = 0.7;          // the title sits in the upper part of the first page
const PARAGRAPH_WORDS = 25;       // a block of one line with fewer words is a notice or a citation, not the text
const SMALL_TYPE = 0.9;           // a short block set this much smaller than the body is lettering beside the text: the caption of a picture
const NUMBERED_HEAD = /^(?:\d+(?:\.\d+){0,3}[.)]?\s+\p{Lu}|(?:chapter|part|section|lecture|unit|module|appendix|глава|часть|раздел|лекция|тема|приложение)\s+[\dIVXLC]+|§\s*\d)/iu;
const CAPTION = /^(?:Fig(?:ure)?\.?|Рис(?:унок)?\.?|Table|Табл(?:ица)?\.?|Scheme|Схема|Chart|Диаграмма|Listing|Листинг|Plate|Εικ(?:όνα)?\.?|Σχήμα|Πίνακας)\s*(?:\d+(?:[.\-–]\d+)*|[IVXLC]+\b)(?:\s*[.:—–]\s*|\s+(?=\p{Lu})|$)|^[图圖表]\s*\d+(?:[.\-–]\d+)*(?!\d)/u;
const ADDRESS = /@|:\/\/|\bwww\./i;
const IDEOGRAPH = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const HEAD_END = /[\p{L}\p{N})\]?!"”’»]$/u;   // a heading ends in a word, not in punctuation that runs on
const SENTENCE_INSIDE = /\p{L}{3,}[.!?]\s+\p{L}/u; // "Networks. With this notation" is the start of a paragraph

const ratio = (d, body) => Math.round((d.size / body.size) * 100) / 100;
const yOf = (d) => Math.round(Math.max(0, Math.min(1, d.top / d.pageH)) * 1000) / 1000;

/** The heading style of a draft ("size|14|F", "bold|F", "font|F", "caps", "numbered") or null. */
function headingStyle(d, body, facts) {
  const text = d.text;
  const words = wordCount(text);
  if (d.tag || !words || words > HEADING_MAX_WORDS || (d.lines ?? 1) > 3) return null;
  if (!isWordy(text) || ADDRESS.test(text) || !HEAD_END.test(text) || /^\(.*\)$/.test(text) || SENTENCE_INSIDE.test(text)) return null;
  const numbered = NUMBERED_HEAD.test(text);
  if ((startsLower(text) && !numbered) || BULLET.test(text) || CAPTION.test(text)) return null;
  const fact = facts[d.font];
  if (fact?.math) return null;
  // A larger line is a heading even when most of it is a name in typewriter type ("7.4 break").
  if (d.size >= body.size * HEADING_RATIO) return `size|${d.size}|${d.font}`;
  if (fact?.mono && !IDEOGRAPH.test(text)) return null;
  if (d.size < body.size / BODY_TOLERANCE || (d.lines ?? 1) > 2) return null;
  const apart = d.jump || d.gap >= STANDS_APART;
  if (d.font !== body.font) {
    if (fact?.bold === true) return apart ? `bold|${d.font}` : null;
    const silent = !fact || (fact.bold === null && !fact.italic);
    const short = d.right === undefined || d.right - d.left < SHORT_HEAD * (d.colRight - d.left);
    if (silent && (d.jump || d.gap >= STANDS_CLEAR) && (d.lines ?? 1) === 1 && short && !endsSentence(text)) return `font|${d.font}`;
  }
  if (upperShare(text) >= 0.9 && words <= 10 && text.replace(/\P{L}/gu, '').length >= 4 && apart) return 'caps';
  // "2. Repeat" in the body font is an item of a numbered list; "2 Background" and "Chapter 2" are headings.
  if (numbered && apart && words <= 12 && !LIST_NUMBER.test(text)) return 'numbered';
  return null;
}

const isFloat = (d) => d.tag === 'figure' || d.tag === 'table' || d.tag === 'note' || CAPTION.test(d.text);
const isProse = (d) => !d.tag && (BULLET.test(d.text) || wordCount(d.text) >= 6 || (endsSentence(d.text) && wordCount(d.text) >= 3));

/** What comes after draft k once the headings stacked under it are passed: "prose", "float" or "". */
function whatFollows(drafts, styles, k) {
  let stack = 0, floats = false;
  for (let j = k + 1; j < drafts.length; j++) {
    if (styles[j]) { if (++stack > MAX_HEAD_STACK) return floats ? 'float' : ''; continue; }
    if (isFloat(drafts[j])) { floats = true; continue; }
    return isProse(drafts[j]) ? 'prose' : floats ? 'float' : '';
  }
  return floats ? 'float' : '';
}

/**
 * The title: the largest heading-like line on the first page, above its text (large type further
 * down is the lettering of a figure), in a style that the document uses for nothing else.
 */
function findTitle(drafts, styles, body) {
  const firstPage = drafts[0].page;
  // A notice above the title, or the caption of a picture set beside the text, is not the text: that is set in the body size.
  // Nor is a single line above the title (the citation of the journal the essay appeared in): text runs on.
  const runsOn = (d) => (d.lines ?? 1) >= 2 || wordCount(d.text) >= PARAGRAPH_WORDS;
  let textAt = drafts.findIndex((d, k) => d.page === firstPage && isProse(d) && runsOn(d) && !styles[k] && d.size >= body.size / SAME_TIER && d.size <= body.size * SAME_TIER);
  if (textAt < 0) textAt = Infinity;
  let at = -1;
  drafts.forEach((d, k) => {
    if (d.page !== firstPage || k > textAt || !styles[k]?.startsWith('size|') || d.top / d.pageH > TITLE_ZONE) return;
    if (at < 0 || d.size > drafts[at].size) at = k;
  });
  if (at < 0) return [];
  const run = [at];
  while (styles[run[run.length - 1] + 1] === styles[at] && drafts[run[run.length - 1] + 1].page === firstPage) run.push(run[run.length - 1] + 1);
  // The same style elsewhere makes it a heading tier, unless it is the title again (a half-title page).
  if (drafts.some((d, k) => styles[k] === styles[at] && !run.includes(k) && d.text !== drafts[at].text)) return [];
  return run;
}

/** Authors, affiliations and dates: heading-like lines between the title and the first text of page one. */
function findByline(drafts, styles, title) {
  const out = new Set();
  if (!title.length) return out;
  const run = [];
  for (let k = title[title.length - 1] + 1; k < drafts.length && drafts[k].page === drafts[title[0]].page; k++) {
    if (styles[k]) { run.push(k); continue; }
    if (ADDRESS.test(drafts[k].text) && wordCount(drafts[k].text) <= HEADING_MAX_WORDS) continue; // a line of e-mail addresses belongs to the byline
    if (isProse(drafts[k]) || isFloat(drafts[k])) break;
  }
  if (!run.length) return out;
  const last = run[run.length - 1];
  const next = drafts[last + 1];
  const opensText = next && next.page === drafts[last].page && isProse(next);
  // Where text follows on the page, the line right above it is a heading, and so is a line above
  // that in larger type ("Part One" over "1. The Problem"). A line no larger than the heading under
  // it is the byline: the names of the authors, their affiliations, a date.
  for (const k of run) {
    const larger = styles[k].startsWith('size|') && drafts[k].size > drafts[last].size * SAME_TIER;
    const heading = opensText && (k === last || (larger && !/^by\s/i.test(drafts[k].text)));
    if (!heading) out.add(k);
  }
  return out;
}

function tiersOf(sizes) {
  const tiers = [];
  for (const s of [...new Set(sizes)].sort((a, b) => b - a)) if (!tiers.length || tiers[tiers.length - 1] / s > SAME_TIER) tiers.push(s);
  return (size) => Math.max(1, Math.min(6, tiers.findIndex((t) => t / size <= SAME_TIER) + 1));
}

/**
 * Classify paragraph drafts into SourceDoc blocks for a prose document. A heading style is one that
 * text usually follows; styles are ranked into tiers by size. The largest line on the first page,
 * in a style of its own, is the document title, and the lines under it are the byline.
 * @param {object[]} drafts from `buildParagraphs`
 * @param {{ font: string, size: number }} body
 * @param {Record<string, { bold?: boolean|null, italic?: boolean, mono?: boolean, math?: boolean }>} [fonts] font facts by font key
 * @returns {{ blocks: object[], title: string }}
 */
export function classifyProse(drafts, body, fonts = {}) {
  const styles = drafts.map((d) => headingStyle(d, body, fonts));
  const printed = findTitle(drafts, styles, body);
  const byline = findByline(drafts, styles, printed);
  const title = [...printed];
  if (printed.length) drafts.forEach((d, k) => { if (!printed.includes(k) && styles[k] === styles[printed[0]] && d.text === drafts[printed[0]].text) title.push(k); });
  const follows = drafts.map((_, k) => (styles[k] ? whatFollows(drafts, styles, k) : ''));
  const members = new Map(), led = new Map();
  styles.forEach((s, k) => {
    if (!s || title.includes(k) || byline.has(k)) return;
    members.set(s, (members.get(s) ?? 0) + 1);
    if (follows[k] === 'prose') led.set(s, (led.get(s) ?? 0) + 1);
  });
  const accepted = styles.map((s, k) => {
    if (!s || title.includes(k) || byline.has(k) || !follows[k]) return false;
    if ((led.get(s) ?? 0) < members.get(s) / 2) return false;
    const alone = s.startsWith('bold|') || s === 'caps' ? follows[k] === 'prose' : drafts[k].size >= body.size * CLEAR_RATIO;
    // A style used once must at least be a word: "1 dyn" in large type is a piece of a formula.
    return members.get(s) >= 2 || (alone && drafts[k].text.replace(/\P{L}/gu, '').length >= 4);
  });
  const sizeOf = (k) => (styles[k].startsWith('size|') ? drafts[k].size : body.size);
  const tier = tiersOf(drafts.map((_, k) => (accepted[k] ? sizeOf(k) : null)).filter((v) => v !== null));
  const blocks = drafts.map((d, k) => {
    const bold = fonts[d.font]?.bold ?? null;
    const base = { loc: d.page, text: d.text, size: ratio(d, body), bold: bold ?? false, level: 0, y: yOf(d), hidden: false, gap: d.gap };
    if (title.includes(k)) return { ...base, kind: 'title', bold: bold ?? true };
    if (accepted[k]) return { ...base, kind: 'heading', level: tier(sizeOf(k)), bold: bold ?? d.font !== body.font };
    if (d.tag === 'table') return { ...base, kind: 'table', text: d.rows.join('\n') };
    if (d.tag === 'note') return { ...base, kind: 'note' };
    if (d.tag === 'figure' || (CAPTION.test(d.text) && d.size <= body.size * BODY_TOLERANCE)) return { ...base, kind: 'caption' };
    if (BULLET.test(d.text)) return { ...base, kind: 'list', text: d.text.replace(BULLET, '') };
    if (LIST_NUMBER.test(d.text)) return { ...base, kind: 'list' };
    // small type, a line or two, never the running text: what stands under or beside a picture
    if (d.size <= body.size * SMALL_TYPE && readingWords(d.text) < PARAGRAPH_WORDS) return { ...base, kind: 'caption' };
    return { ...base, kind: 'para' };
  });
  return { blocks, title: printed.map((k) => drafts[k].text).join(' ') };
}

/**
 * The title of every slide of a slide-export PDF. A deck sets its titles in one size at the top of
 * the slide; that size is learned from the topmost large line of every page. On each page the title
 * is the topmost line of that size, or else the topmost large line if it sits in the title zone.
 * The largest line of a slide is often not its title but its punch line.
 * @returns {Set<number>} indices of the title drafts
 */
function slideTitles(drafts, body) {
  const fits = (d) => !d.tag && d.size >= body.size * BODY_TOLERANCE && wordCount(d.text) <= HEADING_MAX_WORDS && isWordy(d.text);
  const byPage = new Map();
  drafts.forEach((d, k) => { if (fits(d)) byPage.set(d.page, [...(byPage.get(d.page) ?? []), k]); });
  const topmost = (list) => list.reduce((a, b) => (drafts[b].top < drafts[a].top ? b : a));
  const tally = new Map();
  for (const list of byPage.values()) {
    const size = drafts[topmost(list)].size;
    tally.set(size, (tally.get(size) ?? 0) + 1);
  }
  let house = 0, most = 0;
  for (const [size, n] of tally) if (n > most || (n === most && size > house)) { house = size; most = n; }
  const titles = new Set();
  for (const list of byPage.values()) {
    const inHouse = list.filter((k) => Math.abs(drafts[k].size - house) <= house * (SAME_TIER - 1));
    const high = list.filter((k) => drafts[k].top / drafts[k].pageH <= SLIDE_TITLE_ZONE);
    // A slide without a title of the house size: a large line at the top, else its largest line (a divider slide).
    if (inHouse.length || high.length) titles.add(topmost(inHouse.length ? inHouse : high));
    else titles.add(list.reduce((a, b) => (drafts[b].size > drafts[a].size ? b : a)));
  }
  return titles;
}

/**
 * Classify paragraph drafts of a slide-export PDF: the title of every slide, bullets as list
 * blocks with a level from their indent, tables, and small print (credits) as captions.
 * @param {object[]} drafts
 * @param {{ font: string, size: number }} body
 * @returns {{ blocks: object[], title: string }}
 */
export function classifySlides(drafts, body) {
  const titles = slideTitles(drafts, body);
  const lefts = new Map();
  for (const d of drafts) if (BULLET.test(d.text)) lefts.set(d.page, Math.min(lefts.get(d.page) ?? Infinity, d.x0));
  const blocks = drafts.map((d, k) => {
    const base = { loc: d.page, text: d.text, size: ratio(d, body), bold: titles.has(k), level: 0, y: yOf(d), hidden: false, gap: d.gap };
    if (titles.has(k)) return { ...base, kind: 'title' };
    if (d.tag === 'table') return { ...base, kind: 'table', text: d.rows.join('\n') };
    if (d.tag === 'figure' || d.tag === 'note') return { ...base, kind: 'caption' };
    if (BULLET.test(d.text)) {
      const level = Math.max(0, Math.min(4, Math.round((d.x0 - lefts.get(d.page)) / (1.5 * d.size))));
      return { ...base, kind: 'list', text: d.text.replace(BULLET, ''), level };
    }
    return { ...base, kind: 'para' };
  });
  // Only the first slide can name the deck. Where it is a picture without text, the title of the
  // next slide ("Administrative: office hours") is that slide's, and the deck has no title to offer.
  const first = drafts.findIndex((d, k) => titles.has(k) && d.page === 1);
  return { blocks, title: first >= 0 ? drafts[first].text : '' };
}

/**
 * Is this PDF a slide deck? Landscape pages, few words per page, large body type.
 * @param {Array<{ w: number, h: number, lines: object[] }>} pages
 * @param {{ size: number }} body
 * @returns {boolean}
 */
export function looksLikeSlides(pages, body) {
  const aspect = median(pages.map((p) => p.w / p.h));
  const words = median(pages.map((p) => p.lines.reduce((s, l) => s + wordCount(l.text), 0)));
  return aspect > 1.2 && words < 120 && body.size >= 14;
}
