# Pattern B3: evidence map (claim, method, result, limit)

Plan 3.2: the shape of research and contested texts. Primary view: the evidence graph
(`js/figure/evidence-map`). B3 never lifts in 3D.

## Model `mu-evid/1` (schema in prose; checked by `check.js`)

- `methods[]`: `{ id, design, text, sample, measure, quote, measureQuote? }`; design is analytic, simulation,
  experiment, correlational, observational, example or review.
- `claims[]`: `{ id, kind: proposal|finding|assertion, causal, method|null, short, text, quote, quotes?, hedge? }`.
  A claim the document only asserts is `assertion` and has no method.
- `results[]`: `{ id, method, claim, text, quote }`; numbers only from the quote.
- `limits[]`: `{ id, of: claim, effect: weakens|bounds|reverses, text, quote }`; only the document's own limits.
- `relations[]`: `{ id, from, to, type: supports|undermines|qualifies|depends-on, inference, quote|null }`.
- Every text is `{ en, ru }`; every quote is `{ block, text }`, word for word in that source block.

## Rules (`evidenceFaults`)

evid-quote (every quote in its block), evid-finding-method (a finding names its method), evid-result-method
(a result has the method that produced it), evid-causal (a causal claim from a correlational design carries
the document's own hedge), evid-limit (a limit is attached to a claim on the map), evid-number (every number
in a sentence is in a quote of that item, either decimal mark), evid-orphan (no claim joined to nothing),
evid-relation (a relation without a quote is marked an inference), evid-star (the deepest chain is at least
3 links and no claim holds more than 60% of the links), evid-cycle, evid-type, evid-dangling, evid-kind,
evid-design, evid-effect.

## Reveal

One press shows one claim: the conclusion first, then by layer (a claim never before the claim it bears
on: `orderOf`). A claim not yet shown is a pencil outline with "?", never hidden.

## Acts (`items.js`)

attach-method (label), limit-effect (predict), unsupported: the claim a result does not support, because its
claim qualifies or undermines it (diagnose), place-result (edge). All are keyed by the map. They are choice
items, so under the S3 rules they feed calibration and never earn credit toward `secure`.
