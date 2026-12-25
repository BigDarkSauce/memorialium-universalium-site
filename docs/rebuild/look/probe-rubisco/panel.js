// The Rubisco probe's control panel: plain DOM through probe-real's ui.js helpers, classes only, every control reachable by keyboard.
import { el, slider, check, button, segmented, section } from '../probe-real/3d/ui.js';

const prime = (c) => c.replace("'", '′');
const describe = (s) => `${s.cx.data.entry} · ${s.meta.molecule} · chain ${prime(s.meta.chain)}${s.meta.copy === 2 ? ' (BIOMT copy)' : ''}${s.meta.partner ? ` · L2 dimer with ${prime(s.meta.partner)}` : ''} · ${s.meta.residues} residues (numbered ${s.meta.seqRange[0]} to ${s.meta.seqRange[1]}) · ${s.meta.atoms.toLocaleString('en')} heavy atoms`;

export function buildPanel(A) {
  const { S, cx } = A; const panel = document.getElementById('panel'); const head = document.getElementById('view-seg');
  const large = cx.subs.filter((s) => s.meta.group === 'large'); const small = cx.subs.filter((s) => s.meta.group === 'small');

  // header: standard views
  const viewSeg = segmented(head, 'Standard view', [['whole', 'Whole complex'], ['site', 'Active site']], S.view, (v) => (v === 'site' ? A.goSite() : A.goWhole()));
  const themeBtn = document.getElementById('theme-btn');
  themeBtn.addEventListener('click', () => { const order = ['auto', 'day', 'night']; S.themeMode = order[(order.indexOf(S.themeMode) + 1) % 3]; if (S.themeMode === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = S.themeMode; themeBtn.textContent = `Theme: ${S.themeMode}`; A.applyTheme(); });
  themeBtn.textContent = `Theme: ${S.themeMode}`;
  document.getElementById('home-btn').addEventListener('click', () => A.goWhole());

  // --- realism
  const real = section(panel, 'Realism: diagram to real');
  el('p', 'hint', '0 is the diagram, 1 is every heavy atom of the PDB entry, in the same place. Each level is independent.', real);
  segmented(real, 'Diagram', [['textbook', 'Textbook', 'Authored shapes placed and sized from the structure: N-terminal domain, the barrel as a ring of strands inside a ring of helices, small subunits as rounded bodies'], ['fold', 'Fold', 'Each chain drawn from its own helices (cylinders), strands (arrows) and loops, at true scale']], S.diagram, (v) => { S.diagram = v; A.refreshVisibility(); A.notes(); });
  const all = slider(real, 'All', { onInput: (v) => A.setReal(A.allSubs(), v) });
  const lg = slider(real, 'Large ×8', { onInput: (v) => A.setReal(large, v) });
  const sm = slider(real, 'Small ×8', { onInput: (v) => A.setReal(small, v) });
  A.syncSliders = () => { const avg = (subs) => subs.reduce((a, s) => a + s.real.value, 0) / subs.length; all.set(avg(A.allSubs())); lg.set(avg(large)); sm.set(avg(small)); };

  // --- layout
  const lay = section(panel, 'Layout, pull apart, explode');
  const layoutSeg = segmented(lay, 'Layout', [['exact', 'Exact', 'True positions from the PDB entry; the diagram is registered on the atoms'], ['pulled', 'Pulled apart', 'A textbook layout: the four L2 dimers and the small subunits separated']], S.layout, (v) => A.setLayout(v));
  el('p', 'hint', 'Exact keeps every part where the structure has it. Pulled apart pushes each L2 dimer out from the fourfold axis and lifts the small subunits along it; a reading aid, not an arrangement.', lay);
  const exOn = check(lay, 'Exploded view (Exact only)', false, (v) => A.setExplodeOn(v));
  const exS = slider(lay, 'Explode', { value: S.exTarget, onInput: (v) => { S.exTarget = v; if (S.explodeOn) { S.ex = v; A.refreshBase(); } } });
  const ret = button(lay, 'Return to setup', () => A.returnToSetup(), 'btn primary', 'Discard every move and turn; parts glide back');
  el('p', 'hint', 'With Exploded on: click a part, then drag it (Shift or the Rotate tool turns it). Keyboard: , and . pick the next part; Alt+arrows move it; Alt+Shift+arrows turn it; R switches tool.', lay);
  A.onLayout = () => { layoutSeg.set(S.layout); exOn.set(S.explodeOn); exS.input.disabled = !S.explodeOn; };
  A.onMoved = () => ret.classList.toggle('alert', A.allSubs().some((s) => s.user.lengthSq() > 0 || Math.abs(s.quat.w) < 0.9999999));
  A.onLayout();

  // --- active site
  const site = section(panel, 'Active site');
  el('p', 'hint', 'Each large chain carries one active site at the top of its barrel; the N-terminal domain of its partner in the L2 dimer closes over it. The close-up fades the other fourteen chains.', site);
  const siteRow = el('div', 'viewrow', null, site);
  for (const s of large) button(siteRow, prime(s.meta.chain), () => A.goSite(s.meta.chain), 'btn small', `Active site of chain ${prime(s.meta.chain)}`);
  check(site, 'Tag all eight sites in the whole view', S.show.allSites, (v) => { S.show.allSites = v; A.refreshVisibility(); A.request(); });

  // --- selected part
  const selSec = section(panel, 'Selected part');
  const info = el('p', 'info', '', selSec);
  const toolSeg = segmented(selSec, 'Tool', [['move', 'Move'], ['rotate', 'Rotate']], S.tool, (v) => { S.tool = v; toolSeg.set(v); });
  const selReal = slider(selSec, 'This part', { onInput: (v) => { if (S.sel) A.setReal([S.sel], v); } });
  const isoChk = check(selSec, 'Isolate: fade all other parts', S.isolate, (v) => { S.isolate = v; A.refreshGhost(); });
  button(selSec, 'Reset this part', () => { if (S.sel) A.returnToSetup([S.sel]); }, 'btn small');
  const idle = 'Nothing selected. Click a part, or use the list below, or press . on the picture.';
  A.onSelect = () => {
    const s = S.sel; info.textContent = s ? describe(s) : idle; toolSeg.set(S.tool); selReal.input.disabled = !s; if (s) selReal.set(s.real.value); isoChk.set(S.isolate); buildParts();
    const h = document.getElementById('hover'); h.textContent = s ? describe(s) : ''; h.classList.toggle('on', !!s);
  };
  A.onHover = () => { const s = S.hover ?? S.sel; const h = document.getElementById('hover'); h.textContent = s ? describe(s) : ''; h.classList.toggle('on', !!s); };

  // --- section
  const sec = section(panel, 'Section sweep');
  check(sec, 'Cut with a plane', false, (v) => { S.section.on = v; A.updateSection(); A.refreshVisibility(); A.notes(); });
  const axisSeg = segmented(sec, 'Axis', [['y', 'Fourfold axis'], ['x', 'x'], ['z', 'z']], S.section.axis, (v) => { S.section.axis = v; axisSeg.set(v); A.updateSection(); A.request(); });
  const secS = slider(sec, 'Sweep', { value: 0.5, onInput: (v) => { S.section.pos = v; A.updateSection(); A.request(); } });
  el('output', 'readout', '', sec).id = 'sec-pos';
  check(sec, 'Flip side', false, (v) => { S.section.flip = v; A.updateSection(); A.request(); });
  check(sec, 'Auto sweep', false, (v) => { S.section.auto = v; A.request(); });
  el('p', 'hint', 'Cut faces are hatched and tinted. Atoms are cut through their spheres; diagram bodies show a tinted inside.', sec);
  A.onSection = () => secS.set(S.section.pos);

  // --- look closer
  const teach = section(panel, 'Look closer');
  check(teach, 'Loops between helices and strands (fold)', S.show.loops, (v) => { S.show.loops = v; A.refreshVisibility(); });
  check(teach, 'Faint real skin over the diagram', S.show.skin, (v) => { S.show.skin = v; A.refreshVisibility(); }, 'The C-alpha atoms as a pale see-through skin: the true outline of each chain around its drawn shapes');
  check(teach, 'Active-site marks', S.show.marks, (v) => { S.show.marks = v; A.refreshVisibility(); A.notes(); });
  check(teach, 'Marks show through the structure', S.show.xray, (v) => { S.show.xray = v; A.refreshVisibility(); });
  check(teach, 'Marks at true size', S.show.markTrue, (v) => { S.show.markTrue = v; cx.markScale = v ? 0.55 : 1.5; for (const s of cx.subs) A.buildMarks(cx, s, cx.markScale); A.refreshVisibility(); }, 'Enlarged marks are easier to see; true size is about the size of the atoms');
  check(teach, 'Ligand atoms (Mg, KCX, CABP) in the real layer', S.show.hetero, (v) => { S.show.hetero = v; A.refreshVisibility(); });
  check(teach, 'Name tags', S.show.labels, (v) => { S.show.labels = v; A.request(); });
  check(teach, 'Scale bar (at the target depth)', S.show.scale, (v) => { S.show.scale = v; A.request(); });

  // --- view
  const vw = section(panel, 'View');
  const row = el('div', 'viewrow', null, vw);
  for (const [k, t] of [['home', 'Whole'], ['top', 'Along the fourfold axis'], ['side', 'Side'], ['oblique', 'Oblique']]) button(row, t, () => A.goWhole(A.VIEWS[k]), 'btn small');
  button(row, 'Active site', () => A.goSite(), 'btn small');
  check(vw, 'Lighter drawing (pixel ratio 1)', false, (v) => A.setLight(v), 'Helps on a weak GPU when zoomed far into the real layer');
  el('p', 'hint', 'Drag to orbit, right-drag or Shift+drag to pan, wheel to zoom towards the pointer. Keyboard on the picture: arrows orbit, Shift+arrows pan, + and - zoom, Home resets.', vw);
  A.onView = () => viewSeg.set(S.view);

  // --- parts
  const partsHost = el('div', 'parts', null, section(panel, 'Parts'));
  function buildParts() {
    partsHost.replaceChildren(); el('h4', null, `Rubisco L8S8 · ${cx.data.entry}`, partsHost);
    for (const s of cx.subs) {
      const r = el('div', 'prow', null, partsHost); const sw = el('span', 'sw', null, r); sw.style.background = s.color;
      const b = el('button', 'pbtn', `${s.meta.group} ${prime(s.meta.chain)}${s.meta.partner ? ` (with ${prime(s.meta.partner)})` : ''}`, r); b.type = 'button'; b.setAttribute('aria-pressed', String(s === S.sel));
      b.addEventListener('click', () => A.select(s === S.sel ? null : s));
      const rs = el('input', 'pslider', null, r); rs.type = 'range'; rs.min = 0; rs.max = 1; rs.step = 0.01; rs.value = s.real.value; rs.setAttribute('aria-label', `${s.meta.label} realism`);
      rs.addEventListener('input', () => A.setReal([s], Number(rs.value)));
    }
  }
  buildParts(); A.syncSliders(); A.onSelect();
}
