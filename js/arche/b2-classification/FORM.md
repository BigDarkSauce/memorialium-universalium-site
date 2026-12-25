# Pattern B2: classification matrix with boundary cases

Shape (MP 4.1): taxonomic. A text that sorts things into kinds by stated criteria. Primary view: the matrix
(`js/figure/matrix`). B2 never lifts: a classification has no object.

## Model `mu-class/1`

- `cols`: one measured attribute (`attr`, `name`, `unit`, `min`, `max`) cut into `bands`
  (`{ id, name, min, max, minExcl?, maxIncl?, quote }`). A band holds its lower edge unless `minExcl`, and
  not its upper edge unless `maxIncl`. Its edges are numbers of its own quote.
- `rows`: one attribute with a few values (`{ id, name, clue, quote }`); `hedge` quotes the document's own
  "almost all" when the clue (what you see) is not the criterion itself.
- `classes`: one per cell (`{ id, name, col, row, quote }`).
- `edges`: a number two bands both quote as an edge (`{ id, at, owner, resolved, text, quote? }`). Resolved
  only with the document's quote; otherwise the text says the document leaves it open.
- `items`: rocks (or whatever is sorted) with their values. `basis: 'stated'` for the document's own
  examples (with a quote; a value may be `{ band }` when the document gives only the band) or
  `'illustration'` for an example made for the lesson, said so on screen. A stated `class` must equal the
  computed one unless the document's `exception` is quoted.
- `boundaries`: an item that meets one class's criteria but looks like another (`{ id, item, decides:
  'cols'|'rows'|'clue'|null, resolved, text, quote? }`).
- `mistakes`: a misclassification the document warns about (`{ id, item, wrong, text, quote }`).

## Rules (check.js, lesson.js)

Quotes word for word in their block; band edges in their quote; every id resolves; every value of the
column and every row meets exactly one class (no overlap, no gap, probed at every edge); a shared edge is
named with the band that owns it, and that band holds it; every stated class equals the computed one; no
class without a member; a resolved boundary says what decides it and quotes the document; a mistake's wrong
class really is wrong and quotes the warning. Lesson: steps show only known ids and show every class; cards
keep to 5 and 28 words in English and Russian; a number on a card is in the step's own quotes; the page a
claim is anchored to is its block's page in the source.

## Acts

Room (host.js, room.js, docs/rebuild/PATTERN-CONTRACT.md): `rebuild` (order the bands along the column),
`derive` (type a band's inclusive upper edge that its step's card does not say), `transfer` picks (what
decides a boundary case; which rock was named wrongly), every key computed from the matrix. Page practice
(items.js): sort a rock into its class, the two criteria of a class, what decides a boundary case, which band
owns a shared edge, the wrongly named rock. Session (catalog.js): production only, the band order and each
band's upper edge.
