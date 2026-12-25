# Pattern A11: causal chain

A document that explains an outcome by a chain of causes, each with its mechanism or its evidence
(note 27, A11; plan 3.2). The learner sees variables that rise or fall and signed arrows between them, and works
out what an intervention does downstream. A causal chain is abstract (plan 3.5): it is a figure pattern and
never lifts into 3D.

## Model `mu-cause/1` (model.js)

- `vars`: `{ id, label: { en, ru } }`, something that can rise or fall.
- `links`: `{ id, from, to, sign: 1 | -1, claim, how?, evidence?, when?, delay?, feedback? }`.
  `how` is the claim that states the mechanism; `evidence` the claims that report a measurement or study.
- `conditions`: `{ id, label, default }`, a link with `when` carries an effect only while its condition is on.
- `effects`: `{ id, set: { var, dir }, cut?, var, dir, claim, exception? }`, what the document says follows.

`propagate(model, { set, cut, conditions })` follows every simple path from the set variable: a variable
reached only by paths of one sign moves that way; by paths of both signs it is `mixed` (reported, never
guessed); not reached, `none`.

## What the checker refuses (checkCause, validateA11Lesson)

- A link whose claim is neither quoted nor marked as an inference.
- **No cause without a mechanism or evidence**: a link naming neither `how` nor `evidence`.
- A sign other than +1 or -1; a dangling variable, link or condition; a variable on no link.
- A stated effect that propagation does not reproduce, unless the document's own exception is quoted.
- A loop not named as feedback (`feedback: true` on the link that closes it); a loop is otherwise A2's.
- A node showing a link before both of its variables are on the sheet.
- A number on a card that no quote of the node's claim (or `also` claims) states; "CO2" and "pH" are names.
- Titles over 5 words, bodies over 28, in English or Russian.
- An act without exactly one answer that propagation computes; a question with no production act.

## Acts (acts.js): the room's types, A11's forms

| form | type | the learner | key |
|---|---|---|---|
| `order` | `rebuild` | orders the variables of a chain from cause to effect | the one path from `from` to `to` (three or more) |
| `count` | `derive` | types how many of `among` move `want` after `set` | a number from propagation |
| `sign` | `transfer` + `choices` | picks how `target` moves (practice, no credit) | the computed direction |
| `cut` | `transfer` + `choices` | picks the link whose cut spares `stop` but not `keep` (practice) | the one option that does |

Every question has an `order` or a `count`, so credit toward "secure" is reachable.

## Picture (figure.js, js/figure/causal-chain)

- Wide sheet runs across: one column per layer (a cause before its effects), the whole chain from the first
  node with what is not yet shown in pencil "?", so nothing moves. Signs on the arrows (+, −); a dashed arrow
  rests on evidence alone; a cut arrow is marked ×. A run marks each shown variable with ↑, ↓ or ±.
- Phone sheet runs down and holds only what is shown; an arrow that skips a row runs along a side gutter so no
  arrow crosses a box.
- An unanswered sign act keeps its target in pencil; an unanswered order act keeps its chain's arrows off.
- Stamps are the wide picture without words, with directions as triangles, so every node's stamp differs.

## Pipeline

`fromSpec(spec, unit)` builds and checks a lesson from a model's spec against the unit's text; the prompt is
`prompts/fill-A11.md` (its graph section written by `tools/prompt-build.mjs`).
