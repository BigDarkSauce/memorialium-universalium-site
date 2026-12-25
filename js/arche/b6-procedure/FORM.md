# Pattern B6: procedure with decision points and faults

Plan 3.2: shape *procedural*, primary view a decision tree with fault injection. A figure pattern: it never lifts.

## The model, `mu-proc/1` (model.js)

- `items` `[{ id, label, claim, covers? }]`: what is worn; `covers: 'hands'` for gloves.
- `surfaces` `[{ id, label, claim }]`: the surfaces the document says are contaminated.
- `conditions` `[{ id, label, claim, default }]`: yes/no facts a decision tests (a respirator, not a mask).
- `procedures` `[{ id, label, start, wearing, place, claim }]`.
- `steps` `[{ id, procedure, kind, label, claim, ... }]`, `kind` one of:
  - `do`: `next`, and `wears`, `removes`, `requires`, `touches`, `moves`, `at`;
  - `decide`: `test` (`{ condition }` or `{ hands: 'dirty' }`), `yes`, `no`;
  - `clean`: hand hygiene, `next`;
  - `end`: `cleanLast` if the last action before it must be hand hygiene.
- `faults` `[{ id, label, claim, step, change, conditions?, consequence }]`: a slip.
  - `change` is `{ skip: true }` or `{ touch: surface }`.
  - `consequence` is `{ kind, at }`; `kind` is `hands-dirty`, `wrong-place`, `unmet` or `end-unclean`.

## The simulator (`simulate`)

`simulate(model, { procedure, conditions, fault })` runs one procedure and returns the steps taken, the state
after each (hands gloved, clean or dirty; place; what is worn) and the issues. The rules:

- A step handles what it `touches` first, with the hands as they are: a gloved hand may grasp a glove's outside.
- A bare, clean hand that touches a contaminated surface becomes dirty (`hands-dirty` at that step).
  This is an inference from the poster's "contaminated!" lines and its hand-hygiene rule, marked so in the lesson.
- A slip's touch comes after the step, with the hands the step leaves bare.
- A step done where it must not be gives `wrong-place`.
- A step whose `requires` are not worn gives `unmet`.
- An end that wants hand hygiene last, and does not get it, gives `end-unclean`.

## What the checker computes (checkProc, lesson.js)

| code | refused |
|---|---|
| proc-unsound | a procedure done as written, under some condition, already has an issue |
| proc-fault-consequence | a slip's stated consequence is not the first issue its run gives |
| proc-branch-unreached | a decision branch that no run (any condition, no slip or any slip) takes |
| proc-cycle | a step from which no end can be reached |
| proc-unreached | a step not reachable from its procedure's start |
| proc-unsourced, proc-dangling, proc-id, proc-kind | no claim; a reference to nothing; a bad or repeated id; an unknown kind |
| b6-claim, b6-dangling, b6-words, b6-act | a node's claim or steps missing; a card over 5 or 28 words; an act without exactly one computed answer |

## The learner's own work (acts.js)

Acts use the room's types (docs/rebuild/PATTERN-CONTRACT.md) with B6's form:

| form | type | asks | key, computed |
|---|---|---|---|
| order | rebuild | put the pieces in order (their steps leave the flow until answered) | the plain run |
| next | transfer | the step after a given one, after a slip | the run's path |
| predict | transfer | what a run with a slip finds | its first issue |
| diagnose | transfer | which slip produced an observed issue | the one slip whose run gives it |

Only `order` is production; picks are practice under the S3 rules.

## The drawing (figure.js, js/figure/decision-tree)

- **Rows:** each step has its own row, fixed for the lesson. Order is topological; a branch comes before
  the step it returns to.
- **Lanes:** the plain run is on the left lane, branches on the right.
- **Decisions:** diamonds, with the question to their left and "yes" and "no" on the branches.
- **A solved slip:** its run's path is inked, and its first issue is written beside its step.
- **Sheets:** wide 960 by 660 (all rows); compact 376 by 236 (six rows from just above what the node adds);
  thumbnail 160 by 120 (four rows, no words).

## The pipeline (spec.js, prompts/fill-B6.md)

`fromSpec` builds the lesson from a filled spec and runs the whole check against the unit's text. It refuses:

- a quote not in the text;
- a slip whose stated consequence the simulator does not reproduce;
- a link anywhere in the spec.
