// Page: four complexes in one membrane row. Per complex: diagram layer (opacity 1 - r) and real layer (opacity r) at the same place.
import { U, HALF, membrane, diagram } from './diagram.js';
import { TOKEN } from './palette.mjs';

const NS = 'http://www.w3.org/2000/svg';
const IDS = ['psii', 'cytb6f', 'psi', 'atp-synthase'];
const TITLES = { psii: 'Photosystem II', cytb6f: 'Cytochrome b6f', psi: 'Photosystem I + Lhca', 'atp-synthase': 'ATP synthase' };
const SHORT = { psii: 'PSII', cytb6f: 'b6f', psi: 'PSI', 'atp-synthase': 'ATP synthase' };
const PAD = 3.0; // nm of membrane either side of a complex
const q = new URLSearchParams(location.search);
const get = async (u) => (await fetch(u)).json();
const [measured, realMeta] = await Promise.all([get('./measured.json'), get('./real-meta.json')]);
const f = (n) => Math.round(n * 100) / 100;

const stage = document.getElementById('stage');
const focus = q.get('focus');
const ids = focus ? [focus] : IDS;
const state = Object.fromEntries(IDS.map((id) => [id, Number(q.get(id) ?? q.get('r') ?? 0)]));
const layers = {};

const node = (tag, a = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); parent?.appendChild(e); return e; };

// layout: columns left to right; membrane mid-plane at y = 0
let cursor = 0; const cols = [];
for (const id of ids) {
  const ext = measured.complexes[id].extent;
  const x0 = ext.x[0] - PAD; const x1 = ext.x[1] + PAD + (id === 'atp-synthase' ? 2.2 : 0);
  cols.push({ id, x0, x1, shift: cursor - x0 * U });
  cursor += (x1 - x0) * U;
}
const totalW = cursor;
const top = Math.max(...ids.map((id) => measured.complexes[id].extent.y[1])) + 4.6;
const bottom = Math.min(...ids.map((id) => measured.complexes[id].extent.y[0])) - 3.2;
stage.setAttribute('viewBox', `-10 ${f(-top * U)} ${f(totalW + 20)} ${f((top - bottom) * U)}`);

for (const c of cols) {
  const id = c.id; const m = measured.complexes[id];
  const col = node('g', { transform: `translate(${f(c.shift)} 0)`, 'data-id': id }, stage);
  const d = node('g', { class: 'diagram' }, col);
  const dg = diagram(id, measured);
  d.insertAdjacentHTML('beforeend', membrane(c.x0, c.x1, dg.meta.membraneGaps ?? []) + dg.body + dg.marks + dg.labels);
  const rl = node('g', { class: 'real' }, col);
  const rm = realMeta[id];
  node('image', { href: rm.file, x: f(rm.x0 * U), y: f(-rm.yTop * U), width: f((rm.widthPx / rm.pxPerNm) * U), height: f((rm.heightPx / rm.pxPerNm) * U), preserveAspectRatio: 'none' }, rl);
  for (const s of [-1, 1]) node('line', { x1: f(c.x0 * U), x2: f(c.x1 * U), y1: f(s * HALF * U), y2: f(s * HALF * U), stroke: TOKEN.ink3, 'stroke-width': 0.9, 'stroke-dasharray': '5 4' }, rl);
  const cx = f(((c.x0 + c.x1) / 2) * U);
  (dg.meta.footnote ?? []).forEach((line, i) => { node('text', { x: cx, y: f(-(m.extent.y[0] - 1.6) * U + i * 14), 'text-anchor': 'middle', 'font-size': 10.5, fill: TOKEN.ink3 }, d).textContent = line; });
  node('text', { x: cx, y: f(-(top - 0.8) * U), 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: TOKEN.ink }, col).textContent = `${TITLES[id]}  ${m.entry}`;
  const sch = node('text', { x: cx, y: f(-(top - 1.95) * U), 'text-anchor': 'middle', 'font-size': 11.5, fill: TOKEN.ink3 }, col); sch.textContent = 'Schematic: not to scale';
  const src = node('text', { x: cx, y: f(-(top - 2.7) * U), 'text-anchor': 'middle', 'font-size': 11.5, fill: TOKEN.ink3 }, col);
  src.textContent = `Real: PDB ${m.entry}, CC0, ${m.atomsDrawnInReal.toLocaleString('en')} heavy atoms`;
  layers[id] = { d, rl, sch, src };
}

function apply(id) {
  const r = state[id];
  layers[id].d.setAttribute('opacity', String(f(1 - r)));
  layers[id].rl.setAttribute('opacity', String(f(r)));
  layers[id].sch.setAttribute('opacity', String(f(1 - r)));
  layers[id].src.setAttribute('opacity', String(f(r)));
  const s = document.getElementById(`s-${id}`); if (s) { s.value = String(r); s.nextElementSibling.textContent = r.toFixed(2); }
}
const sl = document.getElementById('sliders');
for (const id of ids) {
  const lab = document.createElement('label'); lab.append(`${SHORT[id]} `);
  const inp = document.createElement('input'); inp.type = 'range'; inp.min = '0'; inp.max = '1'; inp.step = '0.01'; inp.value = String(state[id]); inp.id = `s-${id}`; inp.setAttribute('aria-label', `${TITLES[id]}, diagram to real`);
  const out = document.createElement('output'); out.textContent = state[id].toFixed(2);
  lab.append(inp, out); sl.appendChild(lab);
  inp.addEventListener('input', () => { state[id] = Number(inp.value); apply(id); });
}
const all = document.getElementById('all'); const allOut = document.getElementById('all-out');
all.addEventListener('input', () => { for (const id of ids) state[id] = Number(all.value); allOut.textContent = Number(all.value).toFixed(2); ids.forEach(apply); });
ids.forEach(apply);
const foot = document.getElementById('foot');
for (const t of ['Diagram (0): authored shapes placed from the measured side view. Colour tells subunits apart and carries no chemistry. Cofactor marks are enlarged.', 'ATP synthase half-channels and the membrane lipids are drawn, not measured. Real (1): every heavy atom of the PDB entry, water left out, flat-shaded, one tone per subunit.']) { const s = document.createElement('span'); s.textContent = t; foot.appendChild(s); }
window.__ready = true;
