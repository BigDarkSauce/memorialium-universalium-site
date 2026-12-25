# Fill pattern B6: a procedure with decision points and faults

You receive one unit of a document: its text, with numbered blocks. Return one JSON object and nothing else.
It describes the procedure the unit states, so that a simulator can run it. Do not write code, links, DOIs or
citations anywhere. Do not add facts the unit does not state.

## What to return (FILL schema of js/arche/b6-procedure/spec.js)

```
{
  "claims":     [{ "id": "c.x", "type": "claim", "name": "...", "provenance": "SOURCE", "quote": "<exact words of the unit>", "anchor": { "page": 1 } }
                 | { "id": "c.y", "type": "claim", "name": "...", "provenance": "INFERENCE", "premises": ["c.x", ...] }],
  "items":      [{ "id", "label": { "en", "ru" }, "claim", "covers"?: "hands" }],
  "surfaces":   [{ "id", "label": { "en", "ru" }, "claim" }],
  "conditions": [{ "id", "label": { "en", "ru" }, "claim", "default": false }],
  "procedures": [{ "id", "label": { "en", "ru" }, "start": "<step id>", "wearing": [item ids], "place": "<word>", "claim" }],
  "steps":      [{ "id", "procedure", "kind": "do" | "decide" | "clean" | "end", "label": { "en", "ru" }, "claim", ... }],
  "faults":     [{ "id", "label": { "en", "ru" }, "claim", "step", "change": { "skip": true } | { "touch": "<surface>" },
                   "conditions"?: { ... }, "consequence": { "kind": "hands-dirty" | "wrong-place" | "unmet" | "end-unclean", "at": "<step id>" } }],
  "nodes":      [{ "id", "question": "q1", "kind", "type", "claim", "needs": [...], "shows": { "procedure", "steps": [...] }, "act"?: {...} }],
  "strings":    { "en": { ... }, "ru": { ... } }
}
```

## Rules the checker enforces (your object is refused otherwise)

1. Every quote is copied word for word from the unit, from one place in it.
2. Every item, surface, condition, procedure, step and slip cites a claim.
3. A step the document gives as a decision ("if", "except for", "when") is a `decide` step with `yes` and `no`.
   A rule like "hand hygiene between steps if hands become contaminated" becomes a check after each step that
   can contaminate the hands.
4. The procedure done as written must give no issue under any condition. Every branch must be taken by some run.
   Every step must reach an end.
5. A slip states its consequence; the simulator runs it, and the first issue it computes must be the stated one.
   A consequence the document does not state is an INFERENCE claim with its premises.
6. Acts use the room's types with B6's form:
   - `{ "type": "rebuild", "form": "order", "procedure", "items" }`;
   - `{ "type": "transfer", "form": "next" | "predict" | "diagnose", ..., "options", "choices" }`;
   - `choices` lists the option ids.
   Each must have exactly one right answer that the simulator computes.
7. Titles have at most 5 words and bodies at most 28, in English and in Russian.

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
