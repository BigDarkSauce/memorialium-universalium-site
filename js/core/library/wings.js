/**
 * The wings of the Memorialium (pure; docs/rebuild/library/00-DESIGN.md, Wings): a ring of Camillo theatres round one
 * rotunda. Each wing is the same theatre built in its own stone and metal, lit by lamps that burn with their own salt
 * (the flame test: sodium gold, strontium crimson, boron green...), crowned by its own medallion and furnished with its own
 * table, so that no two wings can be mistaken for each other. Camillo's seven planets give the first seven wings their
 * signs and numerals; the eighth is the sphere of the fixed stars. A wing keeps its numeral whatever else is added or
 * taken away, so "the copper wing, III" always means the same place.
 *
 *   STYLES (8, in the order new wings take them) · styleOf(id) · nextStyle(usedIds) -> style | null · MAX_WINGS
 * A style: { id, numeral, sign, planet, title (the wing's default name), stone (what it is built of, in words), hue (its
 *   colour on the compass and the banner), flame: { salt, edge, body, heart, pool }, stones: { dark, dark2, pale, cheek,
 *   trim, column, beam, dais, stage, pilaster }, metal: { frame, frameTint, gilt, giltTint, light, mid, deep } (surface
 *   families and tints; light/mid/deep paint its gilt in canvases), table (a kind in js/core/library/theatre.js TABLES),
 *   aisles: seven names (each wing's own set, so an aisle's name alone says which wing it is in) }
 */
export const MAX_WINGS = 8;

// Camillo's grades, the same in every wing: they are the theatre's structure, not its subject.
export const GRADES = Object.freeze(['The Planets', 'The Banquet', 'The Cave', 'The Gorgon Sisters', 'Pasiphae and the Bull', 'The Sandals of Mercury', 'Prometheus']);

const S = (x) => Object.freeze({ ...x, flame: Object.freeze(x.flame), stones: Object.freeze(x.stones), metal: Object.freeze(x.metal), aisles: Object.freeze(x.aisles) });

