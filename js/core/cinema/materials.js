/**
 * The materials of the cinema (pure data): what a grain is made of decides how it moves, so a metaphor is acted, not
 * named. Each material carries its colour (mirrored from the --mu-cine-mat-* tokens of css/tokens.css; the shader cannot
 * read CSS, tests/cinema-materials.test.mjs keeps the two equal), its domain (where it belongs in the physical world),
 * the verbs it performs, and the motion weights the particle shader applies (js/cinema/particles.js):
 *
 *   flow    0..1  a slow swirl, as water, ink or smoke moves
 *   fall    0..1  a drizzle that sinks and fades, as ash, snow or dust settle
 *   heat    0..1  rising sparks that flicker and fade, as fire and embers burn
 *   rigid   0..1  grains keep together: no arc, no stagger, no shimmer (stone, iron, glass move as one body)
 *   glint   0..1  a rare sharp sparkle at rest (glass, ice, salt, metal)
 *
 * A material also has a nature (docs/rebuild/cinema/02-MATTER.md): 'grains' stuff is granular by nature and stays grains on screen
 * (sand, ash, fire, starlight); 'body' stuff is a solid or a surface, so once its grains have gathered into a clear shape they solidify into
 * a real object with that material's surface (js/cinema/surfaces.js), act, and dissolve back into grains. And a grain shape, so even loose
 * grains differ: a sand grain, a flake of ash, a shard of glass, a drop of water, a spark, a mote of smoke, a chip of metal, a splinter of wood, a clod of earth.
 *
 *   MATERIALS · materialOf(name) · motionOf(name) -> [flow, fall, heat, rigid] · stamp(form, at, count, name)
 *   SHAPES (grain sprite ids) · blankForm(n) -> { pos, col, mat, glint, shape, body }   (every grain starts as sand, in no body)
 *   markBody(form, at, count, channel)   grains that become a solid body in channel 1..3 (they fade as the body appears)
 */

export const SHAPES = Object.freeze({ grain: 0, flake: 1, shard: 2, drop: 3, spark: 4, mote: 5, chip: 6, splinter: 7, clod: 8 });
const NATURE = { granular: 'grains', fire: 'grains', light: 'grains', shadow: 'grains', vapour: 'grains' };
const SHAPE_OF = { sand: 'grain', ash: 'flake', salt: 'shard', pollen: 'mote', snow: 'flake', chalk: 'flake', glass: 'shard', ice: 'shard', water: 'drop', ink: 'drop', mercury: 'drop', honey: 'drop', fire: 'spark', ember: 'spark', light: 'spark', starlight: 'spark', smoke: 'mote', shadow: 'mote', wood: 'splinter', earth: 'clod' };
const M = (domain, color, [flow, fall, heat, rigid], glint, verbs) => ({ domain, color, motion: Object.freeze([flow, fall, heat, rigid]), glint, verbs: Object.freeze(verbs) });

