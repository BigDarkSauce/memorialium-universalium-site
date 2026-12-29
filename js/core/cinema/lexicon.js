/**
 * The concrete vocabulary metaphors are drawn from (pure data). An anchor of a metaphor palette must be a tangible thing
 * or a natural phenomenon, never an abstraction, so every anchor noun has to stand in this lexicon: the owner's eight
 * domains (2026-12-25) and a free list of further concrete things, grown as episodes need them. A noun that is not here
 * is refused by js/core/cinema/metaphor.js until it is added (and so looked at).
 *
 *   DOMAINS: [{ id, title, groups: [{ title, nouns }] }] · FREE: [{ title, nouns }] · isConcrete(noun) · domainOf(noun)
 */
const words = (s) => Object.freeze(s.split(',').map((w) => w.trim()).filter(Boolean));
const G = (title, list) => Object.freeze({ title, nouns: words(list) });

export const DOMAINS = Object.freeze([
  Object.freeze({ id: 'earth', title: 'Earth, minerals and matter', groups: Object.freeze([
    G('Granular and loose', 'sand, dust, ash, silt, gravel, salt, soot, powder, grit, chalk, sawdust, soil, loam, mud, peat, pollen, sediment, crumbs, filings, iron filings, confetti, sugar, flour'),
    G('Solid and heavy', 'stone, boulder, pebble, bedrock, iron, steel, lead, clay, slate, granite, ore, coal, flint, marble, brick, concrete, bronze, copper, gold, silver, anvil, ballast'),
    G('Fragile and sharp', 'glass, shards, porcelain, ceramic, bone, shell, splinters, rust, patina, tarnish, crystals, quartz, obsidian, fossil, eggshell, paper, parchment, foil, ice'),
  ]) }),
  Object.freeze({ id: 'water', title: 'Water, ice and fluids', groups: Object.freeze([
    G('Bodies and currents', 'ocean, sea, river, creek, brook, tide, current, eddy, whirlpool, undertow, swell, surf, wake, ripple, flood, deluge, drought, well, spring, puddle, swamp, marsh'),
    G('Vapour and weather', 'mist, fog, steam, vapour, dew, rain, drizzle, downpour, cloudburst, frost, rime, sleet, hail, snow, slush, avalanche, glacier, icicle, permafrost'),
    G('Thick liquids', 'ink, oil, grease, sap, resin, amber, tar, pitch, brine, acid, poison, venom, wax, tallow, mercury, quicksilver, honey, nectar, milk, wine, vinegar, blood, sweat, tears, bile, marrow'),
  ]) }),
  Object.freeze({ id: 'fire', title: 'Fire, heat and light', groups: Object.freeze([
    G('Combustion and heat', 'fire, flame, spark, ember, cinder, smoke, fumes, haze, scorch, char, blaze, wildfire, hearth, furnace, kiln, forge, match, wick, candle, torch, lantern'),
    G('Light and optics', 'sunlight, moonlight, starlight, beam, ray, glare, gleam, glint, glow, flicker, flash, flare, beacon, spotlight, prism, spectrum, mirage, halo, aurora'),
    G('Dark and shadow', 'shadow, silhouette, shade, eclipse, dusk, twilight, dawn, midnight, abyss, void, veil, curtain'),
  ]) }),
  Object.freeze({ id: 'air', title: 'Air, sky and sound', groups: Object.freeze([
    G('Air and movement', 'wind, breeze, gust, gale, draft, squall, tempest, hurricane, tornado, whirlwind, dust devil, zephyr, updraft, breath, sigh, gasp, ozone'),
    G('Atmosphere and acoustics', 'sky, horizon, cloud, thunder, lightning, echo, hum, chime, bell, gong, tuning fork'),
  ]) }),
  Object.freeze({ id: 'fibre', title: 'Fibres, textiles and bindings', groups: Object.freeze([
    G('Strands and materials', 'thread, yarn, silk, wool, cotton, linen, hemp, twine, string, rope, cord, cable, wire, filament, hair, strand, ribbon, lace, gauze, felt, velvet, burlap, leather'),
    G('Structures and connections', 'knot, tangle, snarl, web, spider web, net, mesh, weave, loom, shuttle, seam, stitch, hem, patchwork, quilt, fabric, cloth, tapestry, canvas, shroud, bandage, tether, leash, chain, link, shackle, noose, braid'),
  ]) }),
  Object.freeze({ id: 'organic', title: 'Botanical, organic and biological', groups: Object.freeze([
    G('Wood and plants', 'root, taproot, seed, acorn, sprout, sapling, trunk, bark, timber, wood grain, branch, limb, twig, leaf, petal, thorn, briar, vine, ivy, moss, lichen, fungus, mycelium, spore, husk, chaff, straw, hay, reed, bamboo, tree rings, fern, pine cone, sunflower'),
    G('Growth, decay and anatomy', 'mould, rot, blight, compost, scar, scab, callus, bruise, wound, pulse, heartbeat, vein, artery, nerve, spine, rib, skeleton, skull, skin, hide, scales, feathers, cocoon, chrysalis, shed skin, nest, hive, honeycomb, ant, anthill, bee, cell, egg, embryo, fingerprint'),
  ]) }),
  Object.freeze({ id: 'building', title: 'Architecture, thresholds and containers', groups: Object.freeze([
    G('Boundaries and passages', 'wall, fence, gate, door, threshold, doorway, window, pane, frame, sill, roof, ceiling, floor, foundation, pillar, beam, arch, bridge, staircase, ladder, path, trail, crossroads, labyrinth, maze, tunnel, trench, moat, keystone, scaffold'),
    G('Vessels and barriers', 'vessel, cup, bowl, jar, bottle, flask, pitcher, cauldron, crucible, sieve, strainer, filter, funnel, sponge, cage, prison, lock, key, latch, bolt, hinge, armour, shield, mask, mirror, lens, mould, cast, seal, signet ring, stamp'),
  ]) }),
  Object.freeze({ id: 'tools', title: 'Tools, mechanisms and weights', groups: Object.freeze([
    G('Machines and motion', 'gear, cog, spring, coil, pendulum, metronome, compass, needle, magnet, lever, pulley, fulcrum, wheel, axle, rudder, sail, anchor, brake, throttle, flywheel, fuse, circuit, ratchet, music box, clockwork, piano roll, punched card, typewriter, abacus, odometer'),
    G('Instruments and force', 'blade, knife, sword, dagger, edge, razor, pin, nail, screw, wedge, chisel, hammer, axe, saw, file, sandpaper, whetstone, scale, balance, plumb line, spirit level, ruler, tally stick, bead, domino, die, counter'),
  ]) }),
]);

