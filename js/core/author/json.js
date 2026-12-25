// Tolerant JSON extraction from a model's answer. Models wrap JSON in prose or a code fence, add
// a trailing comma, or run out of tokens mid-value. extractJson finds the first JSON value, and
// when the text stops early it cuts back to the last complete member and closes what is open,
// reporting `truncated` so the caller never mistakes a partial answer for a whole one.
// Nothing here evaluates text: the only parser is JSON.parse.

const MAX_CHARS = 2_000_000;

/** Thrown when no JSON value can be recovered. `code` is "empty" | "no-json" | "malformed" | "too-large". */
export class JsonExtractError extends Error {
  /** @param {string} code @param {string} message */
  constructor(code, message) {
    super(message);
    this.name = 'JsonExtractError';
    this.code = code;
  }
}

/** The inside of the first code fence, or the text unchanged. An unclosed fence runs to the end. */
function unfence(text) {
  const open = /```[a-zA-Z0-9_-]*[ \t]*\r?\n?/.exec(text);
  if (!open) return text;
  const body = text.slice(open.index + open[0].length);
  const close = body.indexOf('```');
  return close < 0 ? body : body.slice(0, close);
}

/**
 * Walk one JSON value starting at `start`. Returns where it ends, or the last point at which the
 * text could be cut and closed to give valid JSON.
 */
function scan(text, start) {
  const stack = [];
  let inString = false;
  let escaped = false;
  let safe = null; // { pos, closers }
  const closers = () => stack.slice().reverse().join('');
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') stack.push('}');
    else if (ch === '[') stack.push(']');
    else if (ch === ',') safe = { pos: i, closers: closers() };
    else if (ch === '}' || ch === ']') {
      if (stack.pop() !== ch) return { end: -1, safe };
      if (stack.length === 0) return { end: i + 1, safe: null };
      safe = { pos: i + 1, closers: closers() };
    }
  }
  return { end: -1, safe };
}

const tidy = (json) => json.replace(/,(\s*[}\]])/g, '$1');

function parseOrNull(json) {
  try { return { value: JSON.parse(json) }; } catch { /* try the tidied form */ }
  try { return { value: JSON.parse(tidy(json)) }; } catch { return null; }
}

/**
 * Recover the first JSON object or array from text.
 * @param {string} text a model's answer
 * @returns {{ value: unknown, truncated: boolean }} truncated: the text ended inside the value and
 *   only its complete members were kept
 * @throws {JsonExtractError}
 */
export function extractJson(text) {
  if (typeof text !== 'string' || text.trim() === '') throw new JsonExtractError('empty', 'The answer is empty');
  if (text.length > MAX_CHARS) throw new JsonExtractError('too-large', `The answer has ${text.length} characters; the limit is ${MAX_CHARS}`);
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (const candidate of [unfence(clean), clean]) {
    const start = candidate.search(/[{[]/);
    if (start < 0) continue;
    const { end, safe } = scan(candidate, start);
    if (end > 0) {
      const whole = parseOrNull(candidate.slice(start, end));
      if (whole) return { value: whole.value, truncated: false };
      continue;
    }
    if (safe) {
      const partial = parseOrNull(candidate.slice(start, safe.pos) + safe.closers);
      if (partial) return { value: partial.value, truncated: true };
    }
  }
  if (!/[{[]/.test(clean)) throw new JsonExtractError('no-json', 'The answer contains no JSON object or array');
  throw new JsonExtractError('malformed', 'The answer contains text that looks like JSON but cannot be parsed');
}
