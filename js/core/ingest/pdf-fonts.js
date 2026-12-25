// What the fonts of a PDF say about the text set in them: bold, italic, monospaced, mathematical.
// pdf.js names text by font id ("g_d0_f7"); the facts come from the font objects, which only exist
// after a page's operator list has been built, so a few pages are probed (the first page of every
// font, most used fonts first). Names are available when the document was opened with
// `fontExtraProperties: true` (see PDF_OPEN_OPTIONS in pdf.js); without it only `bold`, `italic`
// and the generic family survive, and classification falls back on layout.

/**
 * @typedef {object} FontFact
 * @property {string} family font name without the subset prefix and the style suffix ("" when unknown)
 * @property {boolean|null} bold null when the font says nothing
 * @property {boolean} italic
 * @property {boolean} mono
 * @property {boolean} math a font of mathematical italics or symbols
 */

const MAX_PROBE_PAGES = 24;
const COVERAGE = 0.995;           // stop probing once fonts carrying this share of the characters are known
const BOLD_NAME = /bold|black|heavy|semibold|demi|extrab|[-,_ ](?:bd|medi)\b|(?:cmbx|cmssbx|cmbsy|cmmib|sfbx|ecbx|lmbx|lmroman\d+-bold)|^nimbus.*-(?:medi|bold)/i;
const ITALIC_NAME = /ital|obli|slant|[-,_ ]it\b|^(?:cmti|cmsl|cmmi|cmu.*i$|lmri|sfti|ecti)/i;
const MONO_NAME = /mono|courier|consol|typewriter|menlo|^(?:cmtt|sftt|ectt|lmtt|lmmono)|\bcode\b/i;
const MATH_NAME = /^(?:cmmi|cmsy|cmex|cmbsy|cmmib|msam|msbm|eufm|eusm|rsfs|lmmath|stix|mt(?:extra|sy)|symbol)|math|[-_]sym/i;
const IDEOGRAPHIC_NAME = /cjk|hans|hant|song|sim(?:sun|hei)|hei(?:ti)?\b|ming|mincho|gothic|kai(?:ti)?\b|yahei|meiryo|pingfang|hiragino|source ?han|noto ?s(?:ans|erif) ?(?:sc|tc|jp|kr)/i;
const STYLE_SUFFIX =/[-,_ ]?(?:bold|black|heavy|semibold|demi|medi(?:um)?|regular|regu|roman|roma|book|light|italic|ital|oblique|obli|it|bd|bolditalic|boldital)+$/i;

/** Font name without its subset prefix: "ABCDEF+CMBX12" -> "CMBX12". */
function bareName(name) {
  return String(name ?? '').replace(/^[A-Z]{6}\+/, '');
}

/**
 * Read the facts of a pdf.js font object.
 * @param {object|null} font pdf.js font (from `page.commonObjs`)
 * @param {string} [generic] generic family from the text content styles ("monospace", "serif", ...)
 * @returns {FontFact}
 */
export function factsOfFont(font, generic = '') {
  const name = bareName(font?.name);
  const bold = name ? BOLD_NAME.test(name) || font?.bold === true || font?.black === true
    : typeof font?.bold === 'boolean' || typeof font?.black === 'boolean' ? !!(font.bold || font.black) : null;
  const math = name ? MATH_NAME.test(name) : false;
  // Every glyph of a Chinese or Japanese font has one width, and so do the big operators of a
  // symbol font: that is not the typewriter face of a code listing.
  const fixedWidth = (font?.isMonospace === true || generic === 'monospace') && !math && !IDEOGRAPHIC_NAME.test(name);
  return {
    family: name.replace(STYLE_SUFFIX, '').replace(/\d+$/, ''),
    bold,
    italic: (name ? ITALIC_NAME.test(name) : false) || font?.italic === true,
    mono: (name ? MONO_NAME.test(name) : false) || fixedWidth,
    math,
  };
}

function probePlan(pages) {
  const chars = new Map(), first = new Map();
  let total = 0;
  for (const p of pages) for (const l of p.lines) {
    chars.set(l.font, (chars.get(l.font) ?? 0) + l.text.length);
    total += l.text.length;
    if (!first.has(l.font)) first.set(l.font, p.n);
  }
  const plan = new Map();
  let covered = 0;
  for (const [font, n] of [...chars].sort((a, b) => b[1] - a[1])) {
    const page = first.get(font);
    if (!plan.has(page) && (plan.size >= MAX_PROBE_PAGES || covered >= total * COVERAGE)) continue;
    plan.set(page, [...(plan.get(page) ?? []), font]);
    covered += n;
  }
  return plan;
}

/**
 * Facts of the fonts of a document, by pdf.js font id. Best effort: a page that cannot be
 * evaluated contributes nothing, and a font that was not reached has no entry.
 * @param {object} pdf pdf.js document proxy
 * @param {Array<{ n: number, lines: Array<{ font: string, text: string }>, generic?: Record<string, string> }>} pages
 * @returns {Promise<Record<string, FontFact>>}
 */
export async function fontFacts(pdf, pages) {
  const facts = {};
  const generic = {};
  for (const p of pages) Object.assign(generic, p.generic ?? {});
  for (const [n, fonts] of probePlan(pages)) {
    try {
      const page = await pdf.getPage(n);
      try {
        await page.getOperatorList();
        for (const id of fonts) {
          const font = page.commonObjs.has(id) ? page.commonObjs.get(id) : null;
          if (font) facts[id] = factsOfFont(font, generic[id]);
        }
      } finally {
        page.cleanup();
      }
    } catch {
      // Font facts are optional evidence; a page that cannot be evaluated simply contributes none.
    }
  }
  for (const [id, family] of Object.entries(generic)) if (!facts[id] && family === 'monospace') facts[id] = factsOfFont(null, family);
  return facts;
}

/**
 * One key per typeface: subsets of the same font (Chromium embeds one per script run) share a key,
 * so a change of subset is not a change of font.
 * @param {Record<string, FontFact>} facts
 * @returns {(id: string) => string}
 */
export function fontKeys(facts) {
  return (id) => {
    const f = facts[id];
    return f?.family ? `${f.family}${f.bold ? '-bold' : ''}${f.italic ? '-italic' : ''}` : id;
  };
}
