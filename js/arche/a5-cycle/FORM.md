# Pattern A5: cycle on state axes

A working cycle drawn on two state axes and returning to its start: a heat engine on temperature–entropy (T–s)
axes, as a thermodynamics text draws it. The question a learner should be able to answer: what limits how much
of the heat put in can come out as work, and is a claimed engine possible? A5 is a figure pattern (plan 3.5): a
state diagram is a 2D picture and no structure-compiled engine exists in `js/parts`, so it never lifts.

## The model, `mu-cycle/1` (model.js)

- Two axes (`x` is entropy s, `y` is temperature T, drawn from absolute zero so the area under a leg is heat).
- States (corners), each naming two numbers of a case; legs join them under a law: `isothermal` keeps T,
  `adiabatic` (reversible) keeps s. Only T–s axes are built: other axes (P–V) would need a gas model.
- Cases: the same cycle with different numbers (the inventor's engine, the steam plant). A number is
  `stated` (a quote of its claims states it), `computed` (`add`, `sub`, `mul`, `div` of stated literals or other
  names, e.g. °R = °F + 460) or `illustration` (the document gives no value: where the entropy axis starts).
- Behaviours: what the document states (an efficiency, a temperature). The cycle must reproduce each, rounded
  half up to its digits, or the lesson is refused.
- Every check is exact (A4's rational arithmetic): the loop closes from the start state; each leg keeps what its
  law keeps; the heat of a leg is the area under it, (T₁ + T₂)/2 × Δs; the net work is the sum of the heats and
  equals the enclosed area (the first law); η = W/QH equals 1 − TC/TH for two isotherms.

## Acts (acts.js): every key computed, never stored

| form | type | the learner | credit |
|---|---|---|---|
| order | rebuild | puts the legs in order from the start state | yes |
| corner | derive | types a corner's value (a temperature in °R) | yes |
| eta | derive | types the cycle's efficiency in percent | yes |
| work | derive | types the net work per cycle | yes |
| verdict | transfer | says whether a claimed efficiency is possible (practice) | no |
| broken | transfer | picks the leg that breaks its law in a drawing with one corner moved (practice; an ILLUSTRATION) | no |

A typed answer is right to the act's own digits, with a point, a comma or a percent sign. Every question has at
least one act that earns credit.

## Picture (figure.js, js/figure/state-cycle)

The textbook T–s plate: numbered corners, legs as arrows round the loop with their words outside it (along the
leg's outward normal), heat in and heat out as washed areas down to absolute zero, the net work as the area
inside. A leg or corner not yet shown is pencil, so nothing moves. The wide sheet's right column holds a key of
the two laws and the area, then the readouts (TH, TC, QH, QC, W, η, always of the true cycle, in that order);
what an act asks is a "?" until it is answered. The phone sheet drops the key and opens its window on the loop,
or on the readouts when a readout is asked. A stamp is the wide picture without its words.

## Words and numbers (lesson.js)

Titles at most 5 words and bodies at most 28, within the room's character budget, in English and Russian. Every
number on a card is stated by a quote of that node's claims. Russian control names carry no Latin symbols (the
room's language check), so Russian leg names say "у горячего источника" rather than "при TH".
