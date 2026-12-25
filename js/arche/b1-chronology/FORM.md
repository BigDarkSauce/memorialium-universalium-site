# Pattern B1: chronology with sources

Plan 3.2: shape *historical*, primary view a timeline with source cards. A figure pattern: it never lifts.

## The model, `mu-chron/1` (model.js)

- `span` `{ from, to }`: whole years, the axis of every picture of the lesson. Positions never move.
- `events` `[{ id, label {en, ru}, when, claim, actors? }]`. `when` is
  `{ from: 'YYYY' | 'YYYY-MM' | 'YYYY-MM-DD' | 'YYYYs', to?, approx?, basis }`.
- `basis` says where the date comes from:
  - `stated`: every year of the date stands in the claim's quote (checked);
  - `computed`: `from_year + offset`, and `from_year` stands in the quote ("a year before the Bolsheviks existed", written 1902);
  - `inference`: the claim is an INFERENCE with premises.
- `actors` `[{ id, name, born?, died?, claim? }]`: lifetimes as the source states them.
- `relations` `[{ id, from, to, type: causes | before | leads-to, claim?, mechanism? }]`. A cause has a quoted claim,
  or an INFERENCE claim and a `mechanism` that says how it worked.
- `sources` `[{ id, label, kind, made, about, claim, witness?, attribution? }]`.

## What the checker computes (checkChron, lesson.js)

| code | refused |
|---|---|
| chron-date | an unreadable date, or a range that ends before it starts |
| chron-date-unstated | a "stated" year that its quote does not state |
| chron-date-basis | a computed date not computed from a quoted year; an inferred date whose claim is not an inference |
| chron-order | a cause or a "before" that starts after what it leads to has started |
| chron-cause-bare | a cause with neither a quote nor an inference with its mechanism |
| chron-anachronism | an actor acting outside the lifetime the model states |
| chron-source-early | a source made before what it shows |
| chron-source-kind | a stated kind (primary, secondary) the dates and the witness deny |
| chron-span, chron-id, chron-dangling | a date off the axis; a bad or repeated id; a reference to nothing |
| b1-claim, b1-dangling, b1-words, b1-act | a node's claim or shown items missing; a card over 5 or 28 words; an act without exactly one computed answer |

## Sources

A source is **primary** when it was made during what it shows or within `PRIMARY_YEARS` (2) after, or when a
quoted claim (`witness`) says its maker took part, however late they wrote. Otherwise it is **secondary**.
This is the project's rule, stated here so it can be argued with. It is not a quotation from the deck. Its
purpose is that a stated kind can be checked: Breshkovsky's 1917 memoir of the 1870s is primary because she
writes "we workers among the people"; without that quote the dates would make it secondary.

## The learner's own work (acts.js)

| act | asks | key, computed |
|---|---|---|
| place | type the year of an event (hidden on the line until answered) | the year of its date |
| order | put events in order (they leave the line until answered) | the order of their dates; ties either way |
| source | primary or secondary, and why | the option whose kind `sourceKindOf` gives |
| anachronism | which statement cannot be true | the one whose actor would act outside a stated lifetime |

## The drawing (figure.js, js/figure/timeline)

- **Wide sheet:** 960 by 640, labels in straight columns above their dates.
- **Compact sheet:** 376 by 230; only what the node adds is named.
- **Thumbnail:** 160 by 120, marks only.
- Event ids are mark ids, so an event keeps its place from node to node.
- Relations are arcs below the axis: causes are thick, others thin.
- Source cards hang below the arcs. A card is drawn without its kind while an act asks about it.

## The pipeline (spec.js, prompts/fill-B1.md)

`fromSpec` builds the lesson from a filled spec and runs the whole check against the unit's own text. A quote
that is not in the text, a date its quote does not state, or a link anywhere in the spec is refused with faults.
