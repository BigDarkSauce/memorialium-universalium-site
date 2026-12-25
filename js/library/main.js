/**
 * The Memorialium (library.html; docs/rebuild/library/00-DESIGN.md): the owner's theatre of memory, where mementos of
 * books, articles and topics stand in 7 x 7 niches and open onto their palaces, lessons, films, concept maps and study.
 * Every frame is a pure function of the time and the arrangement (js/core/library): the page only remembers when things
 * began (the entry, a glide, a move, an opening), so any moment can be drawn again. Frames are drawn while something
 * moves, and at a gentle rate while the room only breathes (the shaft drifts, the emblems turn).
 * The arrangement (`mu-library/1`) is kept in localStorage and can be exported and imported as a file.
 */
import * as THREE from '../../vendor/three/three.module.js';
import { createLibraryStage, MEMENTO_GRAINS } from './stage.js';
import { createUI } from './ui.js';
import { createFreeCam } from '../cinema/freecam.js';
import { drift } from '../cinema/camera.js';
import { mementoForm } from './forms.js';
import { niche, parseKey, nicheKey, poseAt, TABLE } from '../core/library/theatre.js';
import { FORMAT, defaultArrangement, validate, place as placeIn, rename, nameTier, nameAisle, add, remove, search, byId, at, exportJSON, importJSON } from '../core/library/arrangement.js';
import { entryAt, moveAt, openAt, shaftAt, overview, nicheView, tableView, entryCamera, glide, ENTRY, settleAt, SETTLE, sectorOf, SECTOR } from '../core/library/motion.js';
import { span } from '../core/cinema/timeline.js';

const KEY = FORMAT;
const GLIDE = 1.5;
const page = document.documentElement;
// the page's clock; a browser check may hold it still at a chosen moment (__lib.hold) to photograph a move in flight
let held = null;
const seconds = () => held ?? performance.now() / 1000;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { arr: defaultArrangement(), note: null };
    const x = JSON.parse(raw);
    return validate(x).length ? { arr: defaultArrangement(), note: 'The saved arrangement could not be read; the theatre starts afresh.' } : { arr: importJSON(raw), note: null };
  } catch { return { arr: defaultArrangement(), note: null }; }
}
function save(arr) { try { localStorage.setItem(KEY, exportJSON(arr)); return true; } catch { return false; } }

const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
const placeKey = (p) => (p === 'table' ? 'table' : nicheKey(p.tier, p.aisle));

