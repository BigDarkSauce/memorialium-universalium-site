# Pattern A4: transformation with conservation

A mass carried through a chain of steps, with one element followed through every step: carbon in a gallon of
fuel, part of it burned, the burned part joined by oxygen from the air into carbon dioxide. The lesson's claim
is that nothing of the element is made or lost: what comes out is what went in, plus what the reaction took from
outside. Note 27's "transformation with conservation"; plan 3.2.

## View

A figure (`view: 'figure'`), never a lift: no structure-compiled part for a molecule exists in `js/parts`, and a
mass balance is abstract (plan 3.5). Figure type `mass-balance` (`js/figure/mass-balance/`): rows of bars on one
scale, each as long as its mass; the product's bar is made of its parts, each part starting where the bar it came
from would put it, so the carbon in the gas lines up under the burned carbon and the oxygen under the oxygen
taken from the air. Below, the reaction and its weights. A row not yet shown is a pencil outline; a row an act
asks about is drawn without its bar and with a "?" until answered (a product asked for hides its parts too).

## Model `mu-conserve/1` (`model.js`)

| part | holds |
|---|---|
| `element` | the element followed (C) |
| `species` | `atoms` (whole numbers) and `mw`, a number stated, or computed from stated numbers (O2: 44 − 12) |
| `reactions` | reactants and products with counts; must balance in atoms and in weight, exactly |
| `inputs` | the mass of the element fed in (2,421 g of carbon in a gallon of gasoline) |
| `streams`, `steps` | a chain from one `source`: `split` keeps a stated share, `react` turns a stream by its reaction |
| `behaviours` | results the document states (8,788 g of CO2); the run must give them within the tolerance |

Arithmetic is exact (`rational.js`): a decimal is read as the fraction it writes (0.99 = 99/100), so carbon in
equals carbon out at every step as an equality, not within a tolerance.

## Acts (`acts.js`)

| form | type | the learner | key |
|---|---|---|---|
| `order` | rebuild | puts the steps in order | the chain the streams force (unique, or no key) |
| `mass` | derive | types a stream's mass | the exact run, rounded half up to `digits` |
| `air` | derive | types what a reaction takes from outside | the exact run |
| `fault` | transfer (pick: practice) | finds the step of a worked version that loses the element | the one step whose result is not what conservation gives from the result before it |

Every question needs a production act (`order`, `mass`, `air`). A `fault` working is the lesson's own example:
its node cites an ILLUSTRATION claim.

## Check (`lesson.js`)

Knowledge and reasoning graphs (core validators), quotes word for word against the source, the model check
above, references from nodes into the model, card lengths (5 / 28 words), every number on a card stated by a
quote of its node (an ask may also show its working's own numbers), the acts, attribution in both languages,
and every picture drawable on every sheet in both languages.

## Not built

Balancing by typed coefficients (a `balance` form) is not built: the shipped lesson's reaction (C + O2 → CO2)
is balanced by inspection, so the act would teach nothing. Multi-element bookkeeping beyond the one element
followed, and energy budgets, are not modelled.
