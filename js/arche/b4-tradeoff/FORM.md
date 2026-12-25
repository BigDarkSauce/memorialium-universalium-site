# Pattern B4: trade-off map

A document that weighs options: what each does on each criterion, who gains and who pays, and what follows
from the weightings it states (plan 3.2: normative shape). B4 is honest about norms: it never crowns a winner
the document does not crown, it works out what each stated weighting gives, and a cell the document leaves
blank stays blank on the sheet ("not stated"). A trade-off is abstract (plan 3.5): a figure pattern, never a lift.

## Model `mu-trade/1` (model.js)

- `options`, `criteria`, `stakeholders`: `{ id, label: { en, ru } }`. A criterion is phrased so that more is better.
- `cells`: `{ id, option, criterion, level: low | some | high, claim }`. The level is the lesson's reading of the
  quote's words, and the lesson's attribution says so. A blank cell is absent.
- `effects`: `{ id, stakeholder, option, dir: gain | lose, claim }`.
- `weightings`: `{ id, order: [criterion], claim }`, only weightings the document states.
- `conclusions`: `{ id, weighting, among, best, claim, flagged? }`, only conclusions the document draws.

The evaluator: `rankBy(model, order, among)` is lexicographic (the first criterion that tells two options
apart decides); an option whose deciding cell is blank is left unranked and no best is named. `compareOptions`
is Pareto: better somewhere and worse somewhere never dominates, whatever the blanks hold; otherwise a blank
leaves the pair undecided. Nothing blank is ever guessed.

## What the checker refuses (checkTrade, validateB4Lesson)

- A cell or effect resting on neither a quoted claim nor a marked inference; a level other than low, some, high;
  a cell filled twice; a dangling option, criterion or stakeholder; an option or criterion with no cell.
- A stakeholder named with no effect the document states.
- A stated conclusion its own weighting does not give, unless the lesson flags it (to teach the gap).
- A node that shows a cell or effect before its row and column are on the sheet.
- A number on a card that no quote of the node's claims states; titles over 5 words, bodies over 28, in either language.
- An act without exactly one answer the evaluator computes; a question with no production act.

## Acts (acts.js): the room's types, B4's forms

| form | type | the learner | key | credit |
|---|---|---|---|---|
| `rank` | `rebuild` | orders three or more options by a stated weighting | `rankBy(...).order` | yes |
| `count` | `derive` | types how many options the document puts at a level on a criterion | the count (a blank is not counted) | yes |
| `cell` | `transfer` + `choices` | picks the level the document gives a cell, or "not stated here" | the cell's level or `l.unknown` | practice |
| `bearer` | `transfer` + `choices` | picks who gains or pays under an option | the one stakeholder with that effect | practice |
| `dominated` | `transfer` + `choices` | picks the option another beats everywhere, or "neither" | from Pareto; no key when a pair is undecided | practice |

A pick over a closed list is recognition, so B4 does not present one as typing. Until an act is answered, what
would give it away is a "?" on the sheet (a rank's or count's column of levels, a cell act's cell, a bearer's effects).

## Picture (figure.js, js/figure/tradeoff)

- One grid at every node: options as columns, criteria then stakeholders as rows; what is not yet shown is pencil
  "?", so nothing moves. A level is three pips and a word; an effect an arrow and a word; a blank a dashed box
  and "not stated". Never colour alone. A solved rank numbers the columns; a weighed recap frames the criteria.
- The phone's sheet is the same grid with shorter wrapping. A stamp is the grid without words; a focused row or
  column is washed, so every node's stamp differs.

## Pipeline

`fromSpec(spec, unit)` builds and checks a lesson from a model's spec against the unit's text; the prompt is
`prompts/fill-B4.md` (its graph section written by `tools/prompt-build.mjs`).
