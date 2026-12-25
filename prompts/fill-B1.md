# Fill pattern B1: chronology with sources

You are given one unit of a document: its text, with its slides or pages numbered. Fill a JSON object that turns
the unit into a dated chronology. Return JSON only, with exactly these fields:

- `span`: `{ "from": <year>, "to": <year> }`, whole years that contain every date below.
- `claims`: the statements the lesson rests on. Each is
  `{ "id", "type": "claim", "name", "provenance", "quote", "anchor": { "slide": n } }`.
  - `provenance` is `SOURCE` when `quote` is copied word for word from the unit, and `INFERENCE` when it is not.
  - An INFERENCE has no quote, and names its `premises`: ids of SOURCE claims.
- `actors`: `{ "id", "name": { "en", "ru" }, "born"?, "died"?, "claim"? }`. Give a lifetime only if the unit states it.
- `events`: `{ "id", "label": { "en", "ru" }, "when", "claim", "actors"? }`.
  - `when` is `{ "from": "YYYY" | "YYYY-MM" | "YYYYs", "to"?, "basis" }`.
  - `basis` is `"stated"` only when the year stands in the claim's quote, and `"computed"` when you add a stated offset to a stated year (give `from_year` and `offset`).
  - Otherwise it is `"inference"`, with an INFERENCE claim.
- `relations`: `{ "id", "from", "to", "type": "causes" | "before" | "leads-to", "claim", "mechanism"? }`.
  - A cause needs a quoted claim.
  - If the cause is your inference, give `mechanism` in both languages: how one brought about the other.
- `sources`: the documents the unit itself names as evidence. Each is
  `{ "id", "label", "kind": "primary" | "secondary", "made", "about": [event ids], "claim", "witness"? }`.
  `witness` is a SOURCE claim saying the maker took part.
- `nodes`: the reasoning steps, in order. Each is
  `{ "id", "question": "q1", "kind", "type", "claim", "needs": [previous id], "shows": { "events", "relations", "sources" }, "act"? }`.
  - Acts are `place` (an event), `order` (three to five events), `source` (a source, with three options, each with the kind it stands for), or `anachronism` (three statements of an actor taking part in an event).
- `strings`: `{ "en": {...}, "ru": {...} }`.
  - Give `<node>.title` (at most 5 words) and `<node>.body` (at most 28 words) for every node.
  - Give a label for every option and statement.

Rules the checker enforces (the lesson is refused otherwise):
- `span.from` and `span.to` are whole numbers (`1894`, not `"1894"`), and every date below lies inside them.
- A source's `made` is a date written exactly like an event's `when`: `{ "from": "1917", "basis": "stated" }`.
  Every source has `label: { "en", "ru" }` and cites a claim.
- Every node has `claim`: the id of one entry of `claims`.
- `basis: "stated"` only when every year the date names stands word for word in its claim's quote. If the quote
  states one year of a range, date the event by that year alone, or mark the range as an inference.
- An INFERENCE claim always names its `premises` (one or more SOURCE claim ids). If you cannot name them,
  leave the claim out.

Rules:
- Never write a URL, a DOI, a citation or a reference list. Name a source only by what the unit itself says.
- Copy quotes exactly; never improve them.
- Do not add facts the unit does not state. A date you work out is a computed or inferred date, and must be marked as one.
- Every act must have exactly one right answer that follows from the dates. Do not say which one it is: the program computes it.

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
