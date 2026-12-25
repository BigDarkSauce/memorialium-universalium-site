// Element letters of the textbook diagram (Rh, P, O, N, B, F) as camera-facing sprites at the file's atom positions: a paper disc
// ringed and lettered in the element's ink, as a printed structure sets them. Drawn with depth, so a nearer stick or ball hides
// them (except the letters of Rh and its ligating atoms, `through`, which show through the structure as the subject of the
// probe); nudged a little towards the camera so the atom's own ball does not. Shown only while the part is mostly diagram
// (realism under 0.5), at full strength (not faded), and not cut away by the section.
import * as THREE from 'three';
import { ELEMENT_INK } from './textbook.js';

const SIZE = { Rh: 0.115, P: 0.085, default: 0.072 }; // nm across the disc
const NUDGE = 0.07; // nm towards the camera

function texture(text, ink, theme) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fillStyle = theme.paperLit; g.fill(); g.lineWidth = 7; g.strokeStyle = ink; g.stroke();
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${text.length > 1 ? 54 : 66}px ${theme.font}`; g.fillText(text, 64, 68);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 2; return t;
}
const inkFor = (el, night) => (night ? `#${new THREE.Color(ELEMENT_INK[el] ?? '#474349').lerp(new THREE.Color('#ffffff'), el === 'Rh' ? 0.55 : 0.25).getHexString()}` : ELEMENT_INK[el] ?? '#474349');

export function createLetters(cx, theme, through = new Set()) {
  const group = new THREE.Group(); group.name = 'letters'; const items = [];
  for (const s of cx.subs) for (const a of s.meta.book.atoms) {
    if (!a.letter) continue;
    const mat = new THREE.SpriteMaterial({ map: texture(a.el, inkFor(a.el, theme.night), theme), depthTest: !through.has(a.label), depthWrite: false, transparent: true });
    const sp = new THREE.Sprite(mat); const k = SIZE[a.el] ?? SIZE.default; sp.scale.set(k, k, 1); sp.renderOrder = through.has(a.label) ? 9 : 7; sp.raycast = () => {};
    group.add(sp); items.push({ sp, s, a, local: new THREE.Vector3(...a.p) });
  }
  const tmp = new THREE.Vector3();
  return {
    group, items,
    retheme(th) { for (const it of items) { it.sp.material.map.dispose(); it.sp.material.map = texture(it.a.el, inkFor(it.a.el, th.night), th); it.sp.material.needsUpdate = true; } },
    update({ camera, enabled, cutAway }) {
      for (const it of items) {
        const world = it.local.clone().applyMatrix4(it.s.M).add(cx.group.position);
        const on = enabled && it.s.real.value < 0.5 && it.s.ghost.value > 0.5 && !cutAway(world);
        it.sp.visible = on; if (!on) continue;
        tmp.copy(camera.position).sub(world).normalize(); it.sp.position.copy(world).addScaledVector(tmp, NUDGE);
      }
    },
  };
}
