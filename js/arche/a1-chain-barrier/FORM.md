# Pattern A1: machine chain across a barrier

The golden exemplar. To build another pattern, copy this folder, rename it, and change only the regions
marked `// FILL` in each file. Keep the file names, the export names and the order of sections. Register
the new folder in `js/arche/index.js`.

| file | answers | exports |
|---|---|---|
| `roles.js` | which roles exist, which are required, who fills them here | `ID`, `TITLE`, `rolesOf(mech)`, `PatternError` |
| `bodies.js` | role to part, which port joins which, which named path each token takes | `PART_PATHS`, `PART_SITES`, `seatedParts`, `streams`, `crowds`, `sitesOf` |
| `layout.js` | the one arrangement, both poses; how deep each side's band is drawn | `layoutOf(seated, sides, { volumeRatio })`, `bandDepths`, `drawnDensity`, `outlineParams` |
| `beats.js` | the skeleton of node kinds; what runs at a node, on which variant, from which counts | `SKELETON`, `begin`, `tick`, `flowing`, `observe` |
| `lifts.js` | which lifts, on what spatial claim, as which stage declaration | `LIFTS`, `liftDecls`, `liftValues` |
| `graph.js` | which counts the linked figures show | `FIGURES`, `figureOf` |
| `contract.js` | what the model represents, assumes, omits, cannot show | `contractFor` |
| `items.js` | which questions it can ask and how each is keyed; the learner's own work at a node | `itemsOf`, `actOf`, `checkAct` |
| `index.js` | assembles the eight; do not change it | `compile`, `frame`, `begin`, `tick`, `setParams`, `items`, `checkAct`, `thumbnailState` |
| `fixture.json` | where the one complete lesson and its walks are | |

## The form (primer section 6), filled for this pattern

```
UNIT            archetype / chain-across-barrier (A1)
SERVES          plan 3.2: "A pattern is a tested schema of roles plus everything that makes it look and behave well."
CHAIN           quote "As it moves, the carriers pump more protons into the thylakoid interior."
                -> claim c.pump (SOURCE, p.2) -> graph node n7 -> role machine (order 2) = entity chain
                -> process pump at chain -> body chain = part cytb6f (F3, PDB 6RQF) seated at membrane.chain by its port mid
                -> reveal n7 (kind run, fires carry and pump) -> pixels: stream proton-pump runs along cytb6f.pump in the
                diagram pose; the crowd proton-in-interior grows; the bar for the interior rises (same count)
                -> map state: not built yet (S3) -> item item.n9 (predict, key computed) -> evidence: not built yet (S3)
PERCEPTUAL CLAIM The learner sees that every proton inside got there through a machine in the membrane, and that the
                crowd is the only thing that turns the last machine.
ROLES           required: barrier, side.high, side.low, machine (one or more), carrier
                optional: return, sink, source, drive, relay, product
JOINS           each seated body: its port `mid` on the membrane's slot of the same id (slots in role order)
                each stream: on a named path of its machine (bodies.js PART_PATHS); each crowd: in a named space of the membrane
ENTERS          membrane at n1 / m1 (the whole); a machine at the node that introduces it, into its slot on the membrane;
                a stream when both its token and its machine are present; a crowd when the carrier and the membrane are;
                an outline (an entity named and not drawn) with the machine before it in the order
FLOWS           photon: outside to psii (split). electron: psii to the chain (split, carry). proton: water to the interior
                (split); stroma to the interior through the chain (pump); interior to the stroma through the synthase
                (synthesise). atp: out of the synthase head (synthesise).
LEARNER ACTS    n5: choose a route (follow one electron, or count the protons); either one leads on to n7.
                n9, m8: predict (light off). m6, m6o: predict the effect of a fault (a leak) on ATP, then on oxygen.
                m9: rebuild the chain in order from memory (key: what feeds what in the mechanism).
                m10: transfer to the mitochondrion (key: a run of the mechanism, named as the variant names it).
                m11: derive the ATP shortfall step by step (every step a declared expression; one step asked).
                Lift handles after n2 and ms (close) and m2 (slice). A wrong try at m9, m10 or m11 can be tried again.
FAILS WHEN      a required role is empty or filled twice (pattern-role); a machine that acts has no body and is not a
                box (pattern-body); a node lifts by a kind this pattern cannot draw, or slices with no machine in focus
                (pattern-lift); the lesson names another pattern (pattern-mismatch)
FIDELITY        psii, chain, synthase: F3 from PDB 3WU2, 6RQF, 6FKF. membrane: F1 (parametric, unverified proportions).
                tokens: F0 glyphs, enlarged. psi: F0 outline, an empty box with a label.
LIFTS           close at n2 on claim c.sealed (closure) and at ms on claim c.sides (sidedness); slice at m2 on claim
                c.ring14 (opening), cut across the ring as a thin slab and read down the rotor's axis. Three in all.
CROWDING        the two bands beside the barrier are drawn as deep as their volumes (the lesson names the ratio in
                pattern.figure.volumeRatio), so equal counts in unequal volumes look as crowded as the bars say.
NODES           the lesson's; the skeleton this pattern expects is beats.js SKELETON
CONTRACT        assumes: one proton pumped per electron; 14 protons per 3 ATP (disputed); a volume ratio of 8; two
                brakes on electron flow. simplifies: the stroma's buffering as one pool. omits: photosystem I's body,
                cyclic electron flow. cannot show: real rates, pH, voltage, energy. Plus the picture's own limits (contract.js PICTURE).
REFERENCE FRAME published depictions of the thylakoid light reactions were not fetched for this build; frames were
                compared with the wave-1 frames and with memory of textbook plates. Unverified.
```