export const MATERIALS = ({
  sand: M('granular', '#e9c58f', [0, 0.12, 0, 0], 0.05, ['pours', 'drifts', 'settles into heaps']),
  ash: M('granular', '#9d958c', [0.15, 0.7, 0, 0], 0, ['crumbles', 'falls', 'is left after burning']),
  salt: M('granular', '#f3efe6', [0, 0, 0, 0.45], 0.7, ['crystallises', 'dissolves', 'preserves']),
  pollen: M('granular', '#f2d36b', [0.4, 0.1, 0, 0], 0.15, ['floats', 'scatters', 'carries a pattern far']),
  stone: M('solid', '#a69f95', [0, 0, 0, 1], 0.04, ['stands', 'bears weight', 'is carved']),
  iron: M('solid', '#93a0ad', [0, 0, 0, 0.85], 0.3, ['is forged', 'is magnetised', 'links into chains']),
  brass: M('solid', '#d8a95c', [0, 0, 0, 1], 0.45, ['meshes', 'turns', 'ticks']),
  gold: M('solid', '#ffd36b', [0, 0, 0, 0.8], 0.55, ['shines', 'is assayed', 'never rusts']),
  rust: M('solid', '#b8592e', [0, 0.12, 0, 0.6], 0, ['corrodes', 'flakes', 'records time']),
  glass: M('brittle', '#cdeef6', [0, 0, 0, 0.9], 1, ['reflects', 'refracts', 'shatters']),
  ice: M('brittle', '#e2f5ff', [0, 0, 0, 0.7], 0.8, ['freezes', 'branches into crystals', 'melts']),
  chalk: M('brittle', '#ece6da', [0, 0.25, 0, 0.5], 0, ['writes', 'smudges', 'is wiped away']),
  water: M('fluid', '#62bcdc', [0.9, 0, 0, 0], 0.35, ['flows', 'mirrors', 'finds its level']),
  ink: M('fluid', '#7f8ff0', [0.6, 0.1, 0, 0], 0.05, ['spreads', 'stains', 'writes']),
  mercury: M('fluid', '#cbd5de', [0.45, 0, 0, 0.35], 0.75, ['beads', 'merges', 'mirrors']),
  honey: M('fluid', '#f0a530', [0.25, 0.25, 0, 0], 0.2, ['drips', 'slows', 'keeps what falls in']),
  smoke: M('vapour', '#80838f', [0.85, 0, 0.18, 0], 0, ['rises', 'curls', 'veils']),
  snow: M('vapour', '#f2f6ff', [0.2, 0.55, 0, 0], 0.3, ['falls', 'drifts', 'buries']),
  fire: M('fire', '#ff7438', [0.1, 0, 1, 0], 0, ['burns', 'fuses', 'consumes']),
  ember: M('fire', '#ff9a4a', [0, 0, 0.5, 0.25], 0, ['smoulders', 'glows', 'survives the fire']),
  light: M('light', '#bfe3ff', [0, 0, 0, 0], 0.45, ['shines', 'reveals', 'travels straight']),
  starlight: M('light', '#fff1d0', [0, 0, 0, 0.2], 0.9, ['twinkles', 'arrives from far', 'maps the sky']),
  shadow: M('shadow', '#4a3c63', [0.2, 0, 0, 0], 0, ['follows', 'hides', 'outlines']),
  thread: M('fibre', '#7fe0cf', [0.08, 0, 0, 0.3], 0.1, ['ties', 'weaves', 'leads back']),
  root: M('organic', '#9a7650', [0.04, 0, 0, 0.6], 0, ['branches', 'feeds', 'grows from one seed']),
  leaf: M('organic', '#86b86f', [0.15, 0, 0, 0.2], 0, ['unfolds', 'turns to the light', 'falls']),
  wax: M('organic', '#f0deb5', [0, 0, 0, 0.7], 0.1, ['takes an imprint', 'seals', 'melts']),
  // Sawn timber (planks, beams, seesaws, yokes, sluice gates, fences, stakes, scaffolds, bows): not bark, which is root.
  wood: M('timber', '#b8875a', [0, 0, 0, 0.9], 0.02, ['is sawn into planks', 'bears a load', 'floats']),
  // Soil and mud: heaped, trodden, a bed for water.
  earth: M('soil', '#7b5b3e', [0, 0.08, 0, 0.55], 0, ['is dug', 'holds water', 'is heaped and trodden']),
});
Object.freeze(MATERIALS);

for (const [name, m] of Object.entries(MATERIALS)) {
  Object.defineProperty(m, 'nature', { value: NATURE[m.domain] ?? 'body', enumerable: true });
  Object.defineProperty(m, 'shape', { value: SHAPE_OF[name] ?? 'chip', enumerable: true });
  Object.freeze(m);
}
const SAND = MATERIALS.sand;

export function materialOf(name) {
  const m = MATERIALS[name];
  if (!m) throw new RangeError(`no material "${name}"`);
  return m;
}

export const motionOf = (name) => materialOf(name).motion;

/** A form of n grains, every grain sand at the origin and dark. */
export function blankForm(n) {
  const mat = new Float32Array(n * 4); const glint = new Float32Array(n).fill(SAND.glint);
  for (let i = 0; i < n; i += 1) mat.set(SAND.motion, i * 4);
  const shape = new Float32Array(n).fill(SHAPES[SAND.shape]);
  return { pos: new Float32Array(n * 3), col: new Float32Array(n * 3), mat, glint, shape, body: new Float32Array(n) };
}

/** Grains [at, at + count) gather into the solid body of a channel (1..3): they fade out as that body solidifies. */
export function markBody(form, at, count, channel = 1) {
  if (!(channel >= 1 && channel <= 3)) throw new RangeError('a body channel is 1, 2 or 3');
  form.body.fill(channel, at, at + count);
  return form;
}

/** Give grains [at, at + count) of a form the motion of a material (positions and colours are left alone). */
export function stamp(form, at, count, name) {
  const m = materialOf(name);
  for (let i = at; i < at + count; i += 1) { form.mat.set(m.motion, i * 4); form.glint[i] = m.glint; if (form.shape) form.shape[i] = SHAPES[m.shape]; }
  return form;
}
