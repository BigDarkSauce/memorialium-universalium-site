# Fill: pattern B3, evidence map (claim, method, result, limit)

You read one unit of a research text and return ONE JSON object, nothing else. The object maps the
argument: what is claimed, how each claim was found, what was found, what the text itself says limits it,
and how the claims bear on each other. A program checks every field; anything that fails is dropped.

Rules:
- Every `quote` is copied WORD FOR WORD from the unit (12 characters or more). Do not repair, shorten
  inside, or translate a quote. If you cannot quote it, leave the item out.
- Never write a link, a DOI, a reference or a citation such as "(Author, 2019)" in any field.
- A number in `text` must appear in that item's quote (or its method's quote). Do not compute numbers.
- `kind`: "finding" (the text reports how it was found: give its `method`), "proposal" (what the text puts
  forward), "assertion" (stated without a method in this unit: cited, "generally accepted", argued).
- `causal: true` only if the claim says one thing makes another happen. If its method is correlational,
  give `hedge`: the text's own words that limit the causal reading.
- `design`: analytic, simulation, experiment, correlational, observational, example, review.
- A limit is the text's own statement (not yours). `effect`: "weakens" (true but less certain), "bounds"
  (true only within a range), "reverses" (the opposite holds).
- Relations: `type` is supports, undermines, qualifies, depends-on; `from` bears on `to`. Give a `quote`
  when the text itself makes the link; otherwise `quote: null` (it is then shown as an inference).
- Build a chain, not a star: what qualifies a finding hangs under that finding, not under the conclusion.
- Ids: lower case letters, digits, dots and dashes; claims start with `k.`, methods `m.`, results `r.`,
  limits `l.`, relations `e.`. `short` is a title of at most five words.

Shape:

```json
{
  "question": "the question the unit answers, one sentence",
  "methods":   [{ "id": "m.sim", "design": "simulation", "text": "…", "sample": "…|null", "measure": "…|null", "quote": "…", "measureQuote": "…|null" }],
  "claims":    [{ "id": "k.main", "kind": "finding", "causal": false, "method": "m.sim", "short": "…", "text": "…", "quote": "…", "quotes": [], "hedge": null }],
  "results":   [{ "id": "r.one", "method": "m.sim", "claim": "k.main", "text": "…", "quote": "…" }],
  "limits":    [{ "id": "l.one", "of": "k.main", "effect": "bounds", "text": "…", "quote": "…" }],
  "relations": [{ "id": "e.one", "from": "k.limit", "to": "k.main", "type": "qualifies", "quote": "…|null" }]
}
```

The unit follows.
