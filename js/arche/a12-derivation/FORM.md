# Pattern A12: derivation chain

A document that derives a result step by step: from premises (relations it states, assumptions, definitions)
through steps that each apply one named rule to earlier lines (note 27, A12; plan 3.2). The learner sees the
derivation set out as a textbook sets it, a numbered column of lines with each step's rule and cited lines flush
right, and works through it: evaluates a line at given values, rebuilds the order, names a step's rule, finds a
slipped step. A derivation is abstract (plan 3.5): a figure pattern; it never lifts into 3D.

## Model `mu-deriv/1` (model.js, algebra.js)

- `symbols`: `{ name: domain }`, domain `positive` | `corr` (strictly between -1 and 1) | `real` | `count` (2 up).
- `lines`: `{ id, kind, claim, say: { en, ru }, formula?, box?, lead? }` and one of `lhs` + `rhs` (an equation),
  `eqs` (a premise's equalities), `cond` (a condition), `estimates` (an estimator: `{ population: statistic }`).
  A step adds `rule`, `from` (the line it transforms first, then the lines that justify it), `with`, `by`.
  `formula` names a compiled formula (`assets/formulas/<id>.json`, `tools/formula.mjs`); `box` records its size
  so the sheet does not move when the file arrives (a test holds `box` and the file together).
- `results`: the steps that are the derivation's results.
- `example`: `{ values, items: [{ id, expr, digits, show, close?, claim, say }] }`, the document's worked example.

Expressions are the safe expression language (`js/core/util/expr.js`): parsed to data, evaluated, never run.

## What the checker refuses (checkDeriv, validateA12Lesson)

- A step whose rule, applied to the lines it cites, does not give what it states. Rules: `substitute`
  (every replaced name stated by a cited line), `estimate` (every replaced name named by a cited estimator),
  `expand`, `factor`, `simplify` (both sides keep their value), `sqrt-both`, `multiply-both`, `divide-both`
  (with `by`), `negate` (the opposite condition), `rearrange` (a condition true at the same points).
  Equality is checked exactly in rational arithmetic where the expressions allow it (+ - * / and whole powers),
  else at 24 seeded rational points inside each symbol's domain; conditions by their truth at 96 seeded points.
  Sampling is evidence, not proof: a rule that differs only on a boundary (`<` against `<=`) is not told apart.
- A step citing a later line; an unknown rule; a result that is not a step; a symbol with no known domain.
- A worked-example value not equal to its expression rounded half up; written arithmetic (`close`) that does
  not give the shown number on the shown numbers; a shown number its claim's quote does not state.
- A node showing a step before every line it cites is on the sheet; a carried line (`shows.carried`) no node
  of an earlier question (`after`) has shown.
- A number on a card stated by no quote of its node and given by no act (`act.at`).
- Titles over 5 words, bodies over 28, in English or Russian; a missing attribution.
- An act without exactly one computed answer; a question with no production act (evaluate or order).

## Acts (acts.js): the room's types, A12's forms

| form | type | the learner | key |
|---|---|---|---|
| `evaluate` | `derive` | types the value of a line at `at` (or of a worked-example item) | computed, rounded half up; a typed value that rounds to it is right |
| `order` | `rebuild` | puts the lines in order | the one order their citations allow |
| `rule` | `transfer` + `choices` | picks the rule of a step (practice, no credit) | the checked step's rule |
| `fault` | `transfer` + `choices` | picks the first line that no longer follows once `corrupt` is made (practice) | computed by checking the slipped derivation |

The session catalogue adds production items: each checked step's rule by name (cloze, English or Russian),
the evaluated value (cloze), the order (order).

## Picture (figure.js, js/figure/derivation-tree/chain.js)

- A question's sheet holds all its lines from its first node: shown lines typeset (or, until the formula file
  arrives, a quiet box of the recorded size), the rest in pencil with "?" and a faint rule where their tag will
  go, so nothing moves. Each row: its number, its line (a lead such as "reject H0 if" before a condition), and
  its rule with the lines it cites, flush right ("factor (4)"; "our line" when the paper skips it). The node's
  own lines are washed and barred. A carried line says where it comes from.
- The worked example sits under a rule, one line of arithmetic per item, pencil until shown.
- An unanswered act keeps its answer off: an evaluated line, an asked rule ("?"), every line for the order act.
  The fault act writes the slipped derivation out in words and, once answered, marks the first failing line.
- A new step's sides arrive from the sides of the line it transforms (`fromCopy`, term by term: `lhs`, `rhs`).
- Wide sheet at least 52 em of its words wide (the room fits a short derivation by width: words stay under 22 px);
  the phone's sheet runs the tag under each line and fits its formulas to the width.
- Stamps are the wide picture without its words; the band and bar of the node's own lines make each differ.

## Pipeline

`fromSpec(spec, unit)` builds and checks a lesson from a model's spec against the unit's text; the prompt is
`prompts/fill-A12.md` (its graph section written by `tools/prompt-build.mjs`). A compiled lesson's formulas
are written out until a later step compiles them (`tools/formula.mjs` is an authoring tool, not run on a spec).
