# Fill pattern B5: a close reading of a passage

You receive one unit of a document that quotes a passage (a poem, a speech, a page of prose) and reads it: its
text, with numbered blocks. Return one JSON object and nothing else. It sets out the passage as the unit prints
it, marks the spans the unit comments on, and records the unit's readings of them. Do not write code, links,
DOIs or citations anywhere. Do not add facts or readings the unit does not state; a reading of your own is an
INFERENCE claim with its premises, and says so (`"by": "ours"`).

## What to return (FILL schema of js/arche/b5-close-reading/spec.js; the model is mu-read/1)

```
{
  "claims":      [{ "id": "c.x", "type": "claim", "name": "...", "provenance": "SOURCE", "quote": "<exact words of the unit>", "anchor": { "page": 1, "block": 12 } }
                  | { "id": "c.y", "type": "claim", "name": "...", "provenance": "INFERENCE", "premises": ["c.x", ...] }],
  "passage":     { "claim": "<a claim quoting the passage>", "title": { "en", "ru" }, "author": "...", "stanzas": [["<line>", ...], ...] },
  "devices":     [{ "id": "simile", "label": { "en": "simile", "ru": "сравнение" } }, ...],
  "frames":      [{ "id": "formal" | "thematic" | "historical" | ..., "label": { "en", "ru" } }],
  "annotations": [{ "id": "a.x", "line": 7, "text": "<words exactly as in that line>", "nth"?: 2,
                    "device": "<device id>" | null, "note"?: { "en", "ru" }, "sound"?: "<rhyme sound>", "claim": "c.x" }],
  "readings":    [{ "id": "r.x", "claim": "c.x", "frame": "<frame id>", "by": "document" | "ours", "spans": ["a.x", ...],
                    "evaluative": true | false, "computed"?: { "scheme": "ababcc" } }],
  "nodes":       [{ "id", "question": "q1", "kind", "type", "claim", "needs": [...], "shows": { "stanza": 1 | null, "glosses": ["a.x"], "rhyme"?: true, "letters"?: true }, "act"?: {...} }],
  "strings":     { "en": { ... }, "ru": { ... } },
  "attribution": { "en": "<author, title, licence, adapted>", "ru": "..." }
}
```

## Rules the checker enforces (your object is refused otherwise)

1. Every quote is copied word for word from the unit, from one place in it. Each stanza of the passage, its lines
   joined by spaces, stands in the unit exactly as printed.
2. A span's `text` stands in its `line` exactly once, or `nth` says which occurrence. Lines count from 1 through
   all the stanzas.
3. A device comes from `devices`; a span with no device (`null`) carries a `note` of at most 24 characters in
   English and Russian. A span's text is at most 34 characters.
4. A rhyme mark (device `rhyme`) stands on the last word of its line and names the sound it shares. A stated
   scheme (`computed.scheme`) must equal the scheme counted from the stanza's rhyme marks.
5. A reading rests on one or more spans. `by: "document"` needs a SOURCE claim (the unit says it); `by: "ours"`
   needs an INFERENCE claim. An evaluative reading of ours rests on two spans or more.
6. Every reading names a frame of the list, and every frame is used.
7. Acts use the room's types with B5's form, each with exactly one right answer computed from the model:
   - `{ "type": "derive", "form": "line", "annotation": "a.x" }`: the learner types the line number;
   - `{ "type": "derive", "form": "count", "device": "rhyme", "stanza": 1 }`: the number of different end sounds;
   - `{ "type": "rebuild", "form": "argument", "items": [device ids], "claims": { "<device id>": "c.x" } }`: the order
     in which the unit presents them, from the claims' anchors (page, block), which must follow the text;
   - `{ "type": "transfer", "form": "device", "annotation": "a.x", "options": [...], "choices": [...] }`;
   - `{ "type": "transfer", "form": "frame", "reading": "r.x", "options": [...], "choices": [...] }`.
   Every question has at least one `derive` or `rebuild` act; `choices` lists the option ids.
8. Card titles have at most 5 words and bodies at most 28, in English and Russian; a `derive` node has
   `<node>.ask` in both languages.

<!-- graph rules: written by tools/prompt-build.mjs from js/core/reason; do not edit by hand -->
## The reasoning nodes (checked by the program; any other value is refused)

Allowed kinds: `pose`, `predict`, `whole`, `part`, `zoom`, `derive`, `transform`, `run`, `vary`, `repeat`, `reveal`, `contrast`, `name`, `formula`, `break`, `recap`, `rebuild`, `transfer`
Allowed types: `concept`, `mechanism`, `condition`, `evidence`, `principle`, `assumption`, `outcome`, `alternative`

- One question per unit: every node has `"question": "q1"`. Do not write a `questions` field.
- Ids are plain words, letters, digits, `.`, `-` and `_`: `n1`, `n2`, ... Never reuse an id, and never use `q1` for a node.
- `needs` names only earlier nodes. The first node needs nothing; every other node needs the one before it.
- A node with an act takes the kind its act asks for: `place` → `predict`, `next` → `predict`, `predict` → `predict`, `order` → `rebuild`, `source` → `reveal`, `anachronism` → `transfer`, `diagnose` → `contrast`, `count` → `derive`, `sign` → `predict`, `cut` → `transfer`, `rank` → `rebuild`, `cell` → `predict`, `bearer` → `name`, `dominated` → `contrast`, `calc` → `derive`, `level` → `derive`, `time` → `derive`, `set` → `derive`, `shape` → `predict`, `evaluate` → `derive`, `rule` → `transform`, `fault` → `contrast`, `fire` → `rebuild`, `break` → `contrast`, `mass` → `derive`, `air` → `derive`, `branch` → `derive`, `share` → `derive`, `route` → `transfer`, `compare` → `predict`, `broken` → `contrast`, `atoms` → `derive`, `carrier` → `name`, `way` → `predict`, `flux` → `derive`, `rate` → `derive`, `drop` → `derive`, `corner` → `derive`, `eta` → `derive`, `work` → `derive`, `verdict` → `transfer`, `window` → `derive`, `fate` → `predict`, `reading` → `derive`, `misassemble` → `predict`, `ratio` → `derive`, `distance` → `derive`, `side` → `predict`, `part` → `name`.
- The last node is the answer: a `recap` of type `outcome`.

A graph the checker accepts:

```json
[
 {
  "id": "n1",
  "question": "q1",
  "kind": "whole",
  "type": "concept",
  "needs": []
 },
 {
  "id": "n2",
  "question": "q1",
  "kind": "part",
  "type": "evidence",
  "needs": [
   "n1"
  ]
 },
 {
  "id": "n3",
  "question": "q1",
  "kind": "part",
  "type": "mechanism",
  "needs": [
   "n2"
  ]
 },
 {
  "id": "n4",
  "question": "q1",
  "kind": "recap",
  "type": "outcome",
  "needs": [
   "n3"
  ]
 }
]
```
<!-- end graph rules -->
