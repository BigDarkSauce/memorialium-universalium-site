// Builds the control panel and wires it to the viewer's actions (A).
import * as THREE from 'three';
import { el, slider, check, button, segmented, section } from './ui.js';

const describe = (s) => `${s.cx.data.entry} · ${s.meta.molecule} · chain ${s.meta.chain} · ${s.meta.residues} residues${s.meta.seqRange ? ` (numbered ${s.meta.seqRange[0]} to ${s.meta.seqRange[1]})` : ''} · ${s.meta.atoms.toLocaleString('en')} heavy atoms${s.meta.helices.length ? ` · ${s.meta.helices.length} transmembrane helices (HELIX records)` : ''}`;

export function buildPanel(A) {
  const { S, cxs, IDS, SHORT, TITLES } = A; const panel = document.getElementById('panel'); const head = document.getElementById('focus-seg');

  // header: which complexes
  const focusSeg = segmented(head, 'Complexes shown', [['all', 'All four'], ...IDS.map((id) => [id, SHORT[id]])], S.focus, (v) => A.setFocus(v));
  const themeBtn = document.getElementById('theme-btn');
  themeBtn.addEventListener('click', () => { const order = ['auto', 'day', 'night']; S.themeMode = order[(order.indexOf(S.themeMode) + 1) % 3]; if (S.themeMode === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = S.themeMode; themeBtn.textContent = `Theme: ${S.themeMode}`; A.applyTheme(); });
  themeBtn.textContent = `Theme: ${S.themeMode}`;
  document.getElementById('home-btn').addEventListener('click', () => A.goView(A.VIEWS.home));

  // --- realism
  const real = section(panel, 'Realism: diagram to real');
  el('p', 'hint', '0 is the diagram, 1 is every heavy atom of the PDB entry. Each level is independent.', real);
  segmented(real, 'Diagram', [['textbook', 'Textbook', 'Authored shapes placed and sized from the structure: bodies, stalk and arm tubes, helices across the membrane'], ['fold', 'Fold', 'Each chain drawn from its own helices (cylinders), strands (arrows) and loops, at true scale']], S.diagram, (v) => { S.diagram = v; A.refreshVisibility(); A.notes(); });
  const all = slider(real, 'All', { onInput: (v) => { A.setReal(A.allSubs(), v); } });
  const perCx = IDS.map((id) => slider(real, SHORT[id], { onInput: (v) => A.setReal(A.byId[id].subs, v) }));
  const mem = slider(real, 'Membrane', { onInput: (v) => { for (const cx of cxs) cx.memReal.value = v; A.refreshVisibility(); } });
  el('p', 'hint', 'Membrane 0 is the assumed slab; above 0 the lipid and detergent atoms in the file appear instead. Protein sliders do not move it. Lipid and detergent atoms in the files: '+ IDS.map((id) => SHORT[id] + ' ' + A.byId[id].lipidAtoms.toLocaleString('en')).join(', ') + '. Where a file has none, the membrane just disappears at 1.', real);
  A.syncSliders = () => {
    const avg = (subs) => subs.reduce((a, s) => a + s.real.value, 0) / subs.length;
    all.set(avg(A.allSubs())); IDS.forEach((id, i) => perCx[i].set(avg(A.byId[id].subs)));
  };

  // --- layout
  const lay = section(panel, 'Layout, pull apart, explode');
  const layoutSeg = segmented(lay, 'Layout', [['exact', 'Exact', 'True positions from the PDB entry; the diagram is registered on the atoms'], ['pulled', 'Pulled apart', 'A textbook layout: overlapping subunits separated']], S.layout, (v) => A.setLayout(v));
  el('p', 'hint', 'Exact keeps every subunit where the structure has it. Pulled apart lifts extrinsic parts along the membrane normal and spreads the rest in the membrane plane; it is a reading aid, not an arrangement.', lay);
  const exOn = check(lay, 'Exploded view (Exact only)', false, (v) => A.setExplodeOn(v));
  const exS = slider(lay, 'Explode', { min: 0, max: 1, step: 0.01, value: S.exTarget, onInput: (v) => { S.exTarget = v; if (S.explodeOn) { S.ex = v; A.refreshBase(); } } });
  const ret = button(lay, 'Return to setup', () => A.returnToSetup(), 'btn primary', 'Discard every move and turn; parts glide back to the exploded arrangement');
  el('p', 'hint', 'With Exploded on: click a part, then drag it (Shift or the Rotate tool turns it). Handles appear at the part. Keyboard: , and . pick the next part; Alt+arrows move it; Alt+Shift+arrows turn it; R switches tool.', lay);
  A.onLayout = () => { layoutSeg.set(S.layout); exOn.set(S.explodeOn); exS.input.disabled = !S.explodeOn; A.notes(); };
  A.onMoved = () => { const moved = A.allSubs().some((s) => s.user.lengthSq() > 0 || Math.abs(s.quat.w) < 0.9999999); ret.classList.toggle('alert', moved); };
  A.onLayout();

  // --- selected part
  const selSec = section(panel, 'Selected part');
  const info = el('p', 'info', 'Nothing selected. Click a part, or use the list below, or press . on the picture.', selSec);
  const toolSeg = segmented(selSec, 'Tool', [['move', 'Move'], ['rotate', 'Rotate']], S.tool, (v) => { S.tool = v; toolSeg.set(v); });
  const selReal = slider(selSec, 'This part', { onInput: (v) => { if (S.sel) A.setReal([S.sel], v); } });
  const pad = el('div', 'pad', null, selSec);
  const nudge = (label, fn) => button(pad, label, () => { if (!S.sel) return; fn(S.sel); }, 'btn small');
  const step = 0.5; const ang = 0.2;
  const dirs = [['left', () => A.camRight().multiplyScalar(-step), () => [A.camUp(), -ang]], ['right', () => A.camRight().multiplyScalar(step), () => [A.camUp(), ang]], ['up', () => A.camUp().multiplyScalar(step), () => [A.camRight(), -ang]], ['down', () => A.camUp().multiplyScalar(-step), () => [A.camRight(), ang]], ['nearer', () => A.camFwd().multiplyScalar(-step), () => [A.camFwd(), -ang]], ['farther', () => A.camFwd().multiplyScalar(step), () => [A.camFwd(), ang]]];
  for (const [name, mv, rot] of dirs) nudge(name, (s) => { if (S.tool === 'move') A.moveSub(s, mv()); else { const [ax, a] = rot(); A.rotateSub(s, ax, a); } });
  const isoChk = check(selSec, 'Isolate: ghost all other parts', S.isolate, (v) => { S.isolate = v; A.refreshGhost(); });
  button(selSec, 'Reset this part', () => { if (S.sel) A.returnToSetup([S.sel]); }, 'btn small');
  A.onSelect = () => {
    const s = S.sel; info.textContent = s ? describe(s) : 'Nothing selected. Click a part, or use the list below, or press . on the picture.'; toolSeg.set(S.tool);
    selReal.input.disabled = !s; if (s) selReal.set(s.real.value); isoChk.set(S.isolate); buildParts(); document.getElementById('hover').classList.toggle('on', !!s);
    document.getElementById('hover').textContent = s ? describe(s) : '';
  };
  A.onHover = () => { const s = S.hover ?? S.sel; const h = document.getElementById('hover'); h.textContent = s ? `${describe(s)}${S.hover && S.hover !== S.sel ? '' : ''}` : ''; h.classList.toggle('on', !!s); };

  // --- section
  const sec = section(panel, 'Section sweep');
  const secOn = check(sec, 'Cut with a plane', false, (v) => { S.section.on = v; A.updateSection(); A.refreshVisibility(); A.notes(); A.request(); });
  const axisSeg = segmented(sec, 'Axis', [['y', 'Membrane normal'], ['x', 'x'], ['z', 'z']], S.section.axis, (v) => { S.section.axis = v; axisSeg.set(v); A.updateSection(); A.request(); });
  const secS = slider(sec, 'Sweep', { value: 0.5, onInput: (v) => { S.section.pos = v; A.updateSection(); A.request(); } });
  el('output', 'readout', '', sec).id = 'sec-pos';
  check(sec, 'Flip side', false, (v) => { S.section.flip = v; A.updateSection(); A.request(); });
  const auto = check(sec, 'Auto sweep', false, (v) => { S.section.auto = v; A.request(); });
  el('p', 'hint', 'Cut faces are hatched and tinted. Atoms are cut through their spheres; diagram bodies show a tinted inside.', sec);
  A.onSection = () => { secS.set(S.section.pos); };
  void secOn; void auto;

  // --- teach
  const teach = section(panel, 'Look closer');
  check(teach, 'Loops between helices and strands', S.show.loops, (v) => { S.show.loops = v; A.refreshVisibility(); }, 'Off leaves only helices (cylinders) and strands (arrows): the cleanest reading of the fold');
  check(teach, 'Faint real skin over the diagram', S.show.skin, (v) => { S.show.skin = v; A.refreshVisibility(); }, 'The C-alpha atoms of the structure as a pale, see-through skin: the true outline of each subunit around its drawn helices and strands');
  check(teach, 'Membrane slab (assumed 3.1 nm)', S.show.slab, (v) => { S.show.slab = v; A.refreshVisibility(); A.notes(); }, 'The PDB files hold no bilayer; the slab marks an assumed thickness');
  check(teach, 'Cofactor marks', S.show.marks, (v) => { S.show.marks = v; A.refreshVisibility(); A.notes(); });
  check(teach, 'Marks show through the structure', S.show.xray, (v) => { S.show.xray = v; A.refreshVisibility(); });
  check(teach, 'Marks at true size', S.show.markTrue, (v) => { S.show.markTrue = v; for (const cx of cxs) { cx.markScale = v ? 0.55 : 1.5; for (const s of cx.subs) A.buildMarks(cx, s, cx.markScale); } A.refreshVisibility(); }, 'Enlarged marks are easier to see; true size is about the size of the atoms');
  check(teach, 'Electron path inside each complex', S.show.path, (v) => { S.show.path = v; A.request(); A.notes(); }, 'Cofactor positions from the structure; nothing is drawn between complexes');
  check(teach, 'Cofactor and lipid atoms in the real layer', S.show.hetero, (v) => { S.show.hetero = v; S.show.lipid = v; A.refreshVisibility(); });
  check(teach, 'Name tags', S.show.labels, (v) => { S.show.labels = v; A.request(); });
  check(teach, 'Scale bar (at the target depth)', S.show.scale, (v) => { S.show.scale = v; A.request(); });

  // --- view
  const vw = section(panel, 'View');
  const row = el('div', 'viewrow', null, vw);
  for (const [k, t] of [['home', 'Home'], ['side', 'Side'], ['top', 'From lumen'], ['bottom', 'From stroma'], ['oblique', 'Oblique']]) button(row, t, () => A.goView(A.VIEWS[k]), 'btn small');
  check(vw, 'Lighter drawing (pixel ratio 1)', false, (v) => A.setLight(v), 'Helps on a weak GPU when zoomed far into the real layer');
  el('p', 'hint', 'Drag to orbit, right-drag or Shift+drag on empty space to pan, wheel to zoom towards the pointer. Keyboard on the picture: arrows orbit, Shift+arrows pan, + and - zoom, Home resets.', vw);

  // --- parts
  const partsSec = section(panel, 'Parts');
  const partsHost = el('div', 'parts', null, partsSec);
  function buildParts() {
    const id = S.focus !== 'all' ? S.focus : (S.sel?.id ?? IDS[0]); const cx = A.byId[id]; partsHost.replaceChildren();
    el('h4', null, `${TITLES[id]} · ${cx.data.entry}`, partsHost);
    const groups = new Map(); for (const s of cx.subs) (groups.get(s.meta.group) ?? groups.set(s.meta.group, []).get(s.meta.group)).push(s);
    for (const [g, subs] of groups) {
      const r = el('div', 'prow', null, partsHost); const sw = el('span', 'sw', null, r); sw.dataset.c = ''; sw.style.background = subs[0].color;
      const b = el('button', 'pbtn', subs.length > 1 ? `${subs[0].meta.label.replace(/ \(.\)$/, '')} ×${subs.length}` : subs[0].meta.label, r); b.type = 'button';
      b.title = subs.map((s) => `chain ${s.meta.chain}`).join(', '); b.setAttribute('aria-pressed', String(subs.includes(S.sel)));
      b.addEventListener('click', () => { const i = subs.indexOf(S.sel); A.select(subs[(i + 1) % subs.length]); });
      const rs = el('input', 'pslider', null, r); rs.type = 'range'; rs.min = 0; rs.max = 1; rs.step = 0.01; rs.value = subs[0].real.value; rs.setAttribute('aria-label', `${g} realism`);
      rs.addEventListener('input', () => A.setReal(subs, Number(rs.value)));
    }
  }
  A.onFocus = () => { focusSeg.set(S.focus); buildParts(); };
  buildParts(); A.syncSliders(); A.onSelect();
  void THREE;
}
