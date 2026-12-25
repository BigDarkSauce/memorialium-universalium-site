// Dependency-free XML reader for machine-written XML (Office Open XML). Same code in browser and Node.
// Elements, attributes, text, the five named entities, numeric references, CDATA. Comments and
// processing instructions are skipped. A DOCTYPE (or any other declaration) is rejected, so there is
// no DTD and no entity expansion. Namespaces are not resolved: match on `local`.

/**
 * @typedef {{ name: string, local: string, attrs: Record<string,string>, kids: Array<XmlNode|string> }} XmlNode
 */

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const ATTR = /([^\s=<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const MAX_DEPTH = 256;
const MAX_CODE_POINT = 0x10ffff;

function decodeRef(match, body) {
  if (body[0] !== '#') return ENTITIES[body] ?? match;
  const hex = body[1] === 'x' || body[1] === 'X';
  const code = hex ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
  return Number.isInteger(code) && code > 0 && code <= MAX_CODE_POINT ? String.fromCodePoint(code) : match;
}

/**
 * Decode the five named entities and numeric character references; anything else is left as written.
 * @param {string} s
 * @returns {string}
 */
export function decodeEntities(s) {
  return s.indexOf('&') < 0 ? s : s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|\w+);/g, decodeRef);
}

function tagEnd(src, from) {
  let quote = 0;
  for (let i = from; i < src.length; i++) {
    const ch = src.charCodeAt(i);
    if (quote) { if (ch === quote) quote = 0; }
    else if (ch === 34 || ch === 39) quote = ch;
    else if (ch === 62) return i;
  }
  return -1;
}

function skipTo(src, marker, from, what, at) {
  const end = src.indexOf(marker, from);
  if (end < 0) throw new Error(`xml: unterminated ${what} at ${at}`);
  return end;
}

function openNode(src, lt, gt) {
  const selfClose = src.charCodeAt(gt - 1) === 47;
  const body = src.slice(lt + 1, selfClose ? gt - 1 : gt);
  const sp = body.search(/\s/);
  const name = sp < 0 ? body : body.slice(0, sp);
  if (!name) throw new Error(`xml: empty tag name at ${lt}`);
  const node = { name, local: name.slice(name.indexOf(':') + 1), attrs: {}, kids: [] };
  if (sp >= 0) {
    ATTR.lastIndex = 0;
    const rest = body.slice(sp);
    for (let m = ATTR.exec(rest); m; m = ATTR.exec(rest)) node.attrs[m[1]] = decodeEntities(m[2] ?? m[3]);
  }
  return { node, selfClose };
}

/**
 * Parse an XML document and return its root element.
 * Text is kept verbatim (a trailing space inside `<a:t>` survives); whitespace-only text is dropped
 * only when it contains a newline (pretty-printing).
 * @param {string} src
 * @returns {XmlNode}
 * @throws {Error} naming the character offset: DOCTYPE or other declaration, unterminated or mismatched tags
 */