export const STYLES = Object.freeze([
  S({
    id: 'sol', numeral: 'I', sign: '\u2609', planet: 'Sun', title: 'The Gilded Wing', stone: 'granite and gold', hue: '#ffd36b',
    flame: { salt: 'sodium', edge: '#ff6b14', body: '#ffd780', heart: '#fff6dc', pool: '#ff9945' },
    stones: { dark: '#625b52', dark2: '#5a544c', pale: '#988a72', cheek: '#4f4a43', trim: '#b4a68c', column: '#d3c6ad', beam: '#3f3a34', dais: '#b9ac95', stage: '#a99c86', pilaster: '#ab9d84' },
    metal: { frame: 'brass', frameTint: null, gilt: 'gold', giltTint: null, light: '#fff0b8', mid: '#f0c766', deep: '#a87a26' },
    table: 'worm', aisles: ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn'],
  }),
  S({
    id: 'luna', numeral: 'II', sign: '\u263D', planet: 'Moon', title: 'The Silver Wing', stone: 'pale marble and silver', hue: '#a9c8ff',
    flame: { salt: 'spirit of wine', edge: '#3f6dff', body: '#a9c8ff', heart: '#f2f6ff', pool: '#7fa6ff' },
    stones: { dark: '#7c828e', dark2: '#737985', pale: '#c3c7cf', cheek: '#666b76', trim: '#d4d8e0', column: '#e8eaf0', beam: '#4a4f5a', dais: '#d9dce3', stage: '#c9ccd4', pilaster: '#cfd3db' },
    metal: { frame: 'brass', frameTint: '#c9d3e2', gilt: 'gold', giltTint: '#eef3ff', light: '#ffffff', mid: '#c9d3e2', deep: '#6d7a8e' },
    table: 'lectern', aisles: ['Grammar', 'Logic', 'Rhetoric', 'Arithmetic', 'Geometry', 'Music', 'Astronomy'],
  }),
  S({
    id: 'mars', numeral: 'III', sign: '\u2642', planet: 'Mars', title: 'The Copper Wing', stone: 'red sandstone and copper', hue: '#ff6a4a',
    flame: { salt: 'strontium', edge: '#ff1a1a', body: '#ff6a4a', heart: '#ffe2d4', pool: '#ff5636' },
    stones: { dark: '#6b3b2d', dark2: '#623427', pale: '#b07a5e', cheek: '#562d22', trim: '#c08a6c', column: '#d29a7a', beam: '#3a2018', dais: '#c69274', stage: '#b5826a', pilaster: '#bb8669' },
    metal: { frame: 'brass', frameTint: '#d0784c', gilt: 'gold', giltTint: '#ffb48a', light: '#ffd9c2', mid: '#e08a5a', deep: '#8a3e1e' },
    table: 'map', aisles: ['The Pyramid', 'The Gardens', 'Olympian Zeus', 'Artemis', 'The Mausoleum', 'The Colossus', 'The Pharos'],
  }),
  S({
    id: 'venus', numeral: 'IV', sign: '\u2640', planet: 'Venus', title: 'The Verdigris Wing', stone: 'green serpentine and brass', hue: '#5fe39b',
    flame: { salt: 'boron', edge: '#1fbf4a', body: '#7dffb0', heart: '#eafff1', pool: '#4fe08a' },
    stones: { dark: '#2f5243', dark2: '#29493c', pale: '#86a892', cheek: '#24413a', trim: '#9cbba6', column: '#b6ccbc', beam: '#1c3129', dais: '#a3bfab', stage: '#8fae99', pilaster: '#97b5a0' },
    metal: { frame: 'brass', frameTint: '#c9b46a', gilt: 'gold', giltTint: '#f2dc8a', light: '#fff4c0', mid: '#d8c070', deep: '#6f7a3a' },
    table: 'mosaic', aisles: ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet'],
  }),
  S({
    id: 'mercury', numeral: 'V', sign: '\u263F', planet: 'Mercury', title: 'The Quicksilver Wing', stone: 'travertine and quicksilver', hue: '#4fd9e8',
    flame: { salt: 'copper', edge: '#0f9fbf', body: '#5ff0ff', heart: '#e6fdff', pool: '#3fcfe0' },
    stones: { dark: '#86796a', dark2: '#7d7162', pale: '#d8ccae', cheek: '#716657', trim: '#e3d8be', column: '#efe6d2', beam: '#4c4438', dais: '#e0d5ba', stage: '#d2c6a8', pilaster: '#dacfb3' },
    metal: { frame: 'iron', frameTint: '#e2ebf2', gilt: 'iron', giltTint: '#f4fbff', light: '#ffffff', mid: '#cfdde6', deep: '#5f6f7a' },
    table: 'astrolabe', aisles: ['Silver', 'Quicksilver', 'Copper', 'Gold', 'Iron', 'Tin', 'Lead'],
  }),
  S({
    id: 'jupiter', numeral: 'VI', sign: '\u2643', planet: 'Jupiter', title: 'The Lapis Wing', stone: 'lapis lazuli and gold', hue: '#9b8cff',
    flame: { salt: 'potassium', edge: '#6a3dff', body: '#b9a4ff', heart: '#f4f0ff', pool: '#9a7fff' },
    stones: { dark: '#273669', dark2: '#22305e', pale: '#7183bb', cheek: '#1e2a55', trim: '#8a9ace', column: '#a5b2dc', beam: '#141c3c', dais: '#8f9fd2', stage: '#7a8cc4', pilaster: '#8393c8' },
    metal: { frame: 'brass', frameTint: '#e6c46a', gilt: 'gold', giltTint: null, light: '#fff0b8', mid: '#f0c766', deep: '#a87a26' },
    table: 'armillary', aisles: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  }),
  S({
    id: 'saturn', numeral: 'VII', sign: '\u2644', planet: 'Saturn', title: 'The Leaden Wing', stone: 'basalt and lead', hue: '#ff7fbf',
    flame: { salt: 'lithium', edge: '#d0105a', body: '#ff7fbf', heart: '#ffe8f3', pool: '#ff5fa6' },
    stones: { dark: '#302e35', dark2: '#2a282f', pale: '#716d78', cheek: '#25232a', trim: '#858090', column: '#9a95a2', beam: '#18171c', dais: '#7d7985', stage: '#6c6874', pilaster: '#7a7682' },
    metal: { frame: 'iron', frameTint: '#8f93a2', gilt: 'brass', giltTint: '#c99a7a', light: '#f3dccd', mid: '#b98d74', deep: '#5a4033' },
    table: 'hourglass', aisles: ['The Infant', 'The Schoolboy', 'The Lover', 'The Soldier', 'The Justice', 'The Pantaloon', 'Oblivion'],
  }),
  S({
    id: 'stella', numeral: 'VIII', sign: '\u2736', planet: 'the fixed stars', title: 'The Starry Wing', stone: 'obsidian and white gold', hue: '#f2efe6',
    flame: { salt: 'magnesium', edge: '#9fb4ff', body: '#ffffff', heart: '#ffffff', pool: '#dfe6ff' },
    stones: { dark: '#1d1b25', dark2: '#18161f', pale: '#cdc7d6', cheek: '#16141c', trim: '#ddd7e6', column: '#ebe7f2', beam: '#0e0c14', dais: '#d6d0df', stage: '#c4bfcc', pilaster: '#d0cbd8' },
    metal: { frame: 'gold', frameTint: '#f4ead2', gilt: 'gold', giltTint: '#fff6de', light: '#ffffff', mid: '#efe3c4', deep: '#9a8a66' },
    table: 'stars', aisles: ['Alcyone', 'Atlas', 'Electra', 'Maia', 'Merope', 'Taygete', 'Pleione'],
  }),
]);

export const STYLE_IDS = Object.freeze(STYLES.map((s) => s.id));

export function styleOf(id) {
  const s = STYLES.find((x) => x.id === id);
  if (!s) throw new RangeError(`no wing style "${id}"`);
  return s;
}

/** The style a new wing takes: the first in Camillo's order that no wing stands in yet (null when the ring is full). */
export function nextStyle(used) {
  const taken = new Set(used);
  return STYLES.find((s) => !taken.has(s.id)) ?? null;
}

/** A hex colour as [r, g, b] in 0..1. */
export const rgbOf = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