/** Concrete things beyond the owner's list, found while writing palettes (kept apart so they can be reviewed). */
export const FREE = Object.freeze([
  G('Optical toys and images', 'kaleidoscope, hall of mirrors, camera obscura, photograph, negative, stencil, silhouette cut-out, shadow puppet, tracing paper, map, globe, hologram, magnifying glass'),
  G('Nested and repeating things', 'nesting dolls, onion, shell spiral, nautilus, fern frond, snowflake, coastline, cauliflower, tree of rivers, delta, echo chamber, mirror tunnel'),
  G('Earth in motion', 'volcano, lava, geyser, quicksand, sand dune, landslide, earthquake, fault line, stalactite, cave, canyon, tide pool, waterfall, iceberg, meteor, comet, orbit, planet, moon'),
  G('Workshop and home', 'printing press, quipu, movable type, rubber stamp, carbon paper, wax seal, jigsaw puzzle, puzzle piece, card deck, hourglass, candle clock, sundial, water clock, spinning top, yo-yo, dominoes, marbles, chess pieces, origami, paper chain, bellows, kettle, thermometer, barometer, weathervane, lighthouse, tollgate, turnstile, conveyor belt, assembly line, water wheel, windmill, mill wheel, millstone, telescope, microscope, film strip, record groove, gramophone, organ pipe, harpsichord, violin string, drum skin'),
  G('Instruments, keepsakes and paths', 'violin, phonograph, record player, gramophone record, goblet, wine glass, music box, organ pipe, harpsichord, abacus, slide rule, typewriter, telephone, television, cairn, staircase, stair, ladder, milestone, signpost, knotted cord, oyster, pearl, die, dice, bell jar, lantern, mirror'),
  G('Creatures, valves and pipes', 'hawk, eagle, owl, wasp, beetle, moth, crab, tortoise, sloth, faucet, tap, valve, pipe, siphon, pump, sluice gate, weir, millrace, bucket, stele, scroll, codex, tablet of clay, inkwell, quill'),
  G('Living crowds', 'ant colony, beehive, flock of starlings, school of fish, termite mound, coral reef, slime mould, ant trail'),
  // Added for Conscious Mind, Resonant Brain (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 1), each a thing you can touch.
  G('Waterworks, play and craft', 'water, cistern, tank, trough, dam, dike, aqueduct, canal, seesaw, carousel, yoke, bow, lid, table, cake, spice rack, meadow, orchard, footprints, stepping stones, rope bridge, theatre seats, mosaic, rubber sheet, railway, bonfire, campfire, measuring chain, surveyor\'s stake, trellis'),
  // Added for the GEB foundations programme (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 6), each a thing you can touch.
  G('Workshop, office and play', 'type case, composing stick, printing forme, switchboard, switch, lamp, dial, socket, diving bell, key ring, ledger, logbook, wax tablet, comb, peg, name tag, rack, drawer, desk, turntable, film reel, light table, easel, camera, corridor, terrace, tower, stilts, courthouse, running track, tile, necklace, zipper, marble run, garden bed, jukebox, plate'),
  // Added for the CMRB foundations programme (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 6), each a thing you can touch.
  // The plan's capacitor and spark gap are left out as too technical: the cistern carries the membrane and a flint strikes the spark.
  G('Laboratory, field and house', 'basin, battery, blotting paper, buoy, chalk board, chute, collar, compass needle, cork, drain, firefly, float, footpath, fountain, fuse cord, gauge, harp, ledge, light switch, market stall, mousetrap, pail, pegboard, picket fence, plank, pointer, pole, post, protractor, rain gauge, reservoir, ridge, rod, sand ripples, scoop, screen, seed pod, sheet, shelf, slit, snowball, sombrero, sprinkler, stained glass window, stylus, sun, tipping bucket, tray, wagon wheel, zebra'),
  G('A wood and its ground', 'tree, canopy, seedling, slope'),
  G('A reef stone and its crusts', 'crust, rim, reef stone'),
  G('Two bubbles on a pipe', 'soap bubble, soap film, balloon, rubber band'),
  G('A net in still water', 'stream'),
  G('A rubber cord in a frame', 'rubber cord, brass ring, hook, crank, rail, spool, callipers, bread'),
  G('Two crystals in a jar', 'crystal'),
  G('Two pits in wet sand', 'pit, windlass'),
  G('Two brushes on one beat', 'brush, bristle, ferrule, felt pad, dab, desk, roller'),
  G('Four boats on a quay', 'boat, oar, quay, bollard, walker, oilskin'),
  G('A bakery', 'oven, loaf, basket'),
  G('A tent and a stone channel', 'tent, guy rope, iron ring, channel, kerb, milestone'),
  G('A fold, a ploughed field and a hearth', 'sheepfold, sheep, hurdle, plough, ploughshare, furrow, bank, chimney'),
  G('Blocks, a wave tank and a floating bridge', 'wooden block, match rack, wave tank, plunger, floating bridge, tow'),
  G('A bee garden and a garden fountain', 'clover, spout, bamboo tube, stepping stone'),
  G('A wall fountain and a small stage', 'water channel, stage, dancer, profile gauge, ball'),
  G('An espalier and a chain of beacons', 'espalier, bud, hill, woodpile, fire basket'),
]);

const ALL = new Map();
for (const d of DOMAINS) for (const g of d.groups) for (const w of g.nouns) if (!ALL.has(w)) ALL.set(w, d.id);
for (const g of FREE) for (const w of g.nouns) if (!ALL.has(w)) ALL.set(w, 'free');

export const isConcrete = (noun) => ALL.has(String(noun).trim().toLowerCase());
export const domainOf = (noun) => ALL.get(String(noun).trim().toLowerCase()) ?? null;
