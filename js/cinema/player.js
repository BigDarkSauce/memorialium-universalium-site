/**
 * The cinema player: controls that all drive the pure clock (js/core/cinema/clock.js), and the words over the film
 * (a chapter card at the start of each scene, one caption line, one equation line). It draws nothing itself: the page
 * asks tick(dt) each animation frame and redraws the stage when the time moved.
 *
 *   createPlayer(root, { episode, cast?, deeper?, onDeeper(d), onHold(id), onEnd(), onChange(), onNames(height) }) ->
 *   structures: the film's real structures ([{ scene, probe, view, title }], ../core/cinema/structures.js); an "In 3D" chip calls onStructure(s).
 *   deeper: the episode's deep dives ([{ id, title, scene }]); while a scene that has one plays, a "Go deeper" chip offers it.
 *   cast: the station's metaphor cast (js/cinema/palettes.js); a scene that plays a part shows a quiet tag naming the
 *   anchor and what it stands for ("granite · the axiom MI"), so the analogy is said once, plainly, then acted.
 *     { tick(dt) -> moved, state(), seek(t), toggle(), play(dir?), pause(), release(id), speed(s), refresh(), show(on), dispose() }
 * Keys (ignored while typing): Space play/pause · ← → 5 s · Shift+← → chapter · J unwind · K pause · L play · [ ] speed ·
 * Home End · 0–9 jump to 0–90 %.
 */
import { clock, timeline } from '../core/cinema/index.js';
import { span } from '../core/cinema/timeline.js';
import { structuresByScene } from '../core/cinema/structures.js';

