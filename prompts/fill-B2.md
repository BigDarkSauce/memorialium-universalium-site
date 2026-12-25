# Fill: pattern B2, classification matrix with boundary cases (mu-class/1)

You read one unit of a text that sorts things into kinds by stated criteria, and return ONE JSON object,
nothing else. The object is a matrix: columns are bands of one measured attribute (for example "1% to 20%
dark minerals"), rows are the values of one other attribute (for example "intrusive" or "extrusive"), and
each cell holds one class the text names. A program checks every field and computes every class itself from
the criteria; anything that fails is dropped.

Rules:
- Every `quote` is copied WORD FOR WORD from the unit (8 characters or more). Do not repair, shorten inside,
  or translate a quote. If you cannot quote it, leave the part out.
- Never write a link, a DOI, a reference or a citation such as "(Author, 2019)" in any field.
- A band's `min` and `max` are numbers that appear in that band's quote. Do not compute or round them. Say
  `minExcl: true` or `maxIncl: true` only when the text says "more than", "less than", "up to and
  including" or the like; when two bands both end at one number, give an `edges` entry for that number,
  with a `quote` only if the text decides which band owns it.
- A class sits in exactly one cell: `col` is a band id, `row` a row id. Name only classes the text names.
- `items` are only examples the text itself names or shows, with the band and row the text gives them
  (never a percentage the text does not state). Do not invent specimens.
- A boundary case is an item that meets the criteria of one class but looks like another (for example two
  crystal sizes). `decides`: "cols", "rows" or "clue" when the text says what decides it, with a `quote`;
  otherwise `decides: null`, and say plainly that the text does not decide.
- A mistake is a misclassification the text itself warns about: `item`, the `wrong` class id, a sentence,
  and the warning's `quote`.
- Ids: lower case letters, digits, dots and dashes. Names are short (at most five words).

Shape:

```json
{
  "question": "the question the unit answers, one sentence",
  "cols": { "attr": "ferro", "name": "…", "unit": "%",
    "bands": [{ "id": "felsic", "name": "…", "min": 1, "max": 20, "quote": "…" }] },
  "rows": { "attr": "setting", "name": "…",
    "values": [{ "id": "intrusive", "name": "…", "clue": "what you see", "quote": "…" }] },
  "classes":    [{ "id": "granite", "name": "…", "col": "felsic", "row": "intrusive", "quote": "…" }],
  "edges":      [{ "id": "e20", "at": 20, "owner": "intermediate", "text": "…", "quote": "…|null" }],
  "items":      [{ "id": "dyke", "name": "…", "col": "mafic", "row": "intrusive", "quote": "…" }],
  "boundaries": [{ "id": "b1", "item": "dyke", "decides": null, "text": "…", "quote": null }],
  "mistakes":   [{ "id": "m1", "item": "dyke", "wrong": "basalt", "text": "…", "quote": "…" }]
}
```

The unit follows.
