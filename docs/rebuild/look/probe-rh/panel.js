// The rhodium probe's control panel: plain DOM through probe-real's ui.js helpers, classes only, every control reachable by keyboard.
import { el, slider, check, button, segmented, section } from '../probe-real/3d/ui.js';

const describePart = (s) => `COD ${s.cx.data.entry} · ${s.meta.label} · ${s.meta.formula} · ${s.meta.atoms} atoms${s.meta.packing ? ` · packing neighbour (${s.meta.packing.op}), ${s.meta.packing.closestToCationNm} nm from the cation at its closest` : ''}`;
function describeAtom(cx, k) {
  const [label, el, calc, role] = cx.data.atomInfo[k];
  return `${label} (${el})${calc ? ', placed by geometry (riding H, not measured)' : ''}${role ? ` · ${role}` : ''}`;
}

export function buildPanel(A) {
  const { S, cx } = A; const panel = document.getElementById('panel'); const head = document.getElementById('view-seg');
  const by = (g) => cx.subs.filter((s) => s.meta.group === g); const ions = cx.subs.filter((s) => s.meta.group === 'anion' || s.meta.group === 'solvent');

  // header: standard views
  const viewSeg = segmented(head, 'Standard view', [['whole', 'Whole cation'], ['coord', 'Coordination'], ['face', 'Bound face']], S.view, (v) => (v === 'whole' ? A.goWhole() : A.goSpecial(v)));
  const themeBtn = document.getElementById('theme-btn');
  themeBtn.addEventListener('click', () => { const order = ['auto', 'day', 'night']; S.themeMode = order[(order.indexOf(S.themeMode) + 1) % 3]; if (S.themeMode === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = S.themeMode; themeBtn.textContent = `Theme: ${S.themeMode}`; A.applyTheme(); });
  themeBtn.textContent = `Theme: ${S.themeMode}`;
  document.getElementById('home-btn').addEventListener('click', () => A.goWhole());

  // --- realism
  const real = section(panel, 'Realism: diagram to real');
  el('p', 'hint', '0 is the textbook diagram, 1 is every atom of the crystal structure as a van der Waals sphere, in the same place. Each level is independent.', real);
  const all = slider(real, 'All', { onInput: (v) => A.setReal(A.allSubs(), v) });
  const rh = slider(real, 'Rhodium', { onInput: (v) => A.setReal(by('metal'), v) });
  const dp = slider(real, 'DIPAMP', { onInput: (v) => A.setReal(by('ligand'), v) });
  const mc = slider(real, 'MAC', { onInput: (v) => A.setReal(by('substrate'), v) });
  const io = slider(real, 'Ions', { onInput: (v) => A.setReal(ions, v) });
  A.syncSliders = () => { const avg = (subs) => subs.reduce((a, s) => a + s.real.value, 0) / subs.length; all.set(avg(A.allSubs())); rh.set(avg(by('metal'))); dp.set(avg(by('ligand'))); mc.set(avg(by('substrate'))); io.set(avg(ions)); };

  // --- views
  const vw = section(panel, 'Views');
  el('p', 'hint', 'Coordination: Rh and its four bonds from above the square plane, with the measured distances and angles. Bound face: the C=C seen from rhodium, with the CIP order that names each face.', vw);
  const row = el('div', 'viewrow', null, vw);
  button(row, 'Whole', () => A.goWhole(), 'btn small'); button(row, 'Down on the plane', () => A.goWhole(A.VIEWS.top), 'btn small'); button(row, 'Edge-on', () => A.goWhole(A.VIEWS.side), 'btn small');
  button(row, 'Coordination', () => A.goSpecial('coord'), 'btn small'); button(row, 'Bound face', () => A.goSpecial('face'), 'btn small');
  check(vw, 'Measured readout (coordination view)', S.show.readout, (v) => { S.show.readout = v; A.notes(); });
  check(vw, 'Lighter drawing (pixel ratio 1)', false, (v) => A.setLight(v), 'Helps on a weak GPU');
  el('p', 'hint', 'Drag to orbit, right-drag or Shift+drag to pan, wheel to zoom towards the pointer. Keyboard on the picture: arrows orbit, Shift+arrows pan, + and - zoom, Home resets.', vw);
  A.onView = () => viewSeg.set(S.view);

  // --- layout
  const lay = section(panel, 'Layout, pull apart, explode');
  const layoutSeg = segmented(lay, 'Layout', [['exact', 'Exact', 'Every atom where the crystal structure has it'], ['pulled', 'Pulled apart', 'A textbook layout: DIPAMP and MAC moved off rhodium']], S.layout, (v) => A.setLayout(v));
  el('p', 'hint', 'Exact keeps every atom where the structure has it. Pulled apart moves DIPAMP along +x and MAC along −x, the dashed bonds still on rhodium; a reading aid, not an arrangement.', lay);
  const exOn = check(lay, 'Exploded view (Exact only)', false, (v) => A.setExplodeOn(v));
  const exS = slider(lay, 'Explode', { value: S.exTarget, onInput: (v) => { S.exTarget = v; if (S.explodeOn) { S.ex = v; A.refreshBase(); } } });
  const ret = button(lay, 'Return to setup', () => A.returnToSetup(), 'btn primary', 'Discard every move and turn; parts glide back');
  el('p', 'hint', 'With Exploded on: click a part, then drag it (Shift or the Rotate tool turns it). Keyboard: , and . pick the next part; Alt+arrows move it; Alt+Shift+arrows turn it; R switches tool.', lay);
  A.onLayout = () => { layoutSeg.set(S.layout); exOn.set(S.explodeOn); exS.input.disabled = !S.explodeOn; };
  A.onMoved = () => ret.classList.toggle('alert', A.allSubs().some((s) => s.user.lengthSq() > 0 || Math.abs(s.quat.w) < 0.9999999));
  A.onLayout();

  // --- selected part
  const selSec = section(panel, 'Selected part');
  const info = el('p', 'info', '', selSec);
  const toolSeg = segmented(selSec, 'Tool', [['move', 'Move'], ['rotate', 'Rotate']], S.tool, (v) => { S.tool = v; toolSeg.set(v); });
  const selReal = slider(selSec, 'This part', { onInput: (v) => { if (S.sel) A.setReal([S.sel], v); } });
  const isoChk = check(selSec, 'Isolate: fade all other parts', S.isolate, (v) => { S.isolate = v; A.refreshGhost(); });
  button(selSec, 'Reset this part', () => { if (S.sel) A.returnToSetup([S.sel]); }, 'btn small');
  const idle = 'Nothing selected. Click a part, or use the list below, or press . on the picture.';
  const hoverBox = document.getElementById('hover');
  const showHover = () => {
    const s = S.hover ?? S.sel; const parts = [];
    if (S.hover && S.hoverAtom !== null && S.hoverAtom !== undefined) parts.push(describeAtom(cx, S.hoverAtom));
    if (s) parts.push(describePart(s));
    hoverBox.textContent = parts.join(' — '); hoverBox.classList.toggle('on', parts.length > 0);
  };
  A.onSelect = () => { const s = S.sel; info.textContent = s ? describePart(s) : idle; toolSeg.set(S.tool); selReal.input.disabled = !s; if (s) selReal.set(s.real.value); isoChk.set(S.isolate); buildParts(); showHover(); };
  A.onHover = showHover;

  // --- section
  const sec = section(panel, 'Section sweep', false);
  check(sec, 'Cut with a plane', false, (v) => { S.section.on = v; A.updateSection(); A.refreshVisibility(); A.notes(); });
  const axisSeg = segmented(sec, 'Axis', [['y', 'Across the plane (y)'], ['x', 'x'], ['z', 'z']], S.section.axis, (v) => { S.section.axis = v; axisSeg.set(v); A.updateSection(); A.request(); });
  const secS = slider(sec, 'Sweep', { value: 0.5, onInput: (v) => { S.section.pos = v; A.updateSection(); A.request(); } });
  el('output', 'readout', '', sec).id = 'sec-pos';
  check(sec, 'Flip side', false, (v) => { S.section.flip = v; A.updateSection(); A.request(); });
  check(sec, 'Auto sweep', false, (v) => { S.section.auto = v; A.request(); });
  el('p', 'hint', 'Cut faces are hatched and tinted. Atoms are cut through their spheres.', sec);
  A.onSection = () => secS.set(S.section.pos);

  // --- look closer
  const teach = section(panel, 'Look closer');
  check(teach, 'Element letters', S.show.letters, (v) => { S.show.letters = v; A.request(); });
  check(teach, 'Hydrogens in the real layer (placed by geometry)', S.show.hydrogens, (v) => { S.show.hydrogens = v; A.refreshVisibility(); }, 'The file does not measure hydrogens: it places them on their carbon, nitrogen or oxygen ("riding")');
  check(teach, 'BF₄⁻ and the lattice 2-propanol', S.show.ions, (v) => { S.show.ions = v; A.refreshGhost(); A.notes(); A.goWhole(); }, 'The counter-ion and the solvent: packing neighbours in the crystal, not bound to rhodium');
  check(teach, 'Name tags', S.show.labels, (v) => { S.show.labels = v; A.request(); });
  check(teach, 'Scale bar (at the target depth)', S.show.scale, (v) => { S.show.scale = v; A.request(); });

  // --- parts
  const partsHost = el('div', 'parts', null, section(panel, 'Parts'));
  function buildParts() {
    partsHost.replaceChildren(); el('h4', null, `[Rh(DIPAMP)(MAC)]BF₄ · COD ${cx.data.entry}`, partsHost);
    for (const s of cx.subs) {
      const r = el('div', 'prow', null, partsHost); const sw = el('span', 'sw', null, r); sw.style.background = s.color;
      const b = el('button', 'pbtn', s.meta.label, r); b.type = 'button'; b.setAttribute('aria-pressed', String(s === S.sel));
      b.addEventListener('click', () => A.select(s === S.sel ? null : s));
      const rs = el('input', 'pslider', null, r); rs.type = 'range'; rs.min = 0; rs.max = 1; rs.step = 0.01; rs.value = s.real.value; rs.setAttribute('aria-label', `${s.meta.label} realism`);
      rs.addEventListener('input', () => A.setReal([s], Number(rs.value)));
    }
  }
  buildParts(); A.syncSliders(); A.onSelect();
}