async function boot() {
  await Promise.all([document.fonts.load('600 64px "EB Garamond"'), document.fonts.load('400 16px "Alegreya Sans"')]).catch(() => {});
  const host = document.querySelector('[data-stage]'); const root = document.querySelector('[data-ui]');
  const stage = createLibraryStage(host, THREE);
  let { arr, note } = load();
  const t0 = seconds() - (new URLSearchParams(location.search).has('settled') ? 30 : 0);
  let view = { kind: 'overview' }; let cam = null; let camGlide = null; // { from, to, start }
  const moves = new Map(); // memento id -> { from: place, to: place, start }
  const settles = new Map(); // memento id -> when its niche began to glow as it landed
  let turn = 0; // on a narrow screen: which three aisles the overview faces (-2..2)
  const sector = () => aspect() < SECTOR.below;
  let carried = null; let openStart = null; let matches = new Set(); let dirty = true; let lastDraw = 0;
  const aspect = () => (host.clientWidth || 1) / (host.clientHeight || 1);
  const free = createFreeCam(host, { onChange: () => { dirty = true; } });

  // ---- what the owner does ------------------------------------------------------------------------------------------
  function viewCamera(v) {
    if (v.kind === 'niche') { const p = parseKey(v.key); return nicheView(niche(p.tier, p.aisle), aspect()); }
    if (v.kind === 'table') return tableView(aspect());
    return overview(aspect(), turn);
  }
  function setView(v) {
    const now = seconds();
    // coming back from a niche, a narrow screen faces that niche's aisles
    if (v.kind === 'overview' && view.kind === 'niche') turn = sectorOf(parseKey(view.key).aisle);
    camGlide = { from: cam ?? overview(aspect()), to: null, start: now, v };
    view = v; dirty = true; sync();
  }
  function commit(next, said) {
    arr = next; save(arr); if (said) ui.announce(said);
    matches = new Set(search(arr, ui.search.value)); ui.setHits(matches.size, ui.search.value); dirty = true; sync();
  }
  function moveTo(id, key) {
    const p = parseKey(key); const m = byId(arr, id); if (!m || !p) return;
    if (m.niche.tier === p.tier && m.niche.aisle === p.aisle) return;
    const other = at(arr, p.tier, p.aisle); const now = seconds();
    moves.set(id, { from: { ...m.niche }, to: p, start: now });
    if (other) moves.set(other.id, { from: p, to: { ...m.niche }, start: now + 0.25 });
    commit(placeIn(arr, id, p.tier, p.aisle), other ? `“${m.name}” and “${other.name}” trade places.` : `“${m.name}” moves to ${arr.tiers[p.tier]}, ${arr.aisles[p.aisle]}.`);
    if (view.kind === 'niche') setView({ kind: 'niche', key });
  }
  function carry(id) {
    const m = byId(arr, id); if (!m) return;
    if (carried && carried !== id) putBack(true);
    carried = id; openStart = null;
    moves.set(id, { from: { ...m.niche }, to: 'table', start: seconds() });
    setView({ kind: 'table', id }); ui.announce(`“${m.name}” is carried down to the table and opens.`);
  }
  function putBack(quiet = false) {
    if (!carried) return; const m = byId(arr, carried); const id = carried;
    carried = null; openStart = null;
    if (m) moves.set(id, { from: 'table', to: { ...m.niche }, start: seconds() });
    if (!quiet) { setView(m ? { kind: 'niche', key: nicheKey(m.niche.tier, m.niche.aisle) } : { kind: 'overview' }); ui.announce(m ? `“${m.name}” goes back to its niche.` : ''); }
  }
  const safe = (fn) => (...a) => { try { return fn(...a); } catch (e) { ui.announce(e.message); return null; } };

  const ui = createUI(root, {
    go: (key) => { if (carried) putBack(true); setView({ kind: 'niche', key }); ui.focusNiche(key); },
    back: () => { if (view.kind === 'table') putBack(); else setView({ kind: 'overview' }); },
    carry, putBack: () => putBack(),
    rename: (id, name) => commit(rename(arr, id, name), `The plaque now reads “${name.trim()}”.`),
    move: safe(moveTo), pick: () => { dirty = true; },
    add: ({ name, kind, key }) => {
      const p = key ? parseKey(key) : {};
      const { arrangement, id } = add(arr, { name, kind, tier: p.tier, aisle: p.aisle });
      const m = byId(arrangement, id); const k = nicheKey(m.niche.tier, m.niche.aisle);
      // the new jar gathers in its niche from grains falling out of the dark
      moves.set(id, { from: 'sky', to: { ...m.niche }, start: seconds() });
      commit(arrangement, `“${m.name}” stands in ${arrangement.tiers[m.niche.tier]}, ${arrangement.aisles[m.niche.aisle]}, to be studied.`);
      setView({ kind: 'niche', key: k });
    },
    remove: (id) => { const m = byId(arr, id); if (carried === id) { carried = null; } commit(remove(arr, id), `“${m.name}” is taken out of the theatre.`); setView({ kind: 'overview' }); },
    nameTier: (t, n) => commit(nameTier(arr, t, n)), nameAisle: (a, n) => commit(nameAisle(arr, a, n)),
    search: (q) => { matches = new Set(search(arr, q)); ui.setHits(matches.size, q); dirty = true; if (matches.size === 1 && view.kind !== 'table') { const m = byId(arr, [...matches][0]); setView({ kind: 'niche', key: nicheKey(m.niche.tier, m.niche.aisle) }); } },
    exportFile: () => {
      const a = document.createElement('a'); const url = URL.createObjectURL(new Blob([exportJSON(arr)], { type: 'application/json' }));
      a.href = url; a.download = 'memorialium.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      ui.announce('The arrangement is saved as memorialium.json.');
    },
    importFile: async (f) => { try { const next = importJSON(await f.text()); carried = null; moves.clear(); commit(next, 'The arrangement is loaded.'); setView({ kind: 'overview' }); } catch (e) { ui.announce(e.message); } },
    free: () => toggleFree(),
    turn: (d) => {
      const next = Math.max(-SECTOR.turns, Math.min(SECTOR.turns, turn + d)); if (next === turn) return;
      turn = next; setView({ kind: 'overview' }); ui.announce(`Facing ${arr.aisles[2 + turn]}, ${arr.aisles[3 + turn]} and ${arr.aisles[4 + turn]}.`);
    },
  });
  const toggleFree = () => { if (!cam) return; free.toggle(cam, seconds()); ui.setFree(free.on); sync(); dirty = true; };

  // the 3D doors on the table are buttons too
  const doorLayer = document.createElement('div'); doorLayer.className = 'lib-door3d-layer'; root.append(doorLayer);
  const doorBtns = new Map();
  function placeDoors() {
    const seen = new Set();
    if (view.kind === 'table' && !free.on) for (const d of stage.doorAnchors()) {
      seen.add(d.id); let b = doorBtns.get(d.id);
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'lib-door3d'; b.tabIndex = -1; b.addEventListener('click', () => ui.openDoor(d.id)); doorLayer.append(b); doorBtns.set(d.id, b); }
      b.setAttribute('aria-label', `Door: ${d.id}`); b.dataset.door = d.id;
      const [x, y, ok] = stage.project(d.at); b.hidden = !ok; b.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -50%)`;
    }
    for (const [id, b] of doorBtns) if (!seen.has(id)) b.hidden = true;
  }

  const uiView = () => ({ ...view, free: free.on, turn: sector() ? turn : undefined });
  function sync() { ui.render(arr, uiView()); }

  document.addEventListener('keydown', (e) => {
    if (ui.dialogOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (typing) return;
    if (e.key === '/') { e.preventDefault(); ui.search.focus(); return; }
    if (e.key === 'Escape') { if (ui.picking) ui.cancelPick(); else if (free.on) toggleFree(); else if (view.kind === 'table') putBack(); else if (view.kind === 'niche') setView({ kind: 'overview' }); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFree(); return; }
    if (sector() && view.kind === 'overview' && (e.key === '[' || e.key === ']')) { e.preventDefault(); ui.turn(e.key === '[' ? -1 : 1); return; }
    if (e.key.startsWith('Arrow') && !(e.target instanceof HTMLElement && e.target.classList.contains('lib-niche')) && view.kind !== 'table') { e.preventDefault(); ui.focusNiche(ui.focused); }
  });
  addEventListener('resize', () => { stage.resize(); dirty = true; });
  addEventListener('pagehide', () => save(arr));

  // ---- the frame: a function of the time and the arrangement ---------------------------------------------------------
  const sky = (p) => { const q = poseAt(p); return { ...q, pos: [q.pos[0] * 1.6, q.pos[1] + 9, q.pos[2] * 1.3], scale: 4 }; };
  const poseOf = (p, m) => (p === 'sky' ? sky(m.niche) : poseAt(p));
  const tableTop = TABLE.pos[1] + TABLE.size[1] / 2;
  function plaqueOf(p) {
    if (p === 'table') return { pos: [0, tableTop + 0.08, TABLE.pos[2] + 0.5], yaw: 0, scale: 1.7, tilt: -0.35 };
    const n = niche(p.tier, p.aisle); return { pos: n.plaque, yaw: n.yaw };
  }

  function frameAt(now) {
    const t = now - t0; const entry = entryAt(t);
    const mementos = []; const glows = new Map();
    arr.mementos.forEach((m, i) => {
      const home = carried === m.id ? 'table' : m.niche;
      const enter = entry.memento(i); const lit = matches.has(m.id);
      const mv = moves.get(m.id); let spec;
      if (mv && now >= mv.start) {
        const k = moveAt(now - mv.start); const old = poseOf(mv.from, m); const neu = poseOf(mv.to, m);
        const atOld = k.leave > 0.005;
        const from = mementoForm(MEMENTO_GRAINS, m, old); const to = mementoForm(MEMENTO_GRAINS, m, neu);
        spec = { pose: atOld ? old : neu, solid: (atOld ? k.leave : k.arrive) * (mv.from === 'sky' ? 1 : enter), plaque: atOld ? (mv.from === 'sky' ? null : plaqueOf(mv.from)) : plaqueOf(mv.to),
          grains: { from, to, fromKey: `${m.id}@${placeKey(mv.from)}`, toKey: `${m.id}@${placeKey(mv.to)}`, mix: k.mix, lift: mv.to === 'table' || mv.from === 'table' ? 2.2 : mv.from === 'sky' ? 0 : 3.6, solid: Math.max(k.leave, k.arrive), size: 3.6 } };
        if (mv.to !== 'table' && mv.from !== 'table' && !settles.has(m.id) && now - mv.start > SETTLE.at) settles.set(m.id, mv.start);
        spec.grains.stream = mv.from !== 'sky';
        if (k.done) { moves.delete(m.id); if (mv.to === 'table' && carried === m.id) openStart = now; }
      } else {
        const pose = poseAt(home); const form = mementoForm(MEMENTO_GRAINS, m, pose);
        const gather = span(t, ENTRY.memento0 - 3.2 + ENTRY.mementoStep * i, ENTRY.memento0 + 0.6 + ENTRY.mementoStep * i);
        spec = { pose, solid: enter, plaque: plaqueOf(home),
          grains: { from: mementoForm(MEMENTO_GRAINS, m, sky(m.niche)), to: form, fromKey: `${m.id}@sky`, toKey: `${m.id}@${placeKey(home)}`, mix: gather, lift: 0, size: home === 'table' ? 3.2 : 2.2 } };
      }
      // an empty jar has nothing to unfold yet: it stays closed on the table
      const open = home === 'table' && openStart !== null && !moves.has(m.id) && m.emblem.kind !== 'empty' ? openAt(now - openStart) : null;
      mementos.push({ id: m.id, memento: m, ...spec, lit, open });
      if (home !== 'table') {
        const c = m.emblem.kind === 'braid' ? hex(m.emblem.glow) : [0.55, 0.7, 0.95];
        // a niche a memento has just landed in breathes out once (settleAt), then glows as before
        const st = settles.get(m.id); const breath = st === undefined ? 0 : settleAt(now - st);
        if (st !== undefined && now - st > SETTLE.at + SETTLE.fade) settles.delete(m.id);
        glows.set(nicheKey(m.niche.tier, m.niche.aisle), { colour: c, k: (m.emblem.kind === 'braid' ? 1.15 : 0.38) * (lit ? 1.9 : 1) * (view.kind === 'niche' && view.key === nicheKey(m.niche.tier, m.niche.aisle) ? 1.3 : 1) * (1 + 2.4 * breath) });
      }
    });
    if (ui.picking || view.kind === 'niche') {
      const key = view.kind === 'niche' ? view.key : null;
      if (key && !glows.has(key)) glows.set(key, { colour: [0.75, 0.82, 1], k: 0.22 });
    }
    // the camera: the entry's look up into the oculus, then the owner's glides; a slow breath over all of it
    let c;
    if (camGlide) {
      if (!camGlide.to) camGlide.to = viewCamera(camGlide.v);
      const u = Math.min(1, (now - camGlide.start) / GLIDE); c = glide(camGlide.from, camGlide.to, u);
      if (u >= 1) { camGlide = { ...camGlide, done: true }; }
    } else c = entryCamera(t, aspect());
    if (camGlide?.done) c = viewCamera(view);
    cam = c;
    if (peek) return { time: t, entry, shaft: shaftAt(t), glows, mementos, camera: peek, moving: true };
    const shown = free.camera(drift(c, t, view.kind === 'overview' ? 0.35 : 0.12), now);
    return { time: t, entry, shaft: shaftAt(t), glows, mementos, camera: shown, moving: !entry.done || moves.size > 0 || settles.size > 0 || (camGlide && !camGlide.done) || (openStart !== null && now - openStart < 3.2) || free.gliding };
  }

  let current = null; let peek = null; let benching = false;
  function loop(ms) {
    const now = ms / 1000;
    if (benching) { requestAnimationFrame(loop); return; }
    const busy = current?.moving || dirty || free.on;
    if (busy || now - lastDraw > 1 / 20) {
      current = frameAt(seconds()); stage.draw(current); lastDraw = now; dirty = false;
      ui.place(stage.project, uiView(), { matches, arriving: new Set([...moves.entries()].filter(([, mv]) => mv.to !== 'table').map(([id]) => id)) }); placeDoors();
      if (current.moving) page.dataset.moving = ''; else delete page.dataset.moving;
      root.classList.toggle('is-entering', current.entry.tiers[6] < 0.95);
    }
    requestAnimationFrame(loop);
  }

  // ---- hooks for the browser check -------------------------------------------------------------------------------------
  globalThis.__lib = {
    arrangement: () => JSON.parse(JSON.stringify(arr)), view: () => ({ ...view }), moving: () => Boolean(current?.moving),
    go: (key) => { setView({ kind: 'niche', key }); }, overview: () => setView({ kind: 'overview' }),
    carry: (id) => carry(id), putBack: () => putBack(), move: (id, key) => moveTo(id, key),
    reset: () => { arr = defaultArrangement(); moves.clear(); carried = null; save(arr); sync(); dirty = true; },
    lit: () => { stage.draw(frameAt(seconds())); return stage.lit(); },
    t: () => seconds() - t0,
    peek: (c) => { peek = c; dirty = true; },
    turn: (d) => ui.turn(d), facing: () => turn,
    /** Start a move and hold the clock `after` seconds into it (hold(null) lets time run again). */
    moveAndHold: (id, key, after) => { held = seconds(); moveTo(id, key); held += after; dirty = true; },
    hold: (t) => { held = t; dirty = true; },
    /** Draw every frame for `secs` seconds, as fast as the browser allows, and count: the frame rate on this machine's GPU. */
    bench: (secs = 3) => new Promise((done) => {
      benching = true; let n = 0; let worst = 0; let last = performance.now(); const t0 = last;
      const tick = (ms) => {
        const f = frameAt(seconds()); stage.draw(f); n += 1; worst = Math.max(worst, ms - last); last = ms;
        if (ms - t0 < secs * 1000) requestAnimationFrame(tick); else { benching = false; done({ fps: Math.round((n * 1000) / (ms - t0)), worstMs: Math.round(worst), frames: n }); }
      };
      requestAnimationFrame(tick);
    }),
    gpu: () => { const gl = stage.canvas.getContext('webgl2') ?? stage.canvas.getContext('webgl'); const x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); },
  };

  sync();
  if (note) ui.announce(note);
  requestAnimationFrame(loop);
  page.dataset.ready = 'true';
}

boot().catch((e) => { page.dataset.startError = String(e?.message ?? e); page.dataset.ready = 'error'; });
