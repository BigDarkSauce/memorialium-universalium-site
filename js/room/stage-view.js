// The room's hold on the stage: what is shown, the lifts the learner has been taught, the orientation
// cue with its keyboard turning, the labels written at a body's anchor, and the words that say what the
// stage shows to someone who cannot see it. The stage decides nothing here; a view adds nothing (law 14).
import { measureSafeRect, sheetBand, sheetReach } from '../shell/layout.js';
import { maybe } from './words.js';
import { nameOf } from './names.js';
import { rotateBy } from './rotate.js';
import { placeTag, placeBeside, placeName, leaderBox } from './tags.js';
import { createLookPanel } from './look-panel.js';

const MAX_LEADER_PX = 120;

const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {object} cx the room's shared context (js/room/room.js)
 * @returns {{ draw: Function, paintLifts: Function, describe: Function, facts: () => object }}
 */
export function createStageView(cx) {
  const { doc, view, els, stage, compiled, lesson, lang, t, signal } = cx;
  let lastSafe = null;
  let described = null;
  const names = (kind, id, fallback) => nameOf(lesson.strings, lang, kind, id, fallback);
  const entityName = (id) => names('ent', id, lesson.mech?.entities?.find((e) => e.id === id)?.name ?? id);

  /** A part's name in the page's language (the Look control lists the parts that have two looks). */
  const partName = (id) => (id === compiled.membrane
    ? names('ent', compiled.membrane, names('barrier', compiled.membrane, t('stage.membrane')))
    : entityName(list(compiled.seated).find((b) => b.id === id)?.entity ?? id));
  cx.ui.look ??= {};
  const looks = typeof stage.looks === 'function' ? createLookPanel(cx, partName) : null;

  function covers() {
    const figs = els.figs.hidden ? [] : [els.figs];
    const look = looks && !looks.root.hidden ? looks.covers() : [];
    if (!cx.isSheet()) return [els.tools, els.run, ...figs, ...look];
    const s = els.stage.getBoundingClientRect();
    return [sheetBand({ x: s.left, y: s.top, w: s.width, h: s.height }, sheetReach(s.height, view.innerHeight || s.height)), els.tools, els.run, els.orient, ...look];
  }

  /** On a small screen a node that looks at nothing in particular looks at what it brings in. */
  function focusFor(fv, node) {
    if (list(fv.focus).length || !cx.isSheet()) return list(fv.focus);
    const here = (b) => !b.outline && fv.ids.includes(b.id);
    const brings = list(cx.nodeDef(node)?.introduces);
    const brought = list(compiled.seated).filter((b) => here(b) && brings.includes(b.id)).map((b) => b.id);
    if (brought.length) return brought;
    // Else at what works now: the one or two machines whose processes fire at this node. More than that is the whole strip.
    const firing = new Set(list(cx.core().fires).map((id) => list(lesson.mech?.processes).find((p) => p.id === id)?.at));
    const working = list(compiled.seated).filter((b) => here(b) && firing.has(b.entity)).map((b) => b.id);
    return working.length >= 1 && working.length <= 2 ? working : [];
  }

  function paintOrient(fv) {
    const up = stage.orientation?.().up ?? null;
    els.orient.hidden = !up || fv.ids.length === 0;
    if (!up) return;
    const side = names('side', up, maybe(t, `side.${up}`, up));
    els.orient.textContent = t('orient.up', { side });
    els.orient.setAttribute('aria-label', t('orient.turn', { side }));
    els.orient.dataset.up = up;
  }

  /**
   * Labels the room writes on the stage: a thing the lesson names and does not model stands as an outline
   * and is called a placeholder; a body can carry a note of its own. Each is placed beside its body's
   * anchor, never on it, and again once the camera has come to rest.
   */
  function paintTags(fv, again = true) {
    const stageBox = els.stage.getBoundingClientRect();
    const local = (r) => ({ x: r.left - stageBox.left, y: r.top - stageBox.top, w: r.width, h: r.height });
    for (const old of els.stage.querySelectorAll('.stage__tag, .stage__leader')) old.remove();
    const outlines = list(compiled.seated).filter((b) => b.outline && fv.ids.includes(b.id));
    // A body's note (where its structure comes from, say) is written at the node that brings the body in and
    // wherever a node looks at that body; at every other node it is kept in the Model drawer, so the same
    // sentence does not stand on every picture.
    const here = cx.nodeDef(cx.node());
    const about = new Set([...list(here?.introduces), ...list(here?.focus)]);
    const notes = cx.bodyNotes(fv).filter((n) => about.has(n.id));
    // The lesson may word the placeholder itself (outline.<id>); else the room says what it is and that it is not modelled.
    // A part's short name (PSII, b6f, ...) in the page's language, from the room's words by part; the c-ring's count, where
    // the model has one, is said in words under the name (counted from the model, with "in this model": not a law).
    const looksNow = typeof stage.looks === 'function' ? stage.looks() : [];
    const partNames = list(compiled.seated).filter((b) => !b.outline && fv.ids.includes(b.id)).map((b) => {
      const part = list(lesson.bodies).find((x) => x.id === b.id)?.part;
      const name = part ? maybe(t, `part.${part}`, null) : null;
      const n = looksNow.find((i) => i.id === b.id)?.ringCount;
      return name ? { id: b.id, kind: 'name', text: n ? `${name}\n${t('part.ring', { n })}` : name } : null;
    }).filter(Boolean);
    const wanted = [
      ...partNames,
      ...outlines.map((b) => ({ id: b.id, kind: 'outline', text: cx.stringOf(`outline.${b.id}`, t('outline.tag', { name: entityName(b.entity) })) })),
      // A note names its body: it stands outside the picture, and a long leader across the picture is not drawn.
      ...notes.map((n) => ({ id: n.id, kind: 'note', text: `${entityName(list(compiled.seated).find((b) => b.id === n.id)?.entity ?? n.id)}: ${n.text}` })),
      // A pattern's own labels for what it draws (a named site, say): { id, text }, placed like a note.
      ...list(fv.tags).filter((x) => fv.ids.includes(x?.id) && typeof x.text === 'string' && x.text).map((x) => ({ id: x.id, kind: 'note', text: x.text, beside: x.beside === true, callout: x.callout === true })),
    ];
    // A label stands outside everything that is drawn (above it, else below it), never on its subject, on a
    // control or on another label, and a leader runs from it to its own body.
    let subject = null;
    try { subject = stage.bounds?.() ?? null; } catch { subject = null; }
    // Where the card is a sheet it lies over the foot of the stage: a label may not stand under it either.
    const over = [els.tools, els.run, els.orient, els.figs, els.note, ...(looks && !looks.root.hidden ? looks.covers() : []), ...(cx.isSheet() ? [els.card] : [])];
    const taken = over.filter((n) => n.getClientRects().length).map((n) => local(n.getBoundingClientRect()));
    const displaced = [];
    // A part's name keeps clear of the membrane band and of every other part's drawing, as well as of controls and labels.
    const boxOfBody = (id) => { try { const r = stage.bounds?.([id]); return r && Number.isFinite(r.x) ? r : null; } catch { return null; } };
    const apart = [compiled.membrane, ...list(compiled.seated).map((b) => b.id)].filter((id) => fv.ids.includes(id));
    for (const want of wanted) {
      let at = null;
      try { at = stage.anchor?.(want.id) ?? null; } catch { at = null; }
      const tag = doc.createElement('p');
      tag.className = `stage__tag stage__tag--placed stage__tag--${want.kind}`;
      tag.dataset.tag = want.id;
      tag.textContent = want.text;
      els.stage.append(tag);
      let size = { w: tag.offsetWidth, h: tag.offsetHeight };
      const inView = at && at.x >= 0 && at.y >= 0 && at.x <= stageBox.width && at.y <= stageBox.height;
      // A pattern may ask for a label right beside its point (a scale bar's length): it then needs no leader.
      const box = { w: stageBox.width, h: stageBox.height };
      const own = want.kind === 'name' ? boxOfBody(want.id) : null;
      const clear = [...taken, ...apart.filter((id) => id !== want.id).map(boxOfBody).filter(Boolean)];
      let place = want.kind === 'name' ? (own ? placeName(own, size, box, clear) : null) : !inView ? null : want.beside ? placeBeside(at, size, box, taken) : placeTag(at, size, subject, box, taken);
      // A name with a second line (the c-ring's count) gives the line up before it gives up its place: the name matters more.
      if (!place && own && want.text.includes('\n')) {
        tag.textContent = want.text.split('\n')[0];
        size = { w: tag.offsetWidth, h: tag.offsetHeight };
        place = placeName(own, size, box, clear);
      }
      if (!place) { tag.remove(); displaced.push(want); continue; }
      tag.style.left = `${Math.round(place.x)}px`;
      tag.style.top = `${Math.round(place.y)}px`;
      taken.push({ x: place.x, y: place.y, ...size });
      if (!place.leader) continue;
      const line = leaderBox(place.leader);
      // A leader is a short stroke to a body that is near. One that would run across the picture is left
      // out (the label names its body in words), unless the pattern calls the label a callout to a named site.
      if (line.length > MAX_LEADER_PX && !want.callout) continue;
      const leader = doc.createElement('span');
      leader.className = 'stage__leader';
      leader.setAttribute('aria-hidden', 'true');
      leader.style.left = `${Math.round(line.x)}px`;
      leader.style.top = `${Math.round(line.y)}px`;
      leader.style.width = `${Math.round(line.length)}px`;
      leader.style.transform = `rotate(${line.degrees.toFixed(2)}deg)`;
      els.stage.append(leader);
    }
    // A label with no place on the stage is not put on its subject. At the node that brings its body in it
    // is written under the card's text; at every node it is kept in the Model drawer ("What the picture stands in for").
    const brings = list(cx.nodeDef(cx.node())?.introduces);
    const said = displaced.filter((d) => d.kind !== 'name' && brings.includes(d.id)).map((d) => d.text);
    const more = els.card.querySelector('.card__more');
    more?.querySelector('[data-stagenotes]')?.remove();
    // Not while the learner owes a choice or an answer: what they must press keeps the card's room.
    if (more && said.length && more.dataset.page !== 'figure' && !cx.owes?.()) {
      const p = doc.createElement('p');
      p.className = 'panel__note';
      p.dataset.stagenotes = '';
      p.textContent = said.join(' ');
      more.append(p);
    }
    cx.markCard();     // the card's text may have grown or shrunk by a line
    if (again && wanted.length) stage.settled?.().then(() => { if (!cx.disposed()) paintTags(cx.frame(), false); });
  }

  /**
   * @param {object} fv the pattern's frame
   * @param {{ withRect?: boolean, node?: string|null, tags?: boolean }} [o] `tags: false` on a model tick: the
   *   labels were placed when the node was shown and the camera has not moved, so they are not made again
   */
  function draw(fv, { withRect = true, node = null, tags = true } = {}) {
    if (cx.disposed()) return;
    try {
      stage.show(fv.ids);
      if (looks) { looks.apply(fv); looks.paint(fv); }   // the learner's looks, before the frame is measured: the control stands in it
      const going = cx.going();
      for (const id of fv.ids) {
        const params = { ...fv.sets?.[id], ...fv.tokens?.[id] };
        if (!going && params.running === true) params.running = false;      // paused: the streams stand still too
        if (!going && params.turning === true) params.turning = false;
        if (Object.keys(params).length) stage.set(id, params);
      }
      stage.pose(fv.pose, fv.pose === 'object' ? 1 : 0);
      // Every declared lift is set on every change; one the state has not taught rests at 0.
      const declared = Array.isArray(fv.lifts) ? fv.lifts : list(stage.lifts?.()).map((l) => ({ id: l.id, u: l.id === fv.lift?.id ? fv.lift.u : 0 }));
      if (typeof stage.lift === 'function') for (const l of declared) stage.lift(l.id, cx.ui.lift[l.id] ?? l.u);
      looks?.paint(fv);    // again: a lift that cuts a part shows its real model, and the words say so
      const sheet = cx.isSheet();
      stage.focus?.(focusFor(fv, node), sheet ? { fit: 'bottom' } : {});
      if (withRect) {
        lastSafe = measureSafeRect(els.stage, covers(), sheet ? 12 : 24);
        stage.setSafeRect(lastSafe, { fit: sheet ? 'bottom' : 'centre' });
      }
      stage.render();
      if (tags) paintTags(fv);
      paintOrient(fv);
      els.note.hidden = !(stage.kind === 'stub' || cx.standIn || cx.ui.modelError);
      if (!els.note.hidden) els.note.textContent = cx.ui.modelError ? t('model.error') : stage.kind === 'stub' ? t('stage.fallback') : t('pattern.stub');
    } catch (e) {
      els.note.hidden = false;
      els.note.textContent = t('stage.error');
      doc.documentElement.dataset.stageError = String(e?.message ?? e).slice(0, 200);
    }
  }

  function paintLifts(sv, fv) {
    const declared = new Map(list(stage.lifts?.()).map((l) => [l.kind, l.id]));
    const known = list(sv.lift?.taught).filter((kind) => declared.has(kind));
    // Where the card is a sheet the stage is small: only the lift of the node in view keeps its slider
    // there (the others are at their own nodes), so the picture keeps its room.
    const taught = cx.isSheet() ? known.filter((kind) => declared.get(kind) === fv.lift?.id) : known;
    els.tools.hidden = taught.length === 0;
    const rows = taught.map((kind) => {
      const id = declared.get(kind);
      const row = doc.createElement('label');
      row.className = 'liftrow';
      const input = doc.createElement('input');
      input.type = 'range'; input.className = 'lift'; input.min = '0'; input.max = '100'; input.step = '1';
      input.dataset.lift = id;
      input.value = String(Math.round((cx.ui.lift[id] ?? (fv.lift?.id === id ? fv.lift.u : 0)) * 100));
      input.setAttribute('aria-label', maybe(t, `lift.${kind}`, t('lift.other')));
      input.addEventListener('input', () => { cx.ui.lift = { ...cx.ui.lift, [id]: Number(input.value) / 100 }; draw(cx.frame(), { withRect: false, node: cx.node() }); }, { signal });
      input.addEventListener('change', () => { if (fv.lift?.id === id) cx.onLift(Number(input.value) / 100); }, { signal });
      const name = doc.createElement('span');
      name.textContent = maybe(t, `lift.${kind}`, t('lift.other'));
      row.append(name, input);
      return row;
    });
    els.tools.replaceChildren(...rows);
  }

  /** What the stage shows, in words, once per node: the canvas points at this text (aria-describedby). */
  function describe(sv, fv) {
    const key = `${cx.active()}:${sv.card.node ?? ''}:${fv.ids.join(',')}`;
    if (key === described) return;
    described = key;
    const bodies = [
      ...(fv.ids.includes(compiled.membrane) ? [names('ent', compiled.membrane, names('barrier', compiled.membrane, t('stage.membrane')))] : []),
      ...list(compiled.seated).filter((b) => fv.ids.includes(b.id)).map((b) => (b.outline ? t('outline.tag', { name: entityName(b.entity) }) : entityName(b.entity))),
    ];
    const moving = list(compiled.flows).filter((f) => fv.tokens?.[f.id]?.running === true).length;
    els.desc.textContent = bodies.length
      ? `${t('stage.shows', { list: bodies.join(', ') })}${moving ? ` ${t('stage.moving')}` : ''}`
      : t('stage.empty');
  }

  function turn(e) {
    const next = rotateBy(stage.orientation?.() ?? {}, e.key);
    if (!next || typeof stage.rotate !== 'function') return;
    e.preventDefault();
    e.stopPropagation();
    try { stage.rotate(next.yaw, next.pitch); } catch { /* a stage that cannot turn keeps its view */ }
  }
  els.orient.addEventListener('keydown', turn, { signal });
  els.orient.addEventListener('click', () => { try { stage.rotate?.(0, 0); } catch { /* as above */ } }, { signal });

  /** For the page handle the shot tool reads: where the stage says each side's tokens are on screen. */
  function facts() {
    let sides = null;
    let turned = null;
    try {
      const sums = {};
      for (const tok of list(stage.tokens?.())) for (const p of list(tok.points)) { const s = (sums[p.side] ??= { n: 0, y: 0 }); s.n += 1; s.y += p.y; }
      sides = Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, { n: v.n, y: Math.round(v.y / v.n) }]));
      const o = stage.orientation?.();
      turned = o ? { yaw: o.yaw, pitch: o.pitch, limit: o.limit, up: o.up ?? null } : null;
    } catch { sides = null; }
    return { safe: lastSafe ? { ...lastSafe } : null, sides, turned, orient: els.orient.hidden ? null : els.orient.textContent, desc: els.desc.textContent };
  }

  return { draw, paintLifts, describe, facts };
}
