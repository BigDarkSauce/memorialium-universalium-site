# Pattern A3: stocks and flows

An amount held (a stock) and the flows that fill and drain it: water in a lake, nitrogen in a bay, money in a
fund. The question a learner should be able to answer: where does the stock settle, how fast does it get
there, and what change to a flow would hold it somewhere else. A3 is a figure pattern (plan 3.5: abstract, it
never lifts).

## The model, `mu-stock/1` (model.js)

- Stocks, each with a unit and a starting amount; optionally a shown unit (`show`: the amount divided by `per`,
  times `scale`, e.g. moles in a volume as µM).
- Flows, each joining one stock to the outside, under one rate law of a closed set:
  `constant` (a fixed size), `proportional` (k × stock, out), `difference` (k × (stock − target), out: mixing
  toward an outside level).
- Every number is stated by a quote of its claims, or worked out from stated numbers (`calc`: `mul`, `div`,
  `perTime` for "a 26-day exchange time" → a rate per year). Unit-conversion constants (365, 1000) need no quote.
- Behaviours: what the document says the stock does (a flow's size at the start, a budget that closes, a level
  it settles at). The model must reproduce each within its stated tolerance, or the lesson is refused.
- A what-if changes one flow. The flows it keeps carry `held`, naming an ASSUMPTION claim; every node of a
  what-if cites it.
- `equilibriumOf` is exact (each stock's balance is linear in its level). `simulate` is classic RK4 at the
  model's fixed step. `timeToShare` reads the integrator.

## Acts (acts.js): every key computed, never stored

| form | type | the learner | credit |
|---|---|---|---|
| order | rebuild | puts flows in order of size, largest first | yes |
| calc | derive | types a number worked out from the node's quotes | yes |
| level | derive | types where the stock settles after the what-if | yes |
| time | derive | types the time to cover a share of the way | yes |
| set | derive | types the flow size that holds an example target (an ILLUSTRATION claim) | yes |
| shape | transfer | picks the path the stock takes (practice) | no |

A typed answer is right to the act's own digits, with a point or a comma. Every question has at least one act
that earns credit.

## Picture (figure.js, js/figure/stock-flow)

The textbook drawing: the stock as a box with its level shaded in it; each flow a pipe with a valve, from a
source or to a sink (a dot: outside the model), as thick as its size, labelled with its size. Below, the stock
against time: the level today, the balance, the run with nothing changed, the what-if's run, where it settles,
the half-way time, the example load. Every flow keeps its place from the first node (a flow not yet shown is a
pencil pipe with no words). A layer an act asks about appears only once the act is answered; while the
settling level is asked, the what-if's run is drawn only for its first third.

Wide: inflows from the left, outflows to the right. Phone: inflows from above, outflows below; the drawing ends
within 220 units so the room's window shows it whole, and `look` points the window at the part a node adds.

## Not built

A live drag of a flow's size on the graph. The room hands dragged values (`free`) only to a sampling lesson
(`js/room/model-kind.js` `selfHeld`), so A3 asks the target load as a typed number instead.
