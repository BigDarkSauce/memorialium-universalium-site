/**
 * The Memorialium (library.html; docs/rebuild/library/00-DESIGN.md): the owner's theatres of memory, a ring of wings round
 * a rotunda, where mementos of books, articles and topics stand in 7 x 7 niches per wing and open onto their palaces,
 * lessons, films, concept maps and study. Every frame is a pure function of the time and the arrangement (js/core/library):
 * the page only remembers when things began (each wing's gathering, a glide or turn, a move, an opening), so any moment can
 * be drawn again. Frames are drawn while something moves, and at a gentle rate while the room only breathes.
 * The arrangement (`mu-library/2`; a saved `mu-library/1` migrates) is kept in localStorage and exported/imported as a file.
 */
import * as THREE from '../../vendor/three/three.module.js';
import { createLibraryStage, MEMENTO_GRAINS } from './stage.js';
import { createUI } from './ui.js';
import { createCompass, createPlanLayer } from './compass.js';
import { createFreeCam } from '../cinema/freecam.js';
import { drift } from '../cinema/camera.js';
import { mementoForm } from './forms.js';
import { niche, parseKey, nicheKey, poseAt, TABLE, PART_SCALE } from '../core/library/theatre.js';
import {
  FORMAT, FORMAT_V1, defaultArrangement, migrate, place as placeIn, moveToWing as moveWing, rename, nameTier, nameAisle, renameWing,
  addWing, removeWingInto, add, remove, search, byId, at, wingById, exportJSON, importJSON, countByWing, hitsByWing, freeNiches,
} from '../core/library/arrangement.js';
import { withShelf } from '../core/library/shelf.js';
import { styleOf, MAX_WINGS } from '../core/library/wings.js';
import { frameOf, wingYaw, ringRadius, toWorld, poseToWorld, viewToWorld, turnPath, turnSeconds, planView, shortest } from '../core/library/ring.js';
import { entryAt, moveAt, openAt, shaftAt, overview, nicheView, tableView, entryCamera, ENTRY, settleAt, SETTLE, sectorOf, SECTOR } from '../core/library/motion.js';
import { span } from '../core/cinema/timeline.js';

const KEY = FORMAT;
const page = document.documentElement;
let held = null;
const seconds = () => held ?? performance.now() / 1000;

/** The saved arrangement (or a fresh one), with a jar for every book of the project that it has not been offered yet. */
function load() { const { arr, note } = read(); return { arr: withShelf(arr), note }; }
function read() {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(FORMAT_V1);
    if (!raw) return { arr: defaultArrangement(), note: null };
    try { return { arr: migrate(JSON.parse(raw)), note: null }; } catch { return { arr: defaultArrangement(), note: 'The saved arrangement could not be read; the Memorialium starts afresh.' }; }
  } catch { return { arr: defaultArrangement(), note: null }; }
}
function save(arr) { try { localStorage.setItem(KEY, exportJSON(arr)); return true; } catch { return false; } }

const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
const placeKey = (p, n) => (p === 'sky' ? 'sky' : `${p.wing}:${p.table ? 'table' : nicheKey(p.tier, p.aisle)}@${n}`);
const homeOf = (m) => ({ wing: m.wing, tier: m.niche.tier, aisle: m.niche.aisle });