export const SPEEDS = Object.freeze([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];

export const clockText = (t) => { const s = Math.max(0, Math.floor(t + 1e-6)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

const typing = (t) => t instanceof HTMLElement && (t.isContentEditable || t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !['range', 'button', 'checkbox'].includes(t.type)));

export function createPlayer(root, { episode, cast = [], deeper = [], onDeeper = () => {}, structures = [], onStructure = () => {}, onHold = () => {}, onEnd = () => {}, onChange = () => {}, onNames = () => {}, read = (t) => t }) {
  const ep = episode.ep;
  let cardShown = 0; // how far the chapter card is up (0 to 1): a model note waits under it
  let c = clock.start(); let lastHeld = null; let ended = false;
  const chapters = timeline.chapters(ep);

  // ---- the words over the film --------------------------------------------------------------------------------
  const words = el('div', 'cine-words');
  const card = el('div', 'cine-card', { 'aria-hidden': 'true' });
  const kicker = el('p', 'cine-card__kicker'); const title = el('h2', 'cine-card__title');
  card.append(kicker, title);
  const math = el('p', 'cine-math', { lang: 'zxx' });
  const caption = el('p', 'cine-caption', { 'aria-live': 'polite' });
  const who = el('span', 'cine-caption__who'); const say = el('span', 'cine-caption__say');
  caption.append(who, say);
  const heldNote = el('p', 'cine-held', { text: 'The film waits for your move.', hidden: '' });
  const anchor = el('p', 'cine-anchor', { 'aria-live': 'off' });
  const castOf = new Map();
  for (const c of cast) if (c.scene) castOf.set(c.scene, [...(castOf.get(c.scene) ?? []), c]);
  const deep = el('div', 'cine-deeper', { role: 'group', 'aria-label': 'Go deeper' });
  const deepOf = new Map();
  for (const d of deeper) deepOf.set(d.scene, [...(deepOf.get(d.scene) ?? []), d]);
  const real3d = structuresByScene(structures, ep.scenes.map((s) => s.id));
  /** One chip of the scene: a dive ("Go deeper") or a real structure ("In 3D"). */
  const chip = (kick, name, tipText, go, cls = '') => { const b = el('button', `cine-deeper__btn${cls}`, { type: 'button', title: tipText }); b.append(el('span', 'cine-deeper__k', { text: kick }), el('span', 'cine-deeper__t', { text: name })); b.addEventListener('click', go); return b; };
  let deepShown = '';
  /** The cards and the model note stay below the object names, however many lines these take (0 while the player is hidden). */
  const measureNames = () => { const h = anchor.textContent ? anchor.offsetHeight : 0; deep.style.setProperty('--cine-names-h', `${h}px`); onNames(h); };
  // Their height is known only once the player shows, and changes when a font arrives late or the phone turns: the browser tells.
  const namesWatch = new ResizeObserver(measureNames); namesWatch.observe(anchor);
  words.append(card, anchor, deep, math, caption, heldNote);

  // ---- the bar ------------------------------------------------------------------------------------------------
  const bar = el('div', 'cine-bar', { role: 'group', 'aria-label': 'Playback' });
  const track = el('div', 'cine-track');
  const scrub = el('input', 'cine-scrub', { type: 'range', min: '0', max: String(ep.total), step: '0.01', value: '0', 'aria-label': 'Time in the film' });
  const fill = el('div', 'cine-track__fill');
  const ticks = el('div', 'cine-ticks');
  const tip = el('div', 'cine-tip', { hidden: '' });
  chapters.forEach((ch, i) => {
    const b = el('button', 'cine-tick', { type: 'button', 'aria-label': `Chapter ${i + 1}: ${ch.title}`, 'data-at': String(ch.at) });
    b.style.left = `${(ch.at / ep.total) * 100}%`;
    b.addEventListener('click', () => seek(ch.at + 0.01));
    b.addEventListener('pointerenter', () => showTip(ch, i)); b.addEventListener('pointerleave', () => { tip.hidden = true; });
    b.addEventListener('focus', () => showTip(ch, i)); b.addEventListener('blur', () => { tip.hidden = true; });
    ticks.append(b);
  });
  track.append(fill, ticks, scrub, tip);
  function showTip(ch, i) { tip.textContent = `${ROMAN[i]} · ${ch.title} · ${clockText(ch.at)}`; tip.style.left = `${(ch.at / ep.total) * 100}%`; tip.hidden = false; }

  const row = el('div', 'cine-row');
  const playBtn = el('button', 'cine-btn cine-btn--play', { type: 'button', 'aria-label': 'Play (Space)' });
  const unwindBtn = el('button', 'cine-btn cine-btn--unwind', { type: 'button', 'aria-pressed': 'false', title: 'Unwind: play backwards (J)', text: 'Unwind' });
  const time = el('span', 'cine-time', { 'aria-live': 'off' });
  const chapterName = el('span', 'cine-chapter');
  const speeds = el('div', 'cine-speeds', { role: 'group', 'aria-label': 'Speed' });
  const speedBtns = SPEEDS.map((s) => { const b = el('button', 'cine-speed', { type: 'button', 'aria-pressed': String(s === 1), text: `${s}×` }); b.addEventListener('click', () => speed(s * Math.sign(c.speed))); speeds.append(b); return b; });
  row.append(playBtn, unwindBtn, time, chapterName, speeds);
  bar.append(track, row);
  root.append(words, bar);

  // ---- actions ------------------------------------------------------------------------------------------------
  const changed = () => { refresh(); onChange(); };
  function seek(t) { c = clock.seek(c, t, ep); lastHeld = null; changed(); }
  function toggle() { if (!c.held) { if (!c.playing && c.speed > 0 && c.t >= ep.total) c = clock.seek(c, 0, ep); c = clock.toggle(c); } changed(); }
  function play(dir = 1) { if (c.held) return; const s = Math.abs(c.speed) * dir; c = clock.setSpeed(c, s); if (!c.playing) c = clock.toggle(c); changed(); }
  function pause() { if (c.playing) c = clock.toggle(c); changed(); }
  function speed(s) { c = clock.setSpeed(c, s); changed(); }
  function release(id) { c = clock.release(c, id); c = clock.setSpeed(c, Math.abs(c.speed)); if (!c.playing) c = clock.toggle(c); lastHeld = null; changed(); }
  function step(dir) { const i = SPEEDS.indexOf(Math.abs(c.speed)); const j = Math.min(SPEEDS.length - 1, Math.max(0, i + dir)); speed(SPEEDS[j] * Math.sign(c.speed)); }
  function chapterJump(dir) {
    const { index, local } = timeline.locate(ep, c.t);
    const to = dir < 0 ? (local > 1.5 ? index : index - 1) : index + 1;
    seek(chapters[Math.min(chapters.length - 1, Math.max(0, to))].at + 0.01);
  }

  playBtn.addEventListener('click', toggle);
  unwindBtn.addEventListener('click', () => (c.speed < 0 && c.playing ? play(1) : play(-1)));
  scrub.addEventListener('input', () => seek(Number(scrub.value)));

  function onKey(e) {
    if (root.hidden || root.closest('[inert]') || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target instanceof Element && e.target.closest('.cine-hold, .cine-panel')) return;
    const k = e.key; let done = true;
    if (k === ' ') toggle();
    else if (k === 'ArrowLeft') (e.shiftKey ? chapterJump(-1) : seek(c.t - 5));
    else if (k === 'ArrowRight') (e.shiftKey ? chapterJump(1) : seek(c.t + 5));
    else if (k === 'j' || k === 'J') play(-1);
    else if (k === 'k' || k === 'K') pause();
    else if (k === 'l' || k === 'L') play(1);
    else if (k === '[') step(-1);
    else if (k === ']') step(1);
    else if (k === 'Home') seek(0);
    else if (k === 'End') seek(ep.total);
    else if (/^[0-9]$/.test(k)) seek((Number(k) / 10) * ep.total);
    else done = false;
    if (done) e.preventDefault();
  }
  const swallowSpace = (e) => { if (e.key === ' ' && !typing(e.target) && !root.hidden && !(e.target instanceof Element && e.target.closest('.cine-hold, .cine-panel'))) e.preventDefault(); };
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', swallowSpace);

  // ---- drawing the words and the bar from t -------------------------------------------------------------------
  function refresh() {
    const { scene, index, local } = timeline.locate(ep, c.t);
    const beat = timeline.beatAt(ep, c.t);
    if (beat) {
      const next = scene.beats.find((b) => b.at > beat.at);
      const until = next ? next.at : scene.dur;
      const a = span(local, beat.at, beat.at + 0.7) * (1 - span(local, until - 0.45, until));
      if (say.muText !== beat.say) { say.muText = beat.say; say.textContent = read(beat.say); who.textContent = beat.who ? `${beat.who}` : ''; who.hidden = !beat.who; caption.dataset.who = beat.who ?? ''; }
      caption.style.opacity = String(c.held ? 1 : a);
      caption.style.transform = `translateY(${((1 - (c.held ? 1 : a)) * 10).toFixed(1)}px)`;
    } else { caption.style.opacity = '0'; }
    if (scene.math) {
      const a = span(local, scene.math.at, scene.math.at + 0.9) * (1 - span(local, scene.dur - 0.7, scene.dur));
      if (math.textContent !== scene.math.text) math.textContent = scene.math.text;
      math.style.opacity = String(a);
    } else math.style.opacity = '0';
    const ca = span(local, 0.15, 1.0) * (1 - span(local, 2.9, 3.8));
    kicker.textContent = index === 0 ? `Episode ${episode.number ?? 1} · ${episode.play.title}` : `Chapter ${ROMAN[index]}`;
    const parts = castOf.get(scene.id);
    if (parts) {
      const txt = parts.map((p) => `${p.anchor} · ${p.stands}`).join('\n');
      if (anchor.textContent !== txt) anchor.textContent = txt;
      anchor.style.opacity = String(span(local, 1.0, 2.0) * (1 - span(local, scene.dur - 1.0, scene.dur)));
    } else { anchor.style.opacity = '0'; anchor.textContent = ''; }
    const dives = deepOf.get(scene.id) ?? []; const solids = real3d.get(scene.id) ?? []; const chips = dives.length + solids.length;
    if (deepShown !== scene.id) {
      measureNames();
      deepShown = scene.id; deep.replaceChildren();
      for (const d of dives) deep.append(chip('Go deeper', d.title, d.blurb ?? d.title, () => onDeeper(d)));
      for (const s of solids) deep.append(chip('In 3D', s.title, `${s.title}: the real structure, to turn and take apart`, () => onStructure(s), ' cine-deeper__btn--3d'));
    }
    deep.hidden = !chips; deep.style.opacity = String(chips ? span(local, 1.2, 2.2) : 0);
    title.textContent = scene.title;
    card.style.opacity = String(ca); card.hidden = ca < 0.01; cardShown = ca;
    heldNote.hidden = !c.held;
    scrub.value = String(c.t);
    fill.style.width = `${(c.t / ep.total) * 100}%`;
    scrub.setAttribute('aria-valuetext', `${clockText(c.t)} of ${clockText(ep.total)}, ${scene.title}`);
    time.textContent = `${clockText(c.t)} / ${clockText(ep.total)}`;
    chapterName.textContent = `${ROMAN[index]} · ${scene.title}`;
    playBtn.dataset.state = c.playing ? 'playing' : 'paused';
    playBtn.setAttribute('aria-label', c.playing ? 'Pause (Space)' : 'Play (Space)');
    playBtn.disabled = Boolean(c.held);
    unwindBtn.setAttribute('aria-pressed', String(c.speed < 0));
    speedBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(SPEEDS[i] === Math.abs(c.speed))));
    root.dataset.playing = String(c.playing);
    root.dataset.held = c.held ?? '';
  }

  function tick(dt) {
    if (!c.playing) return false;
    const before = c.t; c = clock.advance(c, dt, ep);
    if (c.held && c.held !== lastHeld) { lastHeld = c.held; refresh(); onHold(c.held); return true; }
    if (!ended && c.t >= ep.total * 0.97) { ended = true; onEnd(); }
    if (c.t !== before || !c.playing) { refresh(); return true; }
    return false;
  }

  refresh();
  return {
    cardShown: () => cardShown,
    tick, seek, toggle, play, pause, release, speed, refresh,
    state: () => c,
    show(on) { root.hidden = !on; if (on) measureNames(); },
    dispose() { namesWatch.disconnect(); document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', swallowSpace); root.replaceChildren(); },
  };
}
