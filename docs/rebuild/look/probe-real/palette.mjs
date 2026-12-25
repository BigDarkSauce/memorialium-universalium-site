// Colours for the probe. The hues are css/tokens.css role hues (a madder, b verdigris, c ochre, d indigo, e sap);
// each subunit gets a tone of one hue so neighbours can be told apart. Colour only tells subunits apart: it carries
// no chemistry (no "red = oxidised", no "green = chlorophyll").

export const TOKEN = { paper: '#f1e7d3', lit: '#f7f2e7', ink: '#1d1a26', ink2: '#474349', ink3: '#5d585a', madder: '#b5482f', verdigris: '#2f6f73', ochre: '#c99a2e', indigo: '#4d5a8c', sap: '#6b7a3a', water: '#dfe9ea', lipid: '#e3b877', tail: '#b98f4a' };

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
export const darken = (h, t = 0.4) => mix(h, TOKEN.ink, t);
export const lighten = (h, t = 0.4) => mix(h, '#ffffff', t);
export const rgb = hex;

const SMALL = '#a2a98a';
export const FILL = {
  psii: { D1: '#6b7a3a', D2: '#8c9b52', CP47: '#a8b86c', CP43: '#7d8f45', PsbO: '#c99a2e', PsbU: '#dcb85e', PsbV: '#b3862a', 'cyt b559': '#5a6a30', small: SMALL },
  cytb6f: { 'cyt b6': '#2f6f73', 'subunit IV': '#6aa3a6', 'cyt f': '#6a76a6', 'Rieske ISP': '#c99a2e', small: SMALL },
  psi: { PsaA: '#6b7a3a', PsaB: '#8c9b52', PsaC: '#c99a2e', PsaD: '#dcb85e', 'PsaE?': '#b3862a', Lhca: '#b4bd7a', small: SMALL },
  'atp-synthase': { 'c-ring': '#4d5a8c', gamma: '#2f3a66', epsilon: '#8490bd', a: '#6b7a3a', "b/b'": '#8c9b52', delta: '#a8b86c', alpha: '#efd78f', beta: '#b8862a' },
};
export const fillOf = (id, group) => FILL[id][group] ?? FILL[id].small ?? SMALL;
export const HETERO_LIGHT = 0.5; // cofactors and lipids are drawn as a lighter tone of the chain they belong to
export const LIPID = '#e0d5bb';
