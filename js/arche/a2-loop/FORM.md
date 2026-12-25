# Pattern A2: closed loop

**Shape:** a feedback loop. Variables that rise or fall, joined by signed links that close on themselves. A
loop's sign is the product of its links' signs: a positive loop (no minus link, or an even number) runs away, a
negative one holds a level. Where the document states the rules of the level a negative loop holds, the lesson
shows it as a run.

**View:** a figure, never a lift. A feedback loop is abstract, and no part in `js/parts` is a structure-compiled
picture of one (plan 3.5 allows a lift only where it is taught and adds something).

## Model `mu-loop/1` (model.js)

| field | what |
|---|---|
| `vars[]` | `{ id, label: { en, ru }, at: [col, row] }`: a cell of a 3 by 3 diagram; the middle cell stays empty |
| `links[]` | `{ id, from, to, sign: 1 \| -1, claim }`: every link rests on a quoted claim or an inference |
| `loops[]` | `{ id, links: [ids in order], kind: positive \| negative, claim }`: each link ends where the next begins |
| `run?` | `{ law: 'aimd', start, threshold, capacity, rounds, claims: { start, threshold, capacity, double, add, halve, loss } }` |

The run (`runSeries`): past the capacity a packet is lost and the window halves; below the threshold it doubles;
otherwise it grows by one. Halving and doubling keep the numbers exact.

## What the checker refuses

- a link on no quoted or inferred claim, or joining a variable the model does not have;
- a loop whose links do not close, or whose stated kind its signs contradict; a link on no loop;
- a run parameter on no claim; a run that meets its capacity fewer than twice, or leaves the band it then finds;
- a node showing a link before both its ends are drawn; a card number no quote of its node states;
- cards over 5 / 28 words; a missing Russian string; an act without exactly one computed answer;
- a question with no production act (order, count, window).

## Acts

| form | room type | the learner | key |
|---|---|---|---|
| `order` | rebuild | puts a loop's variables in order from `from` | the loop's own order |
| `count` | derive | types how many links of `loop` turn a rise into a fall | its minus links |
| `window` | derive | types the window after the first loss (`after: 'loss'`) or at the peak | the run |
| `fate` | transfer (practice) | picks whether `loop` holds or runs away | the product of its signs |

Until an act is answered, what gives it away is kept off the sheet: the loop's mark (sign and word) for `count`
and `fate`, the loop's arrows for `order`, the run past the first loss for `window`.

## Drawing (figure.js, figure type `feedback-loop`)

The causal-loop diagram of a textbook: boxes in their cells (pencil "?" until shown), elbow arrows that never
cross a box, a sign on each arrow, a ring with the loop's sign and its word ("runs away" / "holds") in the space
it encloses. The run is a graph under the diagram with the bottleneck and threshold as dashed levels, their
words in a column right of the plot. The wide sheet is spread to at least 600 by 300 units so the room never
draws words past 22 px. A node with `free: ["f.cap"]` carries a slider for the bottleneck; a drag is never the
answer.
