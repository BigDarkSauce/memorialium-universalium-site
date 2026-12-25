// The body style of a PDF, and its page furniture: running heads, running feet and page numbers
// are removed, and every change of the running head is kept as evidence of a new chapter.
import { wordCount } from '../util/text.js';

const ZONE = 0.085;               // top and bottom share of the page where furniture lives
const EDGE_ZONE = 0.14;           // the outermost line of a page may be furniture this far in
const EDGE_CLEARANCE = 1.6;       // blank space, in body sizes, that sets such a line apart
const FURNITURE_MAX_WORDS = 12;
const BODY_TOLERANCE = 1.15;      // furniture and "same size as body" tolerance
const ALTERNATING = 0.3;          // facing pages share their head less often than this in a book with two heads
export const PAGE_NUMBER = /^[\s\-–—|·•]*(?:(?:page|стр\.?|с\.)\s*)?(?:\d{1,4}|[ivxlcdm]{1,7})(?:\s*(?:of|из|\/)\s*\d{1,4})?[\s\-–—|·•]*$/iu;

/**
 * What a web page prints around its article when it is saved as a PDF: the site's tagline under
 * the title, the skip links, and the edit link after every heading. It is on the page once, so
 * no repetition gives it away; it is known by its words. None of it is the document's text.
 */
