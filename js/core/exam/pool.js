// The pool an exam draws from: every item type of every catalogue entry of the chosen lessons that an item
// can be made from and the exam page can show. Each row's spec is lesson-qualified (a pattern's catalogue may
// leave the target and facet on the entry), so the item and its ledger event name the lesson. Pure.
import { cellKey, makeItem, shownOf, PRODUCTION_ITEM_TYPES, ItemError } from '../learn/index.js';
import { relationWord } from './words.js';
import { carriesData } from '../run/integrity.js';

/** A typed item's stem must ask: a question, a blank, or an instruction to type or name something. */
const ASKS = /[?？…]|_{3}|^\s*(type|name|write|введите|назовите|напишите)(?=\s)/iu;

/** The item types the exam page can draw: typed, ordered, a relation, or a choice. */
export const EXAM_TYPES = Object.freeze(['cloze', 'transfer', 'order', 'edge', 'recognise', 'predict']);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

/** The entry's spec for a type with the target (lesson-qualified) and facet the entry gives. */
export function specOf(entry, type) {
  const spec = entry.specs?.[type];
  if (!isObj(spec)) return null;
  const target = { kind: entry.target.kind, id: entry.target.id, lesson: entry.lesson };
  return Object.freeze({ ...spec, target, facet: entry.facet });
}

/**
 * @param {{ id: string, entries: object[] }[]} lessons each lesson with its catalogue
 * @returns {readonly object[]} rows `{ cell, lesson, entry, itemType, spec, facet, target, production }`
 */
export function poolOf(lessons) {
  const out = [];
  for (const l of lessons) {
    for (const entry of list(l.entries)) {
      if (entry.lesson !== l.id) continue;
      for (const itemType of list(entry.itemTypes)) {
        if (!EXAM_TYPES.includes(itemType)) continue;
        const spec = specOf(entry, itemType);
        if (!spec || !makes(itemType, spec)) continue;
        const target = spec.target;
        out.push(Object.freeze({
          cell: `${cellKey(target, entry.facet)}#${itemType}`, lesson: l.id, entry, itemType, spec, facet: entry.facet, target,
          production: PRODUCTION_ITEM_TYPES.includes(itemType),
        }));
      }
    }
  }
  return Object.freeze(out);
}

function makes(type, spec) {
  try { makeItem(type, spec, 0); return true; } catch (e) { if (e instanceof ItemError) return false; throw e; }
}

/** The words of one entry for one type in a language: the type's own, else the entry's. */
function wordsOf(entry, type, lang) {
  const own = entry.texts?.[type] ?? entry.text;
  const words = isObj(own) ? own[lang] : null;
  if (typeof words === 'string') return { prompt: words };
  return isObj(words) ? words : null;
}

/** A name for an option or step id: the entry's words, else its labels in the language. */
const nameOf = (entry, words, field, id, lang) => words?.[field]?.[id] ?? entry.labels?.[lang]?.[id] ?? null;

/**
 * The item as the learner may see it, without its key, in a language; null when the lesson lacks a word of
 * it in that language (an option, a step or a relation unnamed), so nothing English stands on a Russian page.
 * @returns {{ kind: 'text'|'number'|'choice'|'order'|'edge', prompt: string, ... }|null}
 */
export function viewOf(row, seed, lang) {
  const words = wordsOf(row.entry, row.itemType, lang);
  if (!words || typeof words.prompt !== 'string' || !words.prompt.trim()) return null;
  const item = shownOf(makeItem(row.itemType, row.spec, seed));
  const base = { prompt: words.prompt };
  if (item.type === 'cloze') return ASKS.test(words.prompt) && carriesData(row.entry, 'cloze', lang) ? { ...base, kind: 'text' } : null;
  if (item.type === 'recognise' || item.type === 'predict') return named(base, 'choice', 'options', item.options, row.entry, words, lang);
  if (item.type === 'order') return named(base, 'order', 'steps', item.steps, row.entry, words, lang);
  if (item.type === 'edge') return edgeView(base, item, words, lang);
  if (item.type === 'transfer') return transferView(row.entry, item, lang);
  return null;
}

function named(base, kind, field, ids, entry, words, lang) {
  const out = ids.map((id) => ({ id, label: nameOf(entry, words, field, id, lang) }));
  if (out.some((o) => typeof o.label !== 'string' || !o.label.trim())) return null;
  return { ...base, kind, [field]: out };
}

function edgeView(base, item, words, lang) {
  const relations = item.relations.map((id) => ({ id, label: relationWord(id, lang) }));
  if (relations.some((r) => !r.label) || new Set(relations.map((r) => r.label)).size !== relations.length) return null;
  const [from, to] = typeof words.from === 'string' && typeof words.to === 'string' ? [words.from, words.to] : String(base.prompt).split(/ → | · /u);
  if (!from || !to) return null;
  return { ...base, kind: 'edge', from, to, relations, signed: Boolean(item.signed) };
}

function transferView(entry, item, lang) {
  const shown = entry.cases?.[item.case]?.text;
  const words = isObj(shown) ? shown[lang] : null;
  if (!isObj(words) || !words.ask) return null;
  return { kind: 'number', prompt: words.ask, unit: words.unit ?? '', givens: list(words.givens).map((g) => ({ label: g.label, value: g.value })) };
}
