// Host page: ?fig=1|2&beat=n&t=0..1 (beat is 1-based) or ?fig=map&zoom=1|2|3&known=a,b&open=id
import { stateAt, render } from './engine.js';
import { scene as fig1 } from './fig1.js';
import { scene as fig2 } from './fig2.js';
import { buildMap } from './map.js';

const q = new URLSearchParams(location.search);
const svg = document.getElementById('stage'), card = document.getElementById('card');
const titleEl = document.getElementById('title'), bodyEl = document.getElementById('body'), pips = document.getElementById('pips');
const which = q.get('fig') || '1';

if (which === 'map') {
  card.hidden = true;
  const draw = () => {
    const W = window.innerWidth, H = window.innerHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    render(buildMap({ W, H, zoom: Number(q.get('zoom') || 2), known: q.get('known') ? q.get('known').split(',') : null, open: q.get('open') }), svg);
  };
  draw(); window.addEventListener('resize', draw);
  window.__ready = true;
} else {
  const scene = which === '2' ? fig2 : fig1;
  svg.setAttribute('viewBox', scene.view || '0 0 1280 800');
  let beat = Math.max(0, Math.min(scene.beats.length - 1, Number(q.get('beat') || 1) - 1));
  let t = q.has('t') ? Number(q.get('t')) : 1, raf = 0;
  for (let i = 0; i < scene.beats.length; i++) pips.appendChild(document.createElement('i'));
  const draw = () => {
    render(stateAt(scene, beat, t), svg);
    titleEl.textContent = scene.beats[beat].title; bodyEl.textContent = scene.beats[beat].body;
    [...pips.children].forEach((p, i) => { p.className = i < beat ? 'done' : i === beat ? 'now' : ''; });
  };
  const play = (from) => {
    cancelAnimationFrame(raf); const t0 = performance.now(); const ms = 400 + scene.beats[beat].ops.length * 45;
    const step = (now) => { t = Math.min(1, from + (now - t0) / ms); draw(); if (t < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); if (t < 1) { cancelAnimationFrame(raf); t = 1; draw(); } else if (beat < scene.beats.length - 1) { beat++; play(0); } }
    else if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); cancelAnimationFrame(raf); if (beat > 0) beat--; t = 1; draw(); }
  });
  draw();
  window.__ready = true;
}
