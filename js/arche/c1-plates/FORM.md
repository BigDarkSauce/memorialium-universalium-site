# Pattern C1: computed plates

Made for the Gödel, Escher, Bach course (docs/rebuild/look/geb/NOTE.md, accepted by the owner 2026-12-24). A lesson
whose subject is a formal object that can be computed: a string game, a code, a canon, a figure and its ground, a
network, a machine. Each question opens with an original dialogue between Figure and Ground; then each node shows
one plate at one step. A figure pattern: it never lifts (plan 3.5).

## Model `mu-plate/1` (model.js, kinds/)

`{ format: 'mu-plate/1', plates: [{ id, kind, label: { en, ru }, ...what the kind reads }] }`. A kind is a module in
`kinds/` with `check`, `steps`, `answer`, `test`, `order`, `facts`, `draw`; its numbers come from `js/core/geb`.
Kinds: `dialogue`, `miu-tree`, `miu-chain` (more as lessons need them; each one tested in tests/c1-plates.test.mjs).

## Nodes and acts

`node.shows: { plate, step?, marks? }`. An act names a plate and an `ask` the plate's kind answers:

| form | type | the learner | key |
|---|---|---|---|
| `value` | `derive` | types a number (`digits`, default 0) | `kind.answer(plate, ask)`, rounded half up |
| `order` | `rebuild` | orders `items` (their `values`) | `kind.order(plate, ask, values)`; items listed in that order |
| `pick` | `transfer` + `choices` | picks one of `options` (practice) | the only option whose value passes `kind.test` |

While an act waits, its plate is drawn with `hide: ask`: the kind keeps the answer off the plate.

## What the check refuses (validateC1Lesson)

The core's knowledge and reasoning checks and every quote word for word; a plate its kind refuses (a chain step that
does not follow, an unknown kind); a node citing an unknown claim or showing an unknown plate or step; titles over 5
words, bodies over 28, in either language; an act without exactly one computed key; a question with no typed or
ordered act; a number on a card that no quote of its node states and no plate it shows computes; a typed act whose
card states its own key; and the shared rules (numbers elsewhere, arithmetic that closes, mixed scripts).