const SITE_LINES = [
  /^(?:from wikipedia,?\s+the free encyclopedia|материал из википедии\s*[—–-]\s*свободной энциклопедии|aus wikipedia,?\s+der freien enzyklopädie|un article de wikipédia,?\s+l['’]encyclopédie libre|de wikipedia,?\s+la enciclopedia libre|από τη βικιπαίδεια,?\s+την ελεύθερη εγκυκλοπαίδεια|[维維]基百科[,,]\s*自由的百科全[书書])\.?$/iu,
  /^(?:jump to:?\s*(?:navigation|search|content)|перейти к\s*(?:навигации|поиску)|μετάβαση σε:?\s*(?:πλοήγηση|αναζήτηση)|跳[转轉]到?\s*(?:导航|導航|搜索|搜尋))(?:[\s,,·|]*(?:jump to:?\s*(?:navigation|search|content)|перейти к\s*(?:навигации|поиску)|μετάβαση σε:?\s*(?:πλοήγηση|αναζήτηση)|跳[转轉]到?\s*(?:导航|導航|搜索|搜尋)|navigation|search|навигации|поиску|πλοήγηση|αναζήτηση))*$/iu,
];
const EDIT_LINK = /\s*\[\s*(?:edit(?:\s+source)?(?:\s*\|\s*edit source)?|править(?:\s+код)?(?:\s*\|\s*править\s+код)?|[编編][辑輯](?:源代[码碼])?|επεξεργασία(?:\s+κώδικα)?(?:\s*\|\s*επεξεργασία\s+κώδικα)?|bearbeiten(?:\s*\|\s*quelltext bearbeiten)?|modifier(?:\s*\|\s*modifier le code)?|editar)\s*\]\s*$/iu;

/**
 * A line of text without the furniture of the web page it was printed from.
 * @param {string} text
 * @returns {string} the line without a trailing edit link; '' when the whole line is site furniture
 */
export function withoutSiteFurniture(text) {
  const bare = String(text ?? '').replace(EDIT_LINK, '');
  return SITE_LINES.some((re) => re.test(bare.trim())) ? '' : bare;
}

export const median = (values) => {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/**
 * The style carrying the most characters, and the normal line pitch of that style.
 * @param {Array<{ lines: import('./pdf-lines.js').PdfLine[] }>} pages
 * @returns {{ font: string, size: number, pitch: number }}
 */
export function bodyStyle(pages) {
  const tally = new Map();
  for (const p of pages) for (const l of p.lines) {
    const key = `${l.font}|${l.size}`;
    tally.set(key, (tally.get(key) ?? 0) + l.text.length);
  }
  let bestKey = '|10', best = -1;
  for (const [key, chars] of tally) if (chars > best) { best = chars; bestKey = key; }
  const cut = bestKey.lastIndexOf('|');
  const font = bestKey.slice(0, cut), size = Number(bestKey.slice(cut + 1)) || 10;
  const pitches = [];
  for (const p of pages) for (let k = 1; k < p.lines.length; k++) {
    const a = p.lines[k - 1], b = p.lines[k];
    const dy = b.y - a.y;
    if (a.font === font && b.font === font && a.size === size && b.size === size && a.col === b.col && dy > 0.5 * size && dy < 3 * size) pitches.push(dy);
  }
  return { font, size, pitch: median(pitches) || size * 1.25 };
}

function clearance(line, lines, size) {
  let nearest = Infinity;
  for (const other of lines) if (other !== line && Math.abs(other.y - line.y) > 0.3 * size) nearest = Math.min(nearest, Math.abs(other.y - line.y));
  return nearest;
}

const mask = (text) => text.replace(/\d+/g, '#').toLowerCase();
const stripNumbers = (text) => text.replace(/^[\s\d\-–—|·•.]+|[\s\d\-–—|·•.]+$/g, '').trim();

/** Zone of every line of a page: "top", "bottom" or null. The outermost lines get more room. */
function zones(page, body) {
  let minY = Infinity, maxY = -Infinity;
  for (const l of page.lines) { minY = Math.min(minY, l.y); maxY = Math.max(maxY, l.y); }
  const tol = 0.3 * body.size;
  return page.lines.map((l) => {
    if (l.y - l.size * 0.5 < page.h * ZONE) return 'top';
    if (l.y > page.h * (1 - ZONE)) return 'bottom';
    const apart = clearance(l, page.lines, body.size) >= EDGE_CLEARANCE * body.size;
    if (apart && l.y - minY <= tol && l.y < page.h * EDGE_ZONE) return 'top';
    if (apart && maxY - l.y <= tol && l.y > page.h * (1 - EDGE_ZONE)) return 'bottom';
    return null;
  });
}

/**
 * The changes of the running head. A book that prints one head on left-hand pages and another on
 * right-hand pages has two streams: the one that never changes is the title of the book and says
 * nothing; of two that change, the slower names chapters and the faster names sections (level 2).
 * @param {Array<{ loc: number, text: string }>} perPage the head of every page that has one, ascending
 * @returns {Array<{ loc: number, text: string, level?: 2 }>}
 */
export function headChanges(perPage) {
  const changes = (list) => list.filter((h, k) => k === 0 || h.text !== list[k - 1].text);
  const byLoc = new Map(perPage.map((h) => [h.loc, h.text]));
  let pairs = 0, same = 0;
  for (const h of perPage) if (byLoc.has(h.loc + 1)) { pairs++; if (byLoc.get(h.loc + 1) === h.text) same++; }
  const even = changes(perPage.filter((h) => h.loc % 2 === 0)), odd = changes(perPage.filter((h) => h.loc % 2 === 1));
  if (pairs < 3 || same / pairs >= ALTERNATING) return changes(perPage);
  if (even.length <= 1 || odd.length <= 1) return even.length > odd.length ? even : odd;
  const [slow, fast] = even.length <= odd.length ? [even, odd] : [odd, even];
  return [...slow, ...fast.map((h) => ({ ...h, level: 2 }))].sort((a, b) => a.loc - b.loc || (a.level ?? 1) - (b.level ?? 1));
}

/**
 * Remove running heads, running feet and page numbers. A line is furniture when it sits in the top
 * or bottom zone (or is the outermost line of its page, set apart by blank space) and (a) is a
 * bare page number, or (b) its digit-masked text repeats on at least half the pages, or (c) a short
 * isolated body-size line occupies the same height on at least half the pages (a running head that
 * changes with the chapter). Lines larger than body are kept unless their exact text repeats: slide
 * titles such as "Example 7" are content.
 * @param {Array<{ n: number, h: number, lines: import('./pdf-lines.js').PdfLine[] }>} pages
 * @param {{ size: number }} body
 * @returns {{ pages: typeof pages, heads: Array<{ loc: number, text: string, level?: 2 }> }} new pages; heads list every change of the running head
 */
export function removeFurniture(input, body) {
  // the page's own chrome first: it is not text at all, wherever on the page it stands
  const pages = input.map((p) => ({ ...p, lines: p.lines.map((l) => { const text = withoutSiteFurniture(l.text); return text === l.text ? l : { ...l, text }; }).filter((l) => l.text.trim() !== '') }));
  const zoneOf = new Map(pages.map((p) => [p.n, zones(p, body)]));
  const masked = new Map(), exact = new Map(), bands = new Map();
  const bump = (map, key, n) => { if (!map.has(key)) map.set(key, new Set()); map.get(key).add(n); };
  const isolated = (p, l) => clearance(l, p.lines, body.size) > EDGE_CLEARANCE * body.size;
  for (const p of pages) p.lines.forEach((l, k) => {
    const zone = zoneOf.get(p.n)[k];
    if (!zone || wordCount(l.text) > FURNITURE_MAX_WORDS) return;
    bump(masked, `${zone}|${mask(l.text)}`, p.n);
    bump(exact, `${zone}|${l.text}`, p.n);
    if (l.size <= body.size * BODY_TOLERANCE && isolated(p, l)) bump(bands, `${zone}|${Math.round(l.y / 4)}`, p.n);
  });
  const half = Math.max(2, pages.length / 2);
  const isFurniture = (p, l, zone) => {
    if (!zone || wordCount(l.text) > FURNITURE_MAX_WORDS) return false;
    if (PAGE_NUMBER.test(l.text) && isolated(p, l)) return true;
    if (pages.length < 3) return false;
    const small = l.size <= body.size * BODY_TOLERANCE;
    if ((exact.get(`${zone}|${l.text}`)?.size ?? 0) >= half) return true;
    if (small && (masked.get(`${zone}|${mask(l.text)}`)?.size ?? 0) >= half) return true;
    return small && isolated(p, l) && (bands.get(`${zone}|${Math.round(l.y / 4)}`)?.size ?? 0) >= Math.max(3, half);
  };
  const perPage = [];
  const cleaned = pages.map((p) => {
    const keep = [];
    let head = '';
    p.lines.forEach((l, k) => {
      const zone = zoneOf.get(p.n)[k];
      if (!isFurniture(p, l, zone)) { keep.push(l); return; }
      const text = stripNumbers(l.text);
      if (zone === 'top' && /\p{L}{2}/u.test(text) && !PAGE_NUMBER.test(text) && text.length > head.length) head = text;
    });
    if (head) perPage.push({ loc: p.n, text: head });
    return { ...p, lines: keep };
  });
  return { pages: cleaned, heads: headChanges(perPage) };
}