async function boot() {
  await Promise.all([document.fonts.load('600 64px "EB Garamond"'), document.fonts.load('400 16px "Alegreya Sans"')]).catch(() => {});
  const host = document.querySelector('[data-stage]'); const root = document.querySelector('[data-ui]');
  const stage = createLibraryStage(host, THREE);
  let { arr, note } = load();
  const t0 = seconds() - (new URLSearchParams(location.search).has('settled') ? 30 : 0);
  const born = new Map(arr.wings.map((w) => [w.id, t0])); // each wing gathers from grains from the moment it was raised
  let view = { kind: 'overview', wing: arr.wings[0].id };
  let cam = null; let camGlide = null; let entered = false;
  const moves = new Map(); const settles = new Map();
  let turn = 0; let carried = null; let openStart = null; let matches = new Set(); let dirty = true; let lastDraw = 0;
  const aspect = () => (host.clientWidth || 1) / (host.clientHeight || 1);
  const sector = () => aspect() < SECTOR.below;
  const free = createFreeCam(host, { onChange: () => { dirty = true; } });

  // ---- the ring --------------------------------------------------------------------------------------------------------
  const n = () => arr.wings.length;
  const index = (id) => Math.max(0, arr.wings.findIndex((w) => w.id === id));
  const frameW = (id) => frameOf(index(id), n());
  const wing = (id = view.wing) => wingById(arr, id) ?? arr.wings[0];
  const ringKey = () => arr.wings.map((w) => `${w.id}:${w.style}:${w.name}`).join('|');

  function localView(v) {
    if (v.kind === 'niche') { const p = parseKey(v.key); return nicheView(niche(p.tier, p.aisle), aspect()); }
    if (v.kind === 'table') return tableView(aspect());
    if (v.kind === 'plan') return planView(n(), aspect());
    return overview(aspect(), turn);
  }
  /** Go to a view, turning round the rotunda if it is in another wing (dir: +1 the right way round, -1 the left). */
  function setView(v, { dir = 0 } = {}) {
    const now = seconds();
    if (v.kind === 'overview' && view.kind === 'niche' && v.wing === view.wing) turn = sectorOf(parseKey(view.key).aisle);
    const from = cam ? { yaw: cam.yaw, view: cam.view } : { yaw: frameW(view.wing).yaw, view: localView(view) };
    let d = shortest(frameW(v.wing).yaw - from.yaw);
    if (dir > 0 && d > 1e-6) d -= 2 * Math.PI; if (dir < 0 && d < -1e-6) d += 2 * Math.PI;
    camGlide = { from, toYaw: from.yaw + d, start: now, v, high: Boolean(from.view.high) };
    entered = true; view = v; dirty = true; sync();
  }
  const hubOf = (g) => (g.high ? g.from.view : overview(aspect(), turn));

  function commit(next, said) {
    const ringChanged = next.wings.length !== arr.wings.length || next.wings.some((w, i) => w.id !== arr.wings[i]?.id);
    arr = next; save(arr); if (said) ui.announce(said);
    if (!wingById(arr, view.wing)) view = { kind: 'overview', wing: arr.wings[0].id };
    if (ringChanged && cam) { cam = { yaw: frameW(view.wing).yaw, view: cam.view }; camGlide = null; }
    refreshSearch(); dirty = true; sync();
  }
  function refreshSearch() { matches = new Set(search(arr, ui.search.value)); ui.setHits([...matches], ui.search.value); }

  const where = (m) => { const w = wing(m.wing); return `${styleOf(w.style).numeral} · ${w.name}, ${w.tiers[m.niche.tier]}, ${w.aisles[m.niche.aisle]}`; };
  function moveTo(id, key, wingId) {
    const p = parseKey(key); const m = byId(arr, id); if (!m || !p) return;
    const w = wingId ?? m.wing;
    if (m.wing === w && m.niche.tier === p.tier && m.niche.aisle === p.aisle) return;
    const other = at(arr, w, p.tier, p.aisle); const now = seconds();
    moves.set(id, { from: homeOf(m), to: { wing: w, ...p }, start: now });
    if (other) moves.set(other.id, { from: { wing: w, ...p }, to: homeOf(m), start: now + 0.25 });
    const next = placeIn(arr, id, p.tier, p.aisle, w);
    commit(next, other ? `“${m.name}” and “${other.name}” trade places.` : `“${m.name}” moves to ${where(byId(next, id))}.`);
    if (view.kind === 'niche' || w !== view.wing) setView({ kind: 'niche', wing: w, key });
  }
  function toWing(id, wingId) {
    const m = byId(arr, id); if (!m || m.wing === wingId) return;
    const spot = freeNiches(arr, wingId)[0];
    if (!spot) { ui.announce(`Every niche of ${wing(wingId).name} is taken.`); return; }
    moveTo(id, nicheKey(spot.tier, spot.aisle), wingId);
  }
  function carry(id) {
    const m = byId(arr, id); if (!m) return;
    if (carried && carried !== id) putBack(true);
    carried = id; openStart = null;
    moves.set(id, { from: homeOf(m), to: { wing: m.wing, table: true }, start: seconds() });
    setView({ kind: 'table', wing: m.wing, id }); ui.announce(`“${m.name}” is carried down to the table and opens.`);
  }
  function putBack(quiet = false) {
    if (!carried) return; const m = byId(arr, carried); const id = carried;
    carried = null; openStart = null;
    if (m) moves.set(id, { from: { wing: m.wing, table: true }, to: homeOf(m), start: seconds() });
    if (!quiet) { setView(m ? { kind: 'niche', wing: m.wing, key: nicheKey(m.niche.tier, m.niche.aisle) } : { kind: 'overview', wing: view.wing }); ui.announce(m ? `“${m.name}” goes back to its niche.` : ''); }
  }
  const safe = (fn) => (...a) => { try { return fn(...a); } catch (e) { ui.announce(e.message); return null; } };
  function goWing(id, dir = 0) {
    if (!wingById(arr, id)) return;
    if (carried) putBack(true);
    if (id !== view.wing) turn = dir > 0 ? -SECTOR.turns : dir < 0 ? SECTOR.turns : 0;
    setView({ kind: 'overview', wing: id }, { dir });
    const w = wing(id); ui.announce(`Facing ${styleOf(w.style).numeral} · ${w.name}: ${countByWing(arr)[id]} of 49 niches filled.`);
  }
  function stepWing(d) { const i = index(view.wing); const k = (i + d + n()) % n(); if (n() > 1) goWing(arr.wings[k].id, d); }
  function openMemento(id) {
    const m = byId(arr, id); if (!m) return;
    if (carried) putBack(true);
    setView({ kind: 'niche', wing: m.wing, key: nicheKey(m.niche.tier, m.niche.aisle) });
    ui.focusNiche(nicheKey(m.niche.tier, m.niche.aisle));
  }
  function raiseWing() {
    if (n() >= MAX_WINGS) { ui.announce(`The ring is full: ${MAX_WINGS} wings stand round the rotunda.`); return; }
    const { arrangement, id } = addWing(arr);
    born.set(id, seconds());
    const w = wingById(arrangement, id); const s = styleOf(w.style);
    commit(arrangement, `${s.numeral} · ${w.name} gathers from the dark: ${s.stone}, its lamps burning with ${s.flame.salt}.`);
    goWing(id, 1);
  }

  /**
   * Take a wing down (after the owner confirmed it in the dialog): its mementos, if any, first move into the wing `into`
   * (js/core/library/arrangement.js removeWingInto refuses, with a plain reason, rather than lose one). The ring re-forms:
   * every wing's place is recomputed, the camera starts where the removed wing stood and turns to the wing that received
   * the mementos, or else to its left-hand neighbour. The change is saved; for a few seconds it can be undone.
   */
  function takeDown(id, into) {
    const w = wingById(arr, id); if (!w) return;
    const before = arr; const i = index(id); const oldN = n();
    const movedIds = arr.mementos.filter((m) => m.wing === id).map((m) => m.id);
    const next = removeWingInto(arr, id, into); // throws a RangeError the dialog shows; nothing has changed yet
    if (carried) putBack(true);
    const dest = into ?? arr.wings[i - 1]?.id ?? arr.wings[i + 1].id;
    born.delete(id);
    view = { kind: 'overview', wing: dest }; turn = 0;
    commit(next);
    // the camera starts where the removed wing stood (half a step between its old neighbours in the new ring), then turns
    const fromYaw = n() <= 1 ? wingYaw(i, oldN) : -((i - 0.5) * 2 * Math.PI) / n();
    cam = { yaw: fromYaw, view: overview(aspect(), 0) }; camGlide = null;
    const now = seconds();
    for (const mid of movedIds) { const m = byId(next, mid); moves.set(mid, { from: 'sky', to: homeOf(m), start: now + 0.4 }); }
    setView({ kind: 'overview', wing: dest });
    const d = wing(dest); const s = styleOf(w.style);
    const said = movedIds.length
      ? `${s.numeral} · ${w.name} is taken down; its ${movedIds.length} ${movedIds.length === 1 ? 'memento now stands' : 'mementos now stand'} in ${styleOf(d.style).numeral} · ${d.name}.`
      : `${s.numeral} · ${w.name} is taken down; the ring closes up.`;
    ui.announce(said);
    ui.offerUndo(said, () => {
      if (arr !== next) { ui.announce('It can no longer be undone: the Memorialium has changed since.'); return; }
      const t = seconds(); born.set(id, t);
      commit(before);
      for (const mid of movedIds) { const m = byId(before, mid); moves.set(mid, { from: 'sky', to: homeOf(m), start: t + 0.4 }); }
      goWing(id);
      ui.announce(`${s.numeral} · ${w.name} stands again${movedIds.length ? ', with its mementos back in their niches' : ''}.`);
    }, 10);
  }

  const ui = createUI(root, {
    go: (key) => { if (carried) putBack(true); setView({ kind: 'niche', wing: view.wing, key }); ui.focusNiche(key); },
    back: () => { if (view.kind === 'table') putBack(); else setView({ kind: 'overview', wing: view.wing }); },
    carry, putBack: () => putBack(),
    rename: (id, name) => commit(rename(arr, id, name), `The plaque now reads “${name.trim()}”.`),
    move: safe((id, key) => moveTo(id, key, view.wing)), toWing: safe(toWing), pick: () => { dirty = true; },
    add: ({ name, kind, key, wing: w }) => {
      const p = key ? parseKey(key) : {};
      const { arrangement, id } = add(arr, { name, kind, wing: w ?? view.wing, tier: p.tier, aisle: p.aisle });
      const m = byId(arrangement, id);
      moves.set(id, { from: 'sky', to: homeOf(m), start: seconds() });
      commit(arrangement, `“${m.name}” stands in ${where(m)}, to be studied.`);
      setView({ kind: 'niche', wing: m.wing, key: nicheKey(m.niche.tier, m.niche.aisle) });
    },
    remove: (id) => { const m = byId(arr, id); if (carried === id) carried = null; commit(remove(arr, id), `“${m.name}” is taken out of the Memorialium.`); setView({ kind: 'overview', wing: view.wing }); },
    nameTier: (t, nm) => commit(nameTier(arr, view.wing, t, nm)), nameAisle: (a, nm) => commit(nameAisle(arr, view.wing, a, nm)),
    renameWing: safe((id, nm) => commit(renameWing(arr, id, nm), `The wing is now called “${nm.trim()}”.`)),
    removeWing: (id, into) => takeDown(id, into), // a refusal is thrown to the dialog, which shows it
    addWing: safe(raiseWing),
    search: (q) => {
      matches = new Set(search(arr, q)); ui.setHits([...matches], q); dirty = true; sync();
      if (matches.size === 1 && view.kind !== 'table') openMemento([...matches][0]);
    },
    open: openMemento,
    exportFile: () => {
      const a = document.createElement('a'); const url = URL.createObjectURL(new Blob([exportJSON(arr)], { type: 'application/json' }));
      a.href = url; a.download = 'memorialium.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      ui.announce('The arrangement is saved as memorialium.json.');
    },
    importFile: async (f) => {
      try { const next = withShelf(importJSON(await f.text())); carried = null; moves.clear(); for (const w of next.wings) if (!born.has(w.id)) born.set(w.id, seconds()); commit(next, 'The arrangement is loaded.'); goWing(arr.wings[0].id); } catch (e) { ui.announce(e.message); }
    },
    free: () => toggleFree(),
    turn: (d) => {
      const next = turn + d;
      if (next < -SECTOR.turns || next > SECTOR.turns) { stepWing(d); return; } // past the last aisles: on round the ring to the next wing
      turn = next; setView({ kind: 'overview', wing: view.wing });
      const w = wing(); ui.announce(`Facing ${w.aisles[2 + turn]}, ${w.aisles[3 + turn]} and ${w.aisles[4 + turn]}.`);
    },
  });
  const toggleFree = () => { if (!cam) return; free.toggle(worldCam(cam), seconds()); ui.setFree(free.on); sync(); dirty = true; };

  const compass = createCompass(root, {
    goWing: (id) => goWing(id), step: stepWing, addWing: safe(raiseWing), drop: safe(toWing),
    removeWing: (id) => { if (carried) putBack(true); ui.confirmRemoveWing(id); },
    plan: () => { if (view.kind === 'plan') setView({ kind: 'overview', wing: view.wing }); else { if (carried) putBack(true); setView({ kind: 'plan', wing: view.wing }); } },
    picking: () => ui.picking, cancelPick: () => ui.cancelPick(),
  });
  const plan = createPlanLayer(root, { open: openMemento, goWing: (id) => goWing(id) });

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

  const uiView = () => ({ ...view, free: free.on, turn: sector() ? turn : undefined, turning: Boolean(camGlide && Math.abs(camGlide.toYaw - camGlide.from.yaw) > 1e-6) });
  function sync() {
    ui.render(arr, uiView());
    compass.render(arr, { wing: view.wing, kind: view.kind, counts: countByWing(arr), hits: hitsByWing(arr, [...matches]), query: ui.search.value });
  }

  document.addEventListener('keydown', (e) => {
    if (ui.dialogOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (typing) return;
    if (e.key === '/') { e.preventDefault(); ui.search.focus(); return; }
    if (e.key === 'Escape') { if (ui.picking) ui.cancelPick(); else if (free.on) toggleFree(); else if (view.kind === 'table') putBack(); else if (view.kind !== 'overview') setView({ kind: 'overview', wing: view.wing }); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFree(); return; }
    if (e.key === 'p' || e.key === 'P') { e.preventDefault(); compass.togglePlan(); return; }
    if (e.key === ',' || e.key === '<' || e.key === 'PageUp') { e.preventDefault(); stepWing(-1); return; }
    if (e.key === '.' || e.key === '>' || e.key === 'PageDown') { e.preventDefault(); stepWing(1); return; }
    if (/^[1-8]$/.test(e.key) && arr.wings[Number(e.key) - 1]) { e.preventDefault(); goWing(arr.wings[Number(e.key) - 1].id); return; }
    if (sector() && view.kind === 'overview' && (e.key === '[' || e.key === ']')) { e.preventDefault(); ui.turn(e.key === '[' ? -1 : 1); return; }
    if (e.key.startsWith('Arrow') && !(e.target instanceof HTMLElement && e.target.classList.contains('lib-niche')) && view.kind !== 'table' && view.kind !== 'plan') { e.preventDefault(); ui.focusNiche(ui.focused); }
  });
  addEventListener('resize', () => { stage.resize(); dirty = true; });
  addEventListener('pagehide', () => save(arr));

  // ---- the frame: a function of the time and the arrangement ---------------------------------------------------------------
  const worldCam = (c) => viewToWorld({ yaw: c.yaw, D: ringRadius(n()) }, c.view);
  const tableTop = TABLE.pos[1] + TABLE.size[1] / 2;
  function poseOf(p, m) {
    if (p === 'sky') { const q = poseAt(m.niche); const f = frameW(m.wing); return poseToWorld(f, { ...q, pos: [q.pos[0] * 1.6, q.pos[1] + 9, q.pos[2] * 1.3], scale: 4 }); }
    const at0 = poseAt(p.table ? 'table' : p);
    return poseToWorld(frameW(p.wing), m.of && !p.table ? { ...at0, scale: PART_SCALE } : at0);
  }
  function plaqueOf(p) {
    if (p === 'sky') return null;
    const f = frameW(p.wing);
    if (p.table) return poseToWorld(f, { pos: [0, tableTop + 0.08, TABLE.pos[2] + 0.5], yaw: 0, scale: 1.7, tilt: -0.35 });
    const k = niche(p.tier, p.aisle); return poseToWorld(f, { pos: k.plaque, yaw: k.yaw });
  }
  /** Which wings the camera can see: the faced one; every wing the turn sweeps past; all of them from the plan. */
  function visibleWings(yaw) {
    const all = arr.wings.map((w) => w.id);
    if (view.kind === 'plan' || camGlide?.high || free.on) return new Set(all);
    const out = new Set([view.wing]);
    if (camGlide) {
      const a = Math.min(camGlide.from.yaw, camGlide.toYaw); const b = Math.max(camGlide.from.yaw, camGlide.toYaw);
      arr.wings.forEach((w, i) => { const y = frameOf(i, n()).yaw; for (const k of [-2, -1, 0, 1, 2]) { const yy = y + k * 2 * Math.PI; if (yy > a - 1.3 && yy < b + 1.3) out.add(w.id); } });
    } else arr.wings.forEach((w, i) => { if (Math.abs(shortest(frameOf(i, n()).yaw - yaw)) < 0.35) out.add(w.id); });
    return out;
  }

  function frameAt(now) {
    const t = now - t0; const N = n();
    // the camera: the entry's look up into the oculus, then the owner's glides and turns; a slow breath over all of it
    if (camGlide) {
      const to = { yaw: camGlide.toYaw, view: localView(camGlide.v) }; const hub = hubOf(camGlide);
      const dur = turnSeconds(camGlide.from, to, hub); const u = Math.min(1, (now - camGlide.start) / dur);
      cam = turnPath(camGlide.from, to, hub, u);
      if (u >= 1) { cam = { yaw: camGlide.toYaw, view: localView(view) }; camGlide = null; }
    } else cam = { yaw: cam?.yaw ?? frameW(view.wing).yaw, view: entered ? localView(view) : entryCamera(t, aspect()) };
    const vis = visibleWings(cam.yaw);
    const entries = new Map(arr.wings.map((w) => [w.id, entryAt(now - (born.get(w.id) ?? t0))]));
    const glowsOf = new Map(arr.wings.map((w) => [w.id, new Map()]));
    const mementos = []; const perWing = new Map();
    for (const m of arr.mementos) {
      const i = perWing.get(m.wing) ?? 0; perWing.set(m.wing, i + 1);
      const entry = entries.get(m.wing); const home = carried === m.id ? { wing: m.wing, table: true } : homeOf(m);
      const enter = entry.memento(Math.min(i, 9)); const lit = matches.has(m.id);
      const mv = moves.get(m.id); let spec;
      if (mv && now >= mv.start) {
        const k = moveAt(now - mv.start); const old = poseOf(mv.from, m); const neu = poseOf(mv.to, m);
        const atOld = k.leave > 0.005; const fromSky = mv.from === 'sky'; const table = mv.to.table || mv.from.table;
        const from = mementoForm(MEMENTO_GRAINS, m, old); const to = mementoForm(MEMENTO_GRAINS, m, neu);
        const far = Math.hypot(old.pos[0] - neu.pos[0], old.pos[2] - neu.pos[2]);
        spec = { pose: atOld ? old : neu, solid: (atOld ? k.leave : k.arrive) * (fromSky ? 1 : enter), plaque: atOld ? plaqueOf(mv.from) : plaqueOf(mv.to),
          grains: { from, to, fromKey: `${m.id}@${placeKey(mv.from, N)}`, toKey: `${m.id}@${placeKey(mv.to, N)}`, mix: k.mix, lift: table ? 2.2 : fromSky ? 0 : 3.6 + far * 0.18, solid: Math.max(k.leave, k.arrive), size: 3.6, stream: !fromSky } };
        if (!table && !settles.has(m.id) && now - mv.start > SETTLE.at) settles.set(m.id, mv.start);
        spec.hidden = !(vis.has(m.wing) || (!fromSky && vis.has(mv.from.wing)));
        if (k.done) { moves.delete(m.id); if (mv.to.table && carried === m.id) openStart = now; }
      } else {
        const pose = poseOf(home, m); const form = mementoForm(MEMENTO_GRAINS, m, pose);
        const tt = now - (born.get(m.wing) ?? t0);
        const gather = span(tt, ENTRY.memento0 - 3.2 + ENTRY.mementoStep * Math.min(i, 9), ENTRY.memento0 + 0.6 + ENTRY.mementoStep * Math.min(i, 9));
        spec = { pose, solid: enter, plaque: plaqueOf(home), hidden: !vis.has(m.wing),
          grains: { from: mementoForm(MEMENTO_GRAINS, m, poseOf('sky', m)), to: form, fromKey: `${m.id}@sky@${N}`, toKey: `${m.id}@${placeKey(home, N)}`, mix: gather, lift: 0, size: home.table ? 3.2 : 2.2 } };
      }
      const open = home.table && openStart !== null && !moves.has(m.id) && m.emblem.kind !== 'empty' ? openAt(now - openStart) : null;
      mementos.push({ id: m.id, memento: m, ...spec, lit, open });
      if (!home.table) {
        const full = m.emblem.kind !== 'empty'; const c = full ? hex(m.emblem.glow ?? '#ffd36b') : [0.55, 0.7, 0.95];
        const st = settles.get(m.id); const breath = st === undefined ? 0 : settleAt(now - st);
        if (st !== undefined && now - st > SETTLE.at + SETTLE.fade) settles.delete(m.id);
        const key = nicheKey(m.niche.tier, m.niche.aisle);
        glowsOf.get(m.wing).set(key, { colour: c, k: (full ? (m.of ? 0.85 : 1.15) : 0.38) * (lit ? 1.9 : 1) * (view.kind === 'niche' && view.wing === m.wing && view.key === key ? 1.3 : 1) * (1 + 2.4 * breath) });
      }
    }
    if (view.kind === 'niche') { const g = glowsOf.get(view.wing); if (g && !g.has(view.key)) g.set(view.key, { colour: [0.75, 0.82, 1], k: 0.22 }); }
    const wings = arr.wings.map((w, i) => ({ id: w.id, name: w.name, style: styleOf(w.style), frame: frameOf(i, N), entry: entries.get(w.id), shaft: shaftAt(t + i * 41.3), glows: glowsOf.get(w.id), visible: vis.has(w.id) }));
    const floor = Math.max(...wings.map((w) => w.entry.floor));
    const world = worldCam(cam);
    const shown = peek ?? free.camera(drift(world, t, view.kind === 'overview' ? 0.35 : view.kind === 'plan' ? 1.2 : 0.12), now);
    const busy = wings.some((w) => w.visible && !w.entry.done) || moves.size > 0 || settles.size > 0 || Boolean(camGlide) || (openStart !== null && now - openStart < 3.2) || free.gliding;
    return { time: t, ringKey: ringKey(), wings, floor, mementos, camera: shown, moving: Boolean(peek) || busy, entering: (entries.get(view.wing)?.tiers[6] ?? 1) < 0.95 };
  }

  let current = null; let peek = null; let benching = false;
  const projectLocal = (p) => stage.project(toWorld(frameW(view.wing), p));
  function loop(ms) {
    const now = ms / 1000;
    if (benching) { requestAnimationFrame(loop); return; }
    const busy = current?.moving || dirty || free.on;
    if (busy || now - lastDraw > 1 / 20) {
      current = frameAt(seconds()); stage.draw(current); lastDraw = now; dirty = false;
      const v = uiView();
      ui.place(projectLocal, v, { matches, arriving: new Set([...moves.entries()].filter(([, mv]) => !mv.to.table).map(([id]) => id)) }); placeDoors();
      compass.place(cam.yaw, arr);
      plan.place(view.kind === 'plan' && !camGlide && !free.on, arr, { project: stage.project, frameOf: (id) => frameW(id), matches });
      if (current.moving) page.dataset.moving = ''; else delete page.dataset.moving;
      root.classList.toggle('is-entering', current.entering);
    }
    requestAnimationFrame(loop);
  }

  // ---- hooks for the browser check ---------------------------------------------------------------------------------------
  globalThis.__lib = {
    arrangement: () => JSON.parse(JSON.stringify(arr)), view: () => ({ ...view }), moving: () => Boolean(frameAt(seconds()).moving),
    go: (key, w) => { setView({ kind: 'niche', wing: w ?? view.wing, key }); }, overview: () => setView({ kind: 'overview', wing: view.wing }),
    carry: (id) => carry(id), putBack: () => putBack(), move: (id, key, w) => moveTo(id, key, w), toWing: (id, w) => toWing(id, w),
    reset: () => { arr = defaultArrangement(); moves.clear(); carried = null; save(arr); view = { kind: 'overview', wing: 'w1' }; cam = null; camGlide = null; sync(); dirty = true; },
    lit: () => { stage.draw(frameAt(seconds())); return stage.lit(); },
    t: () => seconds() - t0,
    peek: (c) => { peek = c; dirty = true; },
    /** Look from a camera given in the faced wing's own frame (a browser check's close look at a wing's table). */
    peekLocal: (c) => { peek = c && viewToWorld(frameW(view.wing), c); dirty = true; },
    turn: (d) => ui.turn(d), facing: () => turn,
    addWing: () => raiseWing(), removeWing: (id, into) => takeDown(id, into), goWing: (id, dir = 0) => goWing(id, dir), stepWing: (d) => stepWing(d), plan: () => setView({ kind: 'plan', wing: view.wing }),
    search: (q) => { ui.search.value = q; ui.search.dispatchEvent(new Event('input')); },
    open: (id) => openMemento(id),
    moveAndHold: (id, key, after) => { held = seconds(); moveTo(id, key); held += after; dirty = true; },
    toWingAndHold: (id, w, after) => { held = seconds(); toWing(id, w); held += after; dirty = true; },
    /** Start a turn to wing `id` and hold the clock `after` seconds into it. */
    turnAndHold: (id, after, dir = 1) => { held = seconds(); goWing(id, dir); held += after; dirty = true; },
    hold: (t) => { held = t; dirty = true; },
    bench: (secs = 3) => new Promise((done) => {
      benching = true; let k = 0; let worst = 0; let last = performance.now(); const b0 = last;
      const tick = (ms) => {
        const f = frameAt(seconds()); stage.draw(f); k += 1; worst = Math.max(worst, ms - last); last = ms;
        if (ms - b0 < secs * 1000) requestAnimationFrame(tick); else { benching = false; done({ fps: Math.round((k * 1000) / (ms - b0)), worstMs: Math.round(worst), frames: k }); }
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