export function parseXml(src) {
  if (typeof src !== 'string') throw new TypeError('xml: source must be a string');
  const root = { name: '#doc', local: '#doc', attrs: {}, kids: [] };
  const stack = [root];
  const n = src.length;
  const pushText = (s) => { if (s && !(/^\s*$/.test(s) && s.includes('\n'))) stack[stack.length - 1].kids.push(s); };
  let i = src.charCodeAt(0) === 0xfeff ? 1 : 0;
  while (i < n) {
    const lt = src.indexOf('<', i);
    if (lt < 0) { pushText(decodeEntities(src.slice(i))); break; }
    if (lt > i) pushText(decodeEntities(src.slice(i, lt)));
    const c = src.charCodeAt(lt + 1);
    if (c === 33) {
      if (src.startsWith('<!--', lt)) { i = skipTo(src, '-->', lt + 4, 'comment', lt) + 3; continue; }
      if (src.startsWith('<![CDATA[', lt)) {
        const end = skipTo(src, ']]>', lt + 9, 'CDATA section', lt);
        pushText(src.slice(lt + 9, end));
        i = end + 3;
        continue;
      }
      throw new Error(`xml: DOCTYPE and other declarations are not accepted (at ${lt})`);
    }
    if (c === 63) { i = skipTo(src, '?>', lt + 2, 'processing instruction', lt) + 2; continue; }
    const gt = tagEnd(src, lt + 1);
    if (gt < 0) throw new Error(`xml: unterminated tag at ${lt}`);
    if (c === 47) {
      const name = src.slice(lt + 2, gt).trim();
      const top = stack.pop();
      if (stack.length === 0 || top.name !== name) throw new Error(`xml: mismatched </${name}> at ${lt}`);
    } else {
      const { node, selfClose } = openNode(src, lt, gt);
      stack[stack.length - 1].kids.push(node);
      if (!selfClose) {
        if (stack.length >= MAX_DEPTH) throw new Error(`xml: nesting deeper than ${MAX_DEPTH} at ${lt}`);
        stack.push(node);
      }
    }
    i = gt + 1;
  }
  if (stack.length !== 1) throw new Error(`xml: unclosed <${stack[stack.length - 1].name}>`);
  const top = root.kids.find((k) => typeof k !== 'string');
  if (!top) throw new Error('xml: no root element');
  return top;
}

/**
 * Characters of text between the tags of an XML source, without parsing it (white space between
 * elements is not text). One linear scan: a caller can refuse a part that carries far more text
 * than it could mean before paying for a tree of it. Entities are counted as written.
 * @param {string} src
 * @returns {number}
 */
export function xmlTextLength(src) {
  let total = 0;
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    const end = lt < 0 ? src.length : lt;
    if (end > i) {
      let blank = true;
      for (let k = i; k < end && blank; k++) blank = src.charCodeAt(k) <= 32;
      if (!blank) total += end - i;
    }
    if (lt < 0) break;
    const gt = src.indexOf('>', lt + 1);
    if (gt < 0) break;
    i = gt + 1;
  }
  return total;
}

/**
 * Child elements, optionally only those with the given local name.
 * @param {XmlNode|undefined} node
 * @param {string} [local]
 * @returns {XmlNode[]}
 */
export function els(node, local) {
  if (!node) return [];
  return node.kids.filter((k) => typeof k !== 'string' && (!local || k.local === local));
}

/**
 * Follow a path of local names, taking the first matching child at every step.
 * @param {XmlNode|undefined} node
 * @param {...string} path
 * @returns {XmlNode|undefined}
 */
export function el(node, ...path) {
  let cur = node;
  for (const p of path) cur = cur && cur.kids.find((k) => typeof k !== 'string' && k.local === p);
  return cur;
}

/**
 * Attribute value by local name ("r:id" and "id" both answer to "id"); an unprefixed attribute wins.
 * @param {XmlNode|undefined} node
 * @param {string} local
 * @returns {string|undefined}
 */
export function attr(node, local) {
  if (!node) return undefined;
  if (local in node.attrs) return node.attrs[local];
  const suffix = ':' + local;
  for (const key in node.attrs) if (key.endsWith(suffix)) return node.attrs[key];
  return undefined;
}

/**
 * Depth-first walk over a node and all its descendant elements.
 * @param {XmlNode} node
 * @returns {Generator<XmlNode>}
 */
export function* walk(node) {
  yield node;
  for (const k of node.kids) if (typeof k !== 'string') yield* walk(k);
}

/**
 * Concatenated text of a node and its descendants.
 * @param {XmlNode|string|undefined} node
 * @returns {string}
 */
export function textOf(node) {
  if (node === undefined) return '';
  if (typeof node === 'string') return node;
  let out = '';
  for (const k of node.kids) out += textOf(k);
  return out;
}
