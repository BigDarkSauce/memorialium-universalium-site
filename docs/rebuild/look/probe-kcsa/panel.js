// The KcsA probe's control panel: plain DOM through probe-real's ui.js helpers, classes only, every control reachable by keyboard.
import { el, slider, check, button, segmented, section } from '../probe-real/3d/ui.js';

const describe = (s) => (s.meta.group === 'ions'
  ? `${s.cx.data.entry} · ${s.meta.molecule}`
  : `${s.cx.data.entry} · ${s.meta.molecule} · chain ${s.meta.chain} · ${s.meta.residues} residues (numbered ${s.meta.seqRange[0]} to ${s.meta.seqRange[1]}) · ${s.meta.atoms.toLocaleString('en')} heavy atoms`);

export function buildPanel(A) {
  const { S, cx } = A; const panel = document.getElementById('panel'); const head = document.getElementById('view-seg');
  const chains = cx.subs.filter((s) => s.meta.group === 'subunit');
  const viewSeg = segmented(head, 'Standard view', [['whole', 'Whole, in the membrane'], ['top', 'From above'], ['cut', 'Cut-away'], ['filter', 'Selectivity filter']], S.view, (v) => A.goView(v));
  const themeBtn = document.getElementById('theme-btn');
  themeBtn.addEventListener('click', () => { const order = ['auto', 'day', 'night']; S.themeMode = order[(order.indexOf(S.themeMode) + 1) % 3]; if (S.themeMode === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = S.themeMode; themeBtn.textContent = `Theme: ${S.themeMode}`; A.applyTheme(); });
  themeBtn.textContent = `Theme: ${S.themeMode}`;
  document.getElementById('home-btn').addEventListener('click', () => A.goView('whole'));

  const real = section(panel, 'Realism: diagram to real');
  el('p', 'hint', '0 is the diagram, 1 is every heavy atom of PDB 1BL8, in the same place. Each level is independent.', real);
  segmented(real, 'Diagram', [['textbook', 'Textbook', 'Authored shapes placed and sized from the structure: each subunit a rounded membrane body with its helices as squiggles and its filter'], ['fold', 'Fold', 'Each chain drawn from its own helices (cylinders) and loops, at true scale']], S.diagram, (v) => { S.diagram = v; A.refreshVisibility(); A.notes(); });
  const all = slider(real, 'All', { onInput: (v) => A.setReal(A.allSubs(), v) });
  const mem = slider(real, 'Membrane (assumed)', { onInput: (v) => { cx.memReal.value = v; A.refreshVisibility(); } });
  A.syncSliders = () => { all.set(A.allSubs().reduce((a, s) => a + s.real.value, 0) / A.allSubs().length); mem.set(cx.memReal.value); };

  const lay = section(panel, 'Layout, pull apart, explode');
  const layoutSeg = segmented(lay, 'Layout', [['exact', 'Exact', 'True positions from the PDB entry'], ['pulled', 'Pulled apart', 'A textbook layout: the four subunits moved out from the axis']], S.layout, (v) => A.setLayout(v));
  const exOn = check(lay, 'Exploded view (Exact only)', false, (v) => A.setExplodeOn(v));
  const exS = slider(lay, 'Explode', { value: S.exTarget, onInput: (v) => { S.exTarget = v; if (S.explodeOn) { S.ex = v; A.refreshBase(); } } });
  const ret = button(lay, 'Return to setup', () => A.returnToSetup(), 'btn primary', 'Discard every move and turn; parts glide back');
  el('p', 'hint', 'With Exploded on: click a part, then drag it (Shift or the Rotate tool turns it). Keyboard: , and . pick the next part; Alt+arrows move it; Alt+Shift+arrows turn it; R switches tool.', lay);
  A.onLayout = () => { layoutSeg.set(S.layout); exOn.set(S.explodeOn); exS.input.disabled = !S.explodeOn; };
  A.onMoved = () => ret.classList.toggle('alert', A.allSubs().some((s) => s.user.lengthSq() > 0 || Math.abs(s.quat.w) < 0.9999999));
  A.onLayout();

  const selSec = section(panel, 'Selected part');
  const info = el('p', 'info', '', selSec);
  const toolSeg = segmented(selSec, 'Tool', [['move', 'Move'], ['rotate', 'Rotate']], S.tool, (v) => { S.tool = v; toolSeg.set(v); });
  const selReal = slider(selSec, 'This part', { onInput: (v) => { if (S.sel) A.setReal([S.sel], v); } });
  const isoChk = check(selSec, 'Isolate: fade all other parts', S.isolate, (v) => { S.isolate = v; A.refreshGhost(); });
  const idle = 'Nothing selected. Click a part, or use the list below, or press . on the picture.';
  A.onSelect = () => {
    const s = S.sel; info.textContent = s ? describe(s) : idle; toolSeg.set(S.tool); selReal.input.disabled = !s; if (s) selReal.set(s.real.value); isoChk.set(S.isolate); buildParts();
    const h = document.getElementById('hover'); h.textContent = s ? describe(s) : ''; h.classList.toggle('on', !!s);
  };
  A.onHover = () => { const s = S.hover ?? S.sel; const h = document.getElementById('hover'); h.textContent = s ? describe(s) : ''; h.classList.toggle('on', !!s); };

  const sec = section(panel, 'Section sweep', false);
  check(sec, 'Cut with a plane', false, (v) => { S.section.on = v; A.updateSection(); A.refreshVisibility(); A.notes(); });
  const axisSeg = segmented(sec, 'Axis', [['z', 'Through the pore (z)'], ['x', 'x'], ['y', 'Pore axis']], S.section.axis, (v) => { S.section.axis = v; axisSeg.set(v); A.updateSection(); A.request(); });
  const secS = slider(sec, 'Sweep', { value: 0.5, onInput: (v) => { S.section.pos = v; A.updateSection(); A.request(); } });
  el('output', 'readout', '', sec).id = 'sec-pos';
  check(sec, 'Flip side', false, (v) => { S.section.flip = v; A.updateSection(); A.request(); });
  check(sec, 'Auto sweep', false, (v) => { S.section.auto = v; A.request(); });
  A.onSection = () => secS.set(S.section.pos);

  const teach = section(panel, 'Look closer');
  check(teach, 'Membrane (assumed slab and drawn lipids)', S.show.slab, (v) => { S.show.slab = v; A.refreshVisibility(); A.notes(); });
  check(teach, 'Loops between helices (fold)', S.show.loops, (v) => { S.show.loops = v; A.refreshVisibility(); });
  check(teach, 'Faint real skin over the diagram', S.show.skin, (v) => { S.show.skin = v; A.refreshVisibility(); });
  check(teach, 'Ions, water and filter oxygens', S.show.marks, (v) => { S.show.marks = v; A.refreshVisibility(); A.notes(); });
  check(teach, 'Marks show through bodies (cut-away and filter views)', S.show.xray, (v) => { S.show.xray = v; A.refreshVisibility(); });
  check(teach, 'Enlarge marks ×1.5', S.show.bigMarks, (v) => { S.show.bigMarks = v; cx.markScale = v ? 1.5 : 1; for (const s of cx.subs) A.buildMarks(cx, s, cx.markScale); A.refreshVisibility(); }, 'At 1 the ions are drawn at the K+ ionic radius, 0.138 nm');
  check(teach, 'Ions and water in the real layer', S.show.hetero, (v) => { S.show.hetero = v; A.refreshVisibility(); });
  check(teach, 'Name tags', S.show.labels, (v) => { S.show.labels = v; A.request(); });
  check(teach, 'Scale bar (at the target depth)', S.show.scale, (v) => { S.show.scale = v; A.request(); });

  const vw = section(panel, 'View');
  const row = el('div', 'viewrow', null, vw);
  for (const [k, t] of [['whole', 'Whole'], ['top', 'From above'], ['cut', 'Cut-away'], ['filter', 'Filter']]) button(row, t, () => A.goView(k), 'btn small');
  check(vw, 'Lighter drawing (pixel ratio 1)', false, (v) => A.setLight(v));
  el('p', 'hint', 'Drag to orbit, right-drag or Shift+drag to pan, wheel to zoom towards the pointer. Keyboard on the picture: arrows orbit, Shift+arrows pan, + and - zoom, Home resets.', vw);
  A.onView = () => viewSeg.set(S.view);

  const partsHost = el('div', 'parts', null, section(panel, 'Parts'));
  function buildParts() {
    partsHost.replaceChildren(); el('h4', null, `KcsA tetramer · ${cx.data.entry}`, partsHost);
    for (const s of cx.subs) {
      const r = el('div', 'prow', null, partsHost); const sw = el('span', 'sw', null, r); sw.style.background = s.color;
      const b = el('button', 'pbtn', s.meta.label, r); b.type = 'button'; b.setAttribute('aria-pressed', String(s === S.sel));
      b.addEventListener('click', () => A.select(s === S.sel ? null : s));
      const rs = el('input', 'pslider', null, r); rs.type = 'range'; rs.min = 0; rs.max = 1; rs.step = 0.01; rs.value = s.real.value; rs.setAttribute('aria-label', `${s.meta.label} realism`);
      rs.addEventListener('input', () => A.setReal([s], Number(rs.value)));
    }
  }
  buildParts(); A.syncSliders(); A.onSelect();
  void chains;
}
