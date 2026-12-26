/**
 * The cinematic lesson room (lesson.html?course=geb&unit=u8; docs/rebuild/lesson3/00-DESIGN.md). The lesson's steps play
 * on the cinema stage as sets (js/lesson3/sets.js); the card on the right says the step and holds its act; the strip at
 * the foot is the journey in readable cards; the map lays the whole reasoning out; free view turns around any set.
 * The walk (js/lesson3/lesson.js) is pure; this file only draws it.
 */
import * as THREE from '../../vendor/three/three.module.js';
import { createStage } from '../cinema/stage.js';
import { createFreeCam } from '../cinema/freecam.js';
import { fit } from '../cinema/camera.js';
import { glyphPoints } from '../cinema/glyphs.js';
import { smooth } from '../core/cinema/ease.js';
import { bookById, filmHref, DEFAULT_BOOK } from '../cinema/books/index.js';
import { createSets } from './sets.js';
import { qbarMode, overflowOf } from './qbar.js';
import { readLesson, start, next, back, go, answer, reveal, stateOf } from './lesson.js';

const N = 12000;
const page = document.documentElement;
const TYPE_WORD = { concept: 'concept', mechanism: 'mechanism', outcome: 'outcome', principle: 'principle', condition: 'condition', transfer: 'practice' };

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}
function mixed(f) {
  if (!f || f.mix >= 1) return f?.to ?? null;
  const s = smooth(f.mix); const pos = new Float32Array(f.to.pos.length); const col = new Float32Array(f.to.col.length);
  for (let i = 0; i < pos.length; i += 1) { pos[i] = f.from.pos[i] + (f.to.pos[i] - f.from.pos[i]) * s; col[i] = f.from.col[i] + (f.to.col[i] - f.from.col[i]) * s; }
  const near = s < 0.5 ? f.from : f.to;
  return { pos, col, mat: near.mat, glint: near.glint, shape: near.shape, body: near.body };
}

