# Pattern A9: partition tree

A whole divided by successive criteria into parts: subjects split by the truth and then by a test, cases split by
a key, a budget split by heading. Note 27 calls it the "partition and filter tree" and asks for natural
frequencies: counts flowing through splits, not percentages floating free. The questions a learner should be
able to answer: how many land in each part, what share of one part another part is, and why a share (a
positive test's meaning, an agreement rate) changes when the whole is made differently. A9 is a figure pattern
(plan 3.5: abstract, it never lifts).

## The model, `mu-part/1` (model.js)

- Criteria, each with two values or more and a claim that quotes it (or an INFERENCE).
- Trees, each a root and nodes. A node with `split` is divided by that criterion: its children carry the
  criterion's values, each exactly once (exhaustive, mutually exclusive), and their counts add up to its count,
  exactly. Counts are whole numbers, so every share is an exact ratio.
- A count is `stated` (a quote of its claims writes the number) or `computed` (a sum or a difference of others).
- Rates the document states (`percent`, `digits`): must equal 100 × Σnum / Σden rounded half up, computed on
  integers, and a quote must write them.
- `routeOf` takes an item (criterion → value) down the tree to its leaf; `sumOf` counts any set of nodes.

## Acts (acts.js): every key computed, never stored

| form | type | the learner | credit |
|---|---|---|---|
| branch | derive | types a missing part of a split | yes |
| share | derive | types a percentage of counts (a predictive value) | yes |
| count | derive | types how many a set of groups holds | yes |
| route | transfer | picks the group an item reaches (practice) | no |
| compare | transfer | picks whether a share falls, holds or rises (practice) | no |
| broken | transfer | picks the split that no longer adds up in a changed copy (practice) | no |

A typed answer is right to its digits (shares to one decimal by default), with a point or a comma. Every
question has at least one act that earns credit.

## Picture (figure.js, js/figure/frequency-tree)

A natural-frequency tree. Wide: one column per split, titled by its criterion; leaves stacked; a parent level
with its children; each branch as thick as the share of the whole it carries. Phone: an indented outline, one
row per group, `look` pointing the room's window at the rows a node is about. The node's tree is drawn whole
from the first node: a group not yet reached is a pencil box with a question mark, in its final place. Under
the tree: the stated rates the node and the nodes before it write ("sensitivity: 44 of 51 = 86.3%"), and the
result of each act answered on the way. An asked count shows "?" until answered; a broken copy shows its
changed count, and the failing split is lit only once the act is answered. Two trees with the same groups (the
same study at a lower prevalence) share box ids, so moving between them changes the counts in place.

## Not built

A drag of the base rate (the room hands dragged values only to sampling lessons), an icon array of individuals,
and the 2x2 table beside the tree.
