# Pattern B7: assembly (parts, dependencies, tests)

Something put together from parts in an order, probed once it is whole, then broken on purpose to see what a
mistake costs (plan 3.2 "assembly", plan 3.10 "build, probe, disassemble, deliberate misassembly with a
consequence ledger"). The first lesson is a series electrical loop: a source, two resistors and a meter, from the
US Navy's NEETS module 1, chapter 3.

## View

A figure (`view: 'figure'`). The room hosts a pattern-owned model only as a figure: its 3D stage is driven by a
`mu-mech/1` mechanism (A1) and no contract exists yet for a pattern to hand it parts. So the assembly is a
schematic, the textbook's own form (figure 3-17), drawn by the figure type `circuit-loop`
(`js/figure/circuit-loop/`): the source on the left edge, the other parts around the loop in its order, each with
its standard symbol (plates, a zigzag, a box with a wire through it, a circle with A). A part not yet placed stands
out of its place in pencil with its name; a wire not yet joined is a pencil dash; joining moves the part into the
loop. A fault is drawn where it is: an open fuse with a gap, an open part crossed out, a short as a bypass around
its part. The readings stand beside the loop; a reading an act asks about shows "?". A stamp draws each reading as
a bar, so nodes that differ only in what they read still stamp differently.

## Model `mu-assembly/1` (`model.js`)

| part | holds |
|---|---|
| `circuits` | parts in loop order, exactly one source; resistors' `ohms` a number stated, computed (10,010 − 10) or an illustration; a fuse or meter is ideal (no resistance while whole: an INFERENCE claim says so) |
| `cases` | a circuit as assembled (`fault: null`) or with a fault made on purpose: `open` a part, or `short` it |
| `assembly` | the circuit put together, and its steps: `after` (dependencies), `places` (parts), `joins` (wires `a|b`) |
| `behaviours` | readings the document states (10 Ω, 2 A, 10 V across R2; the applied voltage across an open) |

The simulator is exact (A4's `rational.js`): total resistance is the sum, current the voltage over it, a drop the
current times the resistance; an open part stops the current and takes the whole applied voltage; a shorted part
counts as no resistance. With no stated voltage (`volts: null`) the current is not invented: only resistances and
ratios of current are known. `ledgerOf(model, case)` writes the consequence ledger of a misassembly: the loop as it
was, the intervention, what changed (loop resistance, the voltage across each part), the outcome (the current, or
its ratio), and the principle (the case's claims).

## Checks (`lesson.js`, `model.js`)

- every number stated by a quote of its claims, computed from stated numbers (the arithmetic closes), or an
  illustration citing an ILLUSTRATION claim;
- the steps place every part once and join every wire of the loop once, no step waits for a later one, and some
  order builds the loop;
- every behaviour the document states is what the simulator gives;
- a fault opens or shorts a part that is not the source; every part, step and case cites a claim;
- cards: titles at most 5 words, bodies at most 28; every number on a card or in an ask written by a quote of its
  node; every model label in both languages;
- acts: the room's type, exactly one computed key, the pick's `choices`, and at least one production act per
  question.

## Acts (`acts.js`)

| form | type | the learner | key |
|---|---|---|---|
| `order` | rebuild | puts the assembly steps in an order | any order keeping every dependency is right; the key shown is one of them, and the room says other orders work |
| `reading` | derive | types `rt`, `current`, `drop`/`across` a part, or the `ratio` of currents against `versus` | the simulator, to `digits` |
| `misassemble` | transfer (practice) | predicts what the meter does when the case's fault is made | the simulator: zero, same, more or less |
| `diagnose` | transfer (practice) | picks the open part from the readings across each part | the one part the applied voltage stands across |

Production (credit): `order`, `reading`. The picks are practice under the S3 rules.

## Session items (`items.js`)

An edge item per wire of the loop (which part comes next on the one path), the order item, a cloze per reading,
and the picks as recognition.

## Lesson

`examples/slices/s7-b7-circuit.lesson.json` (room: `room.html?lesson=s7-b7-circuit`), source snapshot
`s7-b7-neets.source.json`, the PDF in `s7-b7-neets/`.