async function boot() {
  const params = new URLSearchParams(location.search);
  const course = params.get('course') ?? 'geb'; const unit = params.get('unit') ?? 'u8';
  if (!/^[a-z0-9-]+$/.test(course) || !/^u\d{1,2}$/.test(unit)) throw new Error('bad lesson address');
  await Promise.all([document.fonts.load('400 20px "EB Garamond"'), document.fonts.load('400 16px "Alegreya Sans"')]).catch(() => {});
  const res = await fetch(`./examples/corpus/${course}/compiled/lessons/${unit}.lesson.json`);
  if (!res.ok) throw new Error(`lesson ${unit} not found`);
  const lesson = await res.json();
  const read = readLesson(lesson, 'en');
  const plates = new Map((lesson.model?.plates ?? []).map((p) => [p.id, p]));
  const rawNode = new Map((lesson.reason?.nodes ?? []).map((n) => [n.id, n]));
  const claims = new Map((lesson.know?.nodes ?? []).map((c) => [c.id, c]));
  document.title = `${read.title} · Memorialium Universalium`;

  const stageHost = document.querySelector('[data-stage]'); const ui = document.querySelector('[data-ui]');
  const stage = createStage(stageHost, THREE, { n: N });
  const sets = createSets({ glyph: glyphPoints, n: N });
  let walk = start(); let enteredAt = performance.now() / 1000; let from = null; let fromKey = null; let current = null; let dirty = true;
  const seconds = () => performance.now() / 1000;
  const aspect = () => (stageHost.clientWidth || 1) / (stageHost.clientHeight || 1);
  const free = createFreeCam(document, { onChange: () => { dirty = true; syncFree(); } });

  // ---- chrome --------------------------------------------------------------------------------------------------
  const top = el('header', 'l3-top');
  const titleEl = el('h1', 'l3-title', { text: read.title });
  const qbar = el('nav', 'l3-qbar', { 'aria-label': 'Questions of this lesson' });
  const tools = el('div', 'l3-tools');
  const mapBtn = el('button', 'l3-btn', { type: 'button', 'aria-expanded': 'false', title: 'The whole reasoning (M)', text: 'Map' });
  const freeBtn = el('button', 'l3-btn', { type: 'button', 'aria-pressed': 'false', title: 'Turn around the set (F)', text: 'Free view' });
  // The film of this lesson's station (the palace's catalog ties each station to its lesson); the palace if none.
  // A course that is a book of the palace (js/cinema/books/index.js) links to that book's films; any other to the default palace.
  const bookMeta = bookById(course); const book = bookMeta ? await bookMeta.load() : null;
  const station = book?.STATIONS.find((st) => st.episode && new URL(st.lesson.href, location.href).searchParams.get('unit') === unit) ?? null;
  const filmLink = el('a', 'l3-btn l3-btn--link', { href: station ? filmHref(course, station.episode) : filmHref(bookMeta ? course : DEFAULT_BOOK), title: station ? `Watch ${station.title}` : 'The memory palace', text: station ? 'Watch the film' : 'Films' });
  // The way back: the Memorialium (library.html), where the book's memento stands.
  const home = el('a', 'l3-btn l3-btn--link', { href: './library.html', title: 'Back to the Memorialium', text: '‹ Library' });
  tools.append(mapBtn, freeBtn, filmLink, home); top.append(titleEl, qbar, tools);

  const card = el('section', 'l3-card', { 'aria-live': 'polite' });
  const strip = el('nav', 'l3-strip', { 'aria-label': 'The steps of this lesson' });
  const map = el('section', 'l3-map', { hidden: '', 'aria-label': 'Map of the reasoning' });
  const hint = el('p', 'l3-hint', { hidden: '', text: 'Drag to turn · Shift-drag to slide · wheel or pinch to move in and out · F to return' });
  ui.append(top, card, strip, map, hint);

  // ---- the question bar ----------------------------------------------------------------------------------------
  function paintQbar() {
    qbar.replaceChildren();
    const at = read.steps[walk.at].qIndex;
    read.questions.forEach((q, qi) => {
      const done = q.steps.every((s) => stateOf(walk, read, s.index) === 'done');
      const here = at === qi;
      // A tab may show only its number: the title is its tooltip and its accessible name.
      const b = el('button', `l3-q${done ? ' l3-q--done' : ''}`, { type: 'button', 'aria-current': String(here), title: q.label, 'aria-label': `Question ${qi + 1}: ${q.label}${done ? ' (answered)' : ''}` });
      b.append(el('span', 'l3-q__n', { text: String(qi + 1) }), el('span', 'l3-q__t', { text: q.label }));
      if (done) b.append(el('span', 'l3-q__ok', { 'aria-hidden': 'true', text: '✓' }));
      b.disabled = q.steps[0].index > walk.reached;
      b.addEventListener('click', () => move(go(walk, read, q.steps[0].index)));
      qbar.append(b);
    });
    fitQbar();
  }
  /** Fit the tabs to the bar (js/lesson3/qbar.js): every title if they fit, else the current one, else numbers that scroll. */
  function fitQbar() {
    const tabs = [...qbar.children]; if (!tabs.length) return;
    const widths = () => tabs.map((t) => t.getBoundingClientRect().width);
    qbar.dataset.mode = 'full'; const full = widths();
    qbar.dataset.mode = 'numbers'; const compact = widths();
    const gap = parseFloat(getComputedStyle(qbar).columnGap) || 0;
    qbar.dataset.mode = qbarMode({ full, compact, current: read.steps[walk.at].qIndex, available: qbar.clientWidth, gap });
    const cur = tabs[read.steps[walk.at].qIndex];
    if (cur && qbar.scrollWidth > qbar.clientWidth) qbar.scrollLeft = Math.max(0, cur.offsetLeft - qbar.offsetLeft - (qbar.clientWidth - cur.offsetWidth) / 2);
    markQbar();
  }
  const markQbar = () => { qbar.dataset.over = overflowOf(qbar); };
  qbar.addEventListener('scroll', markQbar, { passive: true });

  // ---- the card: the step, its source, its act -------------------------------------------------------------------
  function paintCard(feedback = null) {
    const s = read.steps[walk.at]; const q = read.questions[s.qIndex];
    card.replaceChildren();
    card.append(el('p', 'l3-card__kicker', { text: `${q.label} · step ${s.index - q.steps[0].index + 1} of ${q.steps.length}` }));
    card.append(el('p', `l3-card__type l3-type--${s.type}`, { text: TYPE_WORD[s.type] ?? s.type }));
    card.append(el('h2', 'l3-card__title', { text: s.title }));
    if (s.index === q.steps[0].index && q.hook) card.append(el('p', 'l3-card__hook', { text: q.hook }));
    card.append(el('p', 'l3-card__body', { text: s.body }));
    const plate = plates.get(s.plate);
    if (plate?.kind === 'dialogue') {
      const dl = el('div', 'l3-talk');
      for (const line of plate.lines ?? []) { const p = el('p', `l3-talk__line l3-talk--${line.who}`); p.append(el('b', null, { text: line.who === 'figure' ? 'Figure' : 'Ground' }), ` ${line.say?.en ?? ''}`); dl.append(p); }
      card.append(dl);
    }
    if (s.act) card.append(actView(s, feedback));
    const claim = claims.get(s.claim);
    if (claim?.quote) {
      const src = el('details', 'l3-src');
      src.append(el('summary', null, { text: 'Source' }), el('blockquote', null, { text: `“${claim.quote}”` }), el('p', 'l3-src__from', { text: `${lesson.attribution?.title ?? lesson.source?.title ?? 'Source'}${claim.anchor?.page ? `, page ${claim.anchor.page}` : ''}` }));
      card.append(src);
    }
    const nav = el('div', 'l3-card__nav');
    const b = el('button', 'l3-btn', { type: 'button', text: 'Back' }); b.disabled = walk.at === 0; b.addEventListener('click', () => move(back(walk)));
    const blocked = s.act && !walk.solved[s.id]; const last = walk.at === read.steps.length - 1;
    const f = el('button', 'l3-btn l3-btn--go', { type: 'button', text: last ? 'Lesson complete' : blocked ? 'Answer to go on' : 'Next' });
    f.disabled = blocked || last; f.addEventListener('click', () => move(next(walk, read)));
    nav.append(b, el('span', 'l3-card__count', { text: `${walk.at + 1} / ${read.steps.length}` }), f);
    card.append(nav);
  }

  function actView(s, feedback) {
    const box = el('div', 'l3-act'); const solved = walk.solved[s.id];
    box.append(el('p', 'l3-act__ask', { text: s.ask || (s.act.type === 'order' ? 'Put these in order.' : 'Your answer') }));
    const submit = (value) => { const r = answer(walk, read, lesson, value); walk = r.walk; if (r.right) regather(); paint({ right: r.right, key: r.key }); };
    if (s.act.type === 'pick') {
      const row = el('div', 'l3-act__choices');
      for (const o of s.act.options) { const b = el('button', 'l3-choice', { type: 'button', text: o.label }); b.disabled = Boolean(solved); b.addEventListener('click', () => submit(o.id)); row.append(b); }
      box.append(row);
    } else if (s.act.type === 'value') {
      const form = el('form', 'l3-act__value'); const input = el('input', 'l3-input', { type: 'text', inputmode: 'decimal', 'aria-label': s.ask || 'Your answer', autocomplete: 'off' });
      const ok = el('button', 'l3-btn l3-btn--go', { type: 'submit', text: 'Check' }); input.disabled = ok.disabled = Boolean(solved);
      form.append(input, ok); form.addEventListener('submit', (e) => { e.preventDefault(); if (input.value.trim()) submit(input.value.trim()); });
      box.append(form);
    } else if (s.act.type === 'order') {
      const order = [...(orderState.get(s.id) ?? s.act.items.map((i) => i.id))];
      const ol = el('ol', 'l3-order');
      order.forEach((id, k) => {
        const item = s.act.items.find((i) => i.id === id); const li = el('li', 'l3-order__item');
        const up = el('button', 'l3-mini', { type: 'button', 'aria-label': `Move "${item.label}" up`, text: '↑' }); up.disabled = k === 0 || Boolean(solved);
        const dn = el('button', 'l3-mini', { type: 'button', 'aria-label': `Move "${item.label}" down`, text: '↓' }); dn.disabled = k === order.length - 1 || Boolean(solved);
        const swap = (j) => { const o = [...order]; [o[k], o[j]] = [o[j], o[k]]; orderState.set(s.id, o); regather(); paintCard(); };
        up.addEventListener('click', () => swap(k - 1)); dn.addEventListener('click', () => swap(k + 1));
        li.append(el('span', 'l3-order__t', { text: item.label }), up, dn); ol.append(li);
      });
      const ok = el('button', 'l3-btn l3-btn--go', { type: 'button', text: 'Check the order' }); ok.disabled = Boolean(solved);
      ok.addEventListener('click', () => submit(order)); box.append(ol, ok);
    }
    if (feedback) {
      const fb = el('p', `l3-feedback l3-feedback--${feedback.right ? 'right' : 'wrong'}`);
      fb.textContent = feedback.right ? 'Right. The set now shows it.' : feedback.key !== undefined ? `Not quite. The computed answer is ${Array.isArray(feedback.key) ? feedback.key.map((id) => s.act.items?.find((i) => i.id === id)?.label ?? id).join(' → ') : s.act.options?.find((o) => o.id === feedback.key)?.label ?? feedback.key}.` : 'Not quite. Look at the set again and try once more.';
      box.append(fb);
      if (!feedback.right && feedback.key !== undefined) { const g = el('button', 'l3-btn', { type: 'button', text: 'Show it and go on' }); g.addEventListener('click', () => { walk = reveal(walk, read); regather(); paint(); }); box.append(g); }
    } else if (solved) box.append(el('p', 'l3-feedback l3-feedback--right', { text: 'Answered.' }));
    return box;
  }
  const orderState = new Map();

  // ---- the strip: the journey, one readable card per step, grouped by question -----------------------------------
  function paintStrip() {
    strip.replaceChildren();
    read.questions.forEach((q, qi) => {
      const group = el('div', 'l3-strip__group');
      group.append(el('p', 'l3-strip__q', { text: `${qi + 1} · ${q.label}` }));
      const ol = el('ol', 'l3-strip__steps');
      for (const s of q.steps) {
        const st = stateOf(walk, read, s.index);
        const b = el('button', `l3-step l3-step--${st}`, { type: 'button', 'aria-current': String(st === 'here'), title: s.gist });
        b.append(el('span', 'l3-step__n', { text: String(s.index + 1) }), el('span', 'l3-step__t', { text: s.title }), el('span', 'l3-step__g', { text: st === 'ahead' ? '' : s.gist }),
          el('span', 'l3-step__s', { text: st === 'done' ? '✓' : st === 'open' ? 'answer' : st === 'here' ? 'here' : '' }), el('span', `l3-step__type l3-type--${s.type}`, { text: s.act ? `${TYPE_WORD[s.type] ?? s.type ?? 'step'} · try it` : TYPE_WORD[s.type] ?? s.type ?? 'step' }));
        b.disabled = st === 'ahead';
        b.addEventListener('click', () => move(go(walk, read, s.index)));
        const li = el('li'); li.append(b); ol.append(li);
      }
      group.append(ol); strip.append(group);
    });
    strip.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  // ---- pictures for the map: each reached step drawn once by the same engine, framed on what that step adds -------
  let thumbStage = null; const thumbs = new Map();
  function thumbOf(s) {
    const plate = plates.get(s.plate); if (!plate) return null;
    const hide = hideOf(s); const key = `${s.id}|${sets.keyOf(plate, s.at, hide, s.marks)}`;
    if (thumbs.has(key)) return thumbs.get(key);
    if (!thumbStage) {
      const host = el('div', 'l3-thumbhost'); host.style.width = '360px'; host.style.height = '210px'; document.body.append(host);
      thumbStage = createStage(host, THREE, { n: N }); thumbStage.resize();
    }
    const ask = rawNode.get(s.id)?.act?.ask ?? null;
    const cam = sets.focusOf(plate, s.at, hide, ask, s.marks);
    const f = sets.frame(plate, s.at, 30, { hide, lang: 'en', camera: cam, marks: s.marks });
    thumbStage.draw({ ...f, camera: fit(cam, 360 / 210) });
    const url = thumbStage.canvas.toDataURL('image/png');
    const out = { url, cue: sets.cueOf(plate, s.at, hide, ask, s.marks) }; thumbs.set(key, out); return out;
  }

  // ---- the map: every step as a card, what each needs drawn as a thread ------------------------------------------
  function paintMap() {
    map.replaceChildren();
    const head = el('div', 'l3-map__head'); const close = el('button', 'l3-btn', { type: 'button', text: 'Close map' });
    close.addEventListener('click', () => toggleMap(false));
    head.append(el('h2', 'l3-map__h', { text: `${read.title}: the reasoning` }), el('p', 'l3-map__note', { text: 'Each card is a step. A line runs from what a step needs to the step that needs it. Steps you have not reached are dim.' }), close);
    const board = el('div', 'l3-map__board'); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'l3-map__lines'); svg.setAttribute('aria-hidden', 'true');
    board.append(svg);
    const cards = new Map();
    read.questions.forEach((q, qi) => {
      const lane = el('div', 'l3-map__lane'); lane.append(el('p', 'l3-map__q', { text: `${qi + 1} · ${q.label}` }), el('p', 'l3-map__hook', { text: q.hook }));
      const row = el('div', 'l3-map__row');
      for (const s of q.steps) {
        const st = stateOf(walk, read, s.index);
        const c = el('button', `l3-node l3-step--${st}`, { type: 'button', 'aria-current': String(st === 'here') });
        // The picture is the step's own set, framed on what the step adds, with a computed cue; ahead, a closed shutter.
        const pic = el('span', 'l3-node__pic');
        if (st !== 'ahead') { const th = thumbOf(s); if (th) { const img = el('img', 'l3-node__img', { src: th.url, alt: `${s.title}: ${th.cue}` }); pic.append(img); if (th.cue) pic.append(el('span', 'l3-node__cue', { text: th.cue })); } }
        else pic.append(el('span', 'l3-node__shut', { text: 'not reached yet' }));
        c.append(pic, el('span', `l3-step__type l3-type--${s.type}`, { text: TYPE_WORD[s.type] }), el('span', 'l3-node__t', { text: `${s.index + 1}. ${s.title}` }), el('span', 'l3-node__g', { text: st === 'ahead' ? '' : s.gist }));
        if (s.act && walk.solved[s.id]) c.append(el('span', 'l3-node__done', { text: 'answered ✓' }));
        c.disabled = st === 'ahead';
        c.addEventListener('click', () => { toggleMap(false); move(go(walk, read, s.index)); });
        row.append(c); cards.set(s.id, c);
      }
      lane.append(row); board.append(lane);
    });
    map.append(head, board);
    requestAnimationFrame(() => {
      const box = board.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`); svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
      for (const s of read.steps) for (const need of s.needs) {
        const a = cards.get(need)?.getBoundingClientRect(); const b = cards.get(s.id)?.getBoundingClientRect(); if (!a || !b) continue;
        const x1 = a.right - box.left; const y1 = a.top + a.height / 2 - box.top; const x2 = b.left - box.left; const y2 = b.top + b.height / 2 - box.top;
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const dx = Math.max(30, Math.abs(x2 - x1) / 2);
        p.setAttribute('d', x2 > x1 ? `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}` : `M${a.left + a.width / 2 - box.left},${a.bottom - box.top} C${a.left + a.width / 2 - box.left},${a.bottom - box.top + 60} ${b.left + b.width / 2 - box.left},${b.top - box.top - 60} ${b.left + b.width / 2 - box.left},${b.top - box.top}`);
        p.setAttribute('class', `l3-map__line${stateOf(walk, read, s.index) === 'ahead' ? ' is-ahead' : ''}`);
        svg.append(p);
      }
    });
  }
  const toggleMap = (on = map.hidden) => { map.hidden = !on; mapBtn.setAttribute('aria-expanded', String(on)); if (on) paintMap(); };
  mapBtn.addEventListener('click', () => toggleMap());

  function syncFree() { freeBtn.setAttribute('aria-pressed', String(free.on)); freeBtn.textContent = free.on ? 'Set view' : 'Free view'; hint.hidden = !free.on; ui.classList.toggle('is-free', free.on); }
  freeBtn.addEventListener('click', () => current && free.toggle(fit(current.camera, aspect()), seconds()));

  // ---- moving between steps ------------------------------------------------------------------------------------
  function move(w) {
    if (w === walk) return;
    const prevAt = walk.at; walk = w;
    if (walk.at !== prevAt) { from = mixed(current); fromKey = `l3from${Math.random().toString(36).slice(2)}`; enteredAt = seconds(); }
    paint();
  }
  /** The set changes within a step (a reorder, an answer): the grains flow from what is on screen to the new set. */
  function regather() { from = mixed(current); fromKey = `l3re${Math.random().toString(36).slice(2)}`; enteredAt = seconds(); dirty = true; }
  function paint(feedback = null) { paintQbar(); paintCard(feedback); paintStrip(); if (!map.hidden) paintMap(); dirty = true; page.dataset.step = String(walk.at); }

  /** What a step's set must not show yet: the answer of its act while that act is open. */
  function hideOf(s) {
    const ask = rawNode.get(s.id)?.act?.ask ?? null;
    if (!(s.act && !walk.solved[s.id] && ask)) return null;
    return s.act.type === 'order' ? { ...ask, order: orderState.get(s.id) ?? s.act.items.map((i) => i.id), labels: Object.fromEntries(s.act.items.map((i) => [i.id, i.label])) } : ask;
  }
  function frameNow(now) {
    const s = read.steps[walk.at]; const plate = plates.get(s.plate) ?? { id: 'none', kind: 'none' };
    // On a phone the stage is too small for a whole plate: it frames what the step adds, as the map's pictures do.
    const narrow = stageHost.clientWidth < 600; const hide = hideOf(s);
    const camera = narrow ? sets.focusOf(plate, s.at, hide, rawNode.get(s.id)?.act?.ask ?? null, s.marks) : null;
    return sets.frame(plate, s.at, now - enteredAt, { from, fromKey, hide, lang: 'en', marks: s.marks, camera });
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    if (e.key === 'Escape') { if (!map.hidden) toggleMap(false); return; }
    if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleMap(); }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); freeBtn.click(); }
    if (free.on) return;
    if (e.key === 'ArrowRight' || (e.key === ' ' && !(e.target instanceof HTMLButtonElement))) { e.preventDefault(); move(next(walk, read)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(back(walk)); }
  });
  addEventListener('resize', () => { stage.resize(); fitQbar(); dirty = true; });

  let lastDraw = 0;
  function loop(ms) {
    const now = ms / 1000; const local = now - enteredAt;
    if (dirty || local < 9 || free.on || free.gliding || now - lastDraw > 1 / 15) {
      current = frameNow(now);
      stage.draw({ ...current, camera: free.camera(fit(current.camera, aspect()), now) });
      lastDraw = now; dirty = false;
    }
    requestAnimationFrame(loop);
  }
  globalThis.__l3 = { walk: () => walk, read: () => read, go: (i) => move(go(walk, read, i)), next: () => move(next(walk, read)), answer: (v) => { const r = answer(walk, read, lesson, v); walk = r.walk; paint({ right: r.right, key: r.key }); return r.right; }, reveal: () => { walk = reveal(walk, read); paint(); }, map: (on) => toggleMap(on),
    to: (i) => { let guard = 0; while (walk.at < i && guard++ < 100) { if (read.steps[walk.at].act && !walk.solved[read.steps[walk.at].id]) walk = reveal(walk, read); move(next(walk, read)); } if (walk.at > i) move(go(walk, read, i)); },
    // The share of the stage that is lit, read right after a draw (the canvas keeps no frame between draws).
    lit: () => { if (current) stage.draw({ ...current, camera: free.camera(fit(current.camera, aspect()), seconds()) }); const gl = stage.canvas.getContext('webgl2') ?? stage.canvas.getContext('webgl'); const w = gl.drawingBufferWidth; const h = gl.drawingBufferHeight; const px = new Uint8Array(4); let lit = 0; let all = 0; for (let y = 4; y < h; y += Math.max(1, Math.floor(h / 40))) for (let x = 4; x < w; x += Math.max(1, Math.floor(w / 60))) { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); all += 1; if (px[0] + px[1] + px[2] > 60) lit += 1; } return lit / all; },
    settle: () => { enteredAt = seconds() - 30; dirty = true; } };
  paint(); stage.resize(); requestAnimationFrame(loop);
  page.dataset.ready = 'true';
}

boot().catch((e) => { page.dataset.startError = String(e?.message ?? e); page.dataset.ready = 'error'; });
