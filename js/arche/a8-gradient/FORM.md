# Pattern A8: gradient across a barrier

A difference across a barrier drives a flux down the gradient: heat through a wall, a solute through a
membrane, water through soil, current through a conductor. The question a learner should be able to answer:
which way does it run, how much crosses, and which part of the barrier holds it back. A8 is a figure pattern:
the conduction drawing says what the gradient does, and no structure-compiled part (`js/parts`) stands for a
concrete floor or a composite wall, so a 3D body would be invented (plan 3.5 allows a lift only where it adds).

## The model, `mu-gradient/1` (model.js)

- One algebra, a closed set of laws: `fourier` (temperature), `fick` (concentration), `darcy` (pressure or head),
  `ohm` (voltage). Each law names the units that may drive it; the check refuses others.
- A case: two sides (each `held` at its value, or with a `capacity` that warms or cools as heat flows), the
  difference (both sides' values, or a stated `drive`), an optional area, and layers listed from the first side
  to the second, each with a thickness and a coefficient.
- Each layer resists by its thickness over its coefficient (`perLength` converts the thickness to the
  coefficient's length unit: inches to feet, 12). Resistances in series add; the flux per area is the
  difference over their sum; the rate is the flux times the area; a layer's drop is the flux times its
  resistance. The flux always runs from the higher side to the lower.
- Every number is stated by a quote of its claims or worked out from stated numbers (`calc`: `mul`, `div`);
  conversion constants (12, 100, 1000, 60, 3600) need no quote.
- Behaviours: what the document states (a flux, a rate, a layer's resistance, a drop). The model must reproduce
  each within its tolerance, or the lesson is refused.
- Two held sides have no equilibrium: the flux is steady. Sides with a capacity approach one temperature
  (`equilibriumOf`, the capacity-weighted mean) along an RK4 run at the model's step (`simulate`), conserving
  what they hold together. The shipped lesson's sides are held (the handbook's examples are steady), so the
  integrator is exercised by tests, not by the lesson.

## Acts (acts.js): every key computed, never stored

| form | type | the learner | credit |
|---|---|---|---|
| way | transfer | picks which way the flux runs | no (practice) |
| order | rebuild | puts layers in order of resistance, largest first | yes |
| flux | derive | types the flux per area (or after a what-if `set`, the lesson's ILLUSTRATION) | yes |
| rate | derive | types the flux through the whole area | yes |
| drop | derive | types the part of the difference across one layer | yes |

A typed answer is right to the act's own digits, with a point or a comma; a thousands space or comma is
accepted. Every question has at least one act that earns credit. A node may let the learner drag a layer's
thickness (`free`): the slider starts at the layer's own thickness, never on the key, and the typed answer
stays the credited act.

## Picture (figure.js, js/figure/gradient-wall)

The textbook conduction drawing: a warm side and a cool side (tinted panels), the wall of layers between them
(each as wide as its thickness, a thin one raised to a visible minimum), the profile of the driving quantity
falling through the layers in step with their resistance, and the flux as an arrow from the warm side. Every
node of a case is drawn on one scale, the thickest that case's wall ever is, so a thicker floor looks thicker
and nothing jumps between nodes. Each layer's words stand in a column below the wall, on a leader, so thin
layers never crowd their names. A layer not yet shown is a pencil outline with no words; the arrow, profile,
flux, rate, resistances and drops appear only once the act that asks about them is answered.

## Not built

Cylindrical walls (the handbook's pipe examples), parallel resistances, convection films at the faces, and a
lesson whose sides hold a capacity.
