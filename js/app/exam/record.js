// The exam record on this device: the papers sat, each with the answers given, how sure, the results once it
// is handed in, and whether its attempts are in the ledger. Kept apart from the ledger (the ledger holds what
// was answered; this holds which answers were a paper). The demo clock writes its own record, as it writes
// its own ledger. Read field by field; anything that is not a paper is dropped, never trusted.
import { makePaper } from '../../core/exam/index.js';

export const EXAM_KEY = 'mu.exam.v1';
export const DEMO_EXAM_KEY = 'mu.exam.demo.v1';
const MAX_PAPERS = 40;
const MAX_CHARS = 2_000_000;
const ANSWER = (v) => typeof v === 'string' ? v.slice(0, 200) : Array.isArray(v) ? v.slice(0, 20).map((x) => String(x).slice(0, 120)) : v && typeof v === 'object' ? { relation: String(v.relation ?? '').slice(0, 60), ...(v.sign !== undefined ? { sign: Number(v.sign) } : {}) } : null;

/** A stored sitting rebuilt from its seed by the pure core, so a stored key or a stored item is never read. */
function sittingOf(raw, pool) {
  const p = raw?.paper;
  if (!p || typeof p !== 'object' || !Number.isInteger(p.seed) || !Array.isArray(p.lessons) || !Number.isFinite(p.at)) return null;
  const paper = makePaper({ pool, lessons: p.lessons.filter((x) => typeof x === 'string'), events: raw.events ?? [], now: p.at, seed: p.seed, size: p.size, lang: p.lang === 'ru' ? 'ru' : 'en', timed: Boolean(p.timed) });
  if (paper.items.map((i) => i.cell).join('|') !== String(p.cells ?? '')) return null;
  const n = paper.items.length;
  const answers = Array.from({ length: n }, (_, i) => ANSWER(raw.answers?.[i]));
  const confidence = Array.from({ length: n }, (_, i) => ([1, 2, 3].includes(raw.confidence?.[i]) ? raw.confidence[i] : null));
  return { paper, recent: raw.events ?? [], answers, confidence, handedIn: raw.handedIn === true, written: raw.written === true, results: null };
}

/** What is stored of a sitting: the seed and what was given, never a key. */
const storedOf = (s) => ({
  paper: { seed: s.paper.seed, lessons: s.paper.lessons, at: s.paper.at, size: s.paper.blueprint.size, lang: s.paper.lang, timed: s.paper.timed, cells: s.paper.items.map((i) => i.cell).join('|') },
  events: s.recent, answers: s.answers, confidence: s.confidence, handedIn: s.handedIn, written: s.written,
});

/**
 * @param {{ get: Function, set: Function }} storage @param {string} key
 * @returns {Promise<{ sittings: () => object[], save: (list: object[]) => Promise<void>, damaged: boolean }>}
 */
export async function openRecord(storage, key, pool) {
  let damaged = false;
  let list = [];
  const text = await storage.get(key);
  if (typeof text === 'string') {
    try {
      if (text.length > MAX_CHARS) throw new RangeError('too large');
      const file = JSON.parse(text);
      list = (Array.isArray(file?.sittings) ? file.sittings : []).slice(-MAX_PAPERS).map((r) => sittingOf(r, pool)).filter(Boolean);
    } catch { damaged = true; list = []; }
  }
  return {
    damaged,
    sittings: () => list,
    async save(next) {
      if (damaged) return;
      list = next.slice(-MAX_PAPERS);
      await storage.set(key, JSON.stringify({ format: 'mu-exam-record/1', sittings: list.map(storedOf) }));
    },
  };
}
