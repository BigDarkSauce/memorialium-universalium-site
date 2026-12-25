/**
 * Lazy authoring: a unit gets its lesson the first time it is opened. With no engine chosen the
 * author module drafts it by rule; with an engine it asks the model once (and repairs once). The
 * result is validated here, again, before it is stored: a lesson that does not pass is never
 * shown, whoever wrote it. What the lesson cost in tokens is kept and shown.
 */
import { validateLesson, fixLesson } from '../core/ir/validate.js';
import { courseRoute, settingsRoute } from './route.js';
import { h, button, linkButton, fill, notice, messageOf } from './dom.js';
import { authorSettings, engineReady, costWords, spendWords, worstOf, ENGINE_WORDS } from './model/prefs.js';
import { NOT_TAUGHT, stringsFor } from './model/strings.js';

const isLesson = (v) => v !== null && typeof v === 'object' && Array.isArray(v.steps);

/**
 * Ask the learner to carry the prompt to a model and bring its answer back. Resolves null on
 * cancel. The author asks a second time when the first answer fails the checks: that request
 * carries only the faults, and the dialog says so.
 */
function pasteDialog({ prompt }, round = 1) {
  const words = round === 1
    ? { head: 'Carry this prompt to any model', body: 'Nothing is sent from this page. Copy the prompt, give it to a chat model of your choice, and paste its whole JSON answer below. The answer is checked like any other lesson.' }
    : { head: 'The answer needs one repair', body: 'The pasted lesson did not pass the checks. This second prompt lists only what is wrong. Give it to the same chat, in the same conversation, and paste the corrected JSON. If this one fails too, a draft by rule is made instead.' };
  return new Promise((resolve) => {
    const out = h('textarea.mu-textarea.mu-paste__prompt', { readonly: true, 'aria-label': 'The prompt to copy', rows: 8 }, prompt);
    const input = h('textarea.mu-textarea', { 'aria-label': 'Paste the model’s JSON answer here', rows: 8, placeholder: '{ "format": "mu-lesson/1", … }', dataset: { act: 'paste-answer' } });
    const copied = h('span.mu-caption', { 'aria-live': 'polite' });
    const use = button('Use this answer', { kind: 'ink', attrs: { disabled: true, dataset: { act: 'paste-use' } } });
    const dialog = h('dialog.mu-dialog.mu-paste', { 'aria-label': 'Copy the prompt, paste the answer', dataset: { round } }, h('div.mu-stack', null,
      h('p.mu-caps', null, round === 1 ? 'Copy and paste' : 'Copy and paste, second round'), h('h2', null, words.head),
      h('p', null, words.body),
      out,
      h('div.mu-cluster', null, button('Copy the prompt', { onClick: async () => { try { await navigator.clipboard.writeText(prompt); copied.textContent = 'Copied.'; } catch { out.select(); copied.textContent = 'Select all and copy by hand: the clipboard is not available.'; } }, attrs: { dataset: { act: 'paste-copy' } } }), copied),
      input,
      h('div.mu-cluster', null, use, button('Cancel', { kind: 'quiet', onClick: () => dialog.close('cancel') }))));
    input.addEventListener('input', () => { use.disabled = input.value.trim().length < 2; });
    use.addEventListener('click', () => dialog.close('use'));
    dialog.addEventListener('close', () => { const value = dialog.returnValue === 'use' ? input.value : null; dialog.remove(); resolve(value); });
    document.body.append(dialog);
    dialog.showModal();
  });
}

function faultList(faults) {
  return h('ul.mu-faults', null, faults.slice(0, 8).map((f) => h('li', null, h('span.mu-value', null, f.path || 'lesson'), ' ', f.message)),
    faults.length > 8 ? h('li.mu-caption', null, `and ${faults.length - 8} more`) : null);
}

async function allLessons(app, held) {
  const out = {};
  for (const id of held.lessons) if (id !== 'capstone') { const lesson = await app.getLesson(held.course.id, id); if (lesson) out[id] = lesson; }
  return out;
}

async function callAuthor(mod, app, held, unitId, settings, fresh) {
  const { source, outline } = held;
  if (unitId === 'capstone') {
    if (typeof mod.authorCapstone !== 'function') throw new Error('The author module has no authorCapstone, so the capstone cannot be made yet.');
    return mod.authorCapstone({ source, outline, lessons: await allLessons(app, held), settings, db: app.db, fresh, course: held.course }, settings);
  }
  if (settings === null && typeof mod.authorLesson !== 'function' && typeof mod.draftLesson === 'function') return mod.draftLesson({ source, outline, unitId, course: held.course });
  if (typeof mod.authorLesson !== 'function') throw new Error('The author module exports no authorLesson.');
  return mod.authorLesson({ source, outline, unitId, settings, db: app.db, fresh, course: held.course }, settings);
}

function routeWords(result) {
  const origin = result?.origin ?? result?.route ?? '';
  const model = (result?.calls ?? []).map((c) => c.model).filter(Boolean).pop();
  if (origin === 'draft') return 'draft';
  if (origin === 'cache') return 'cache';
  return model ? `${model}${origin === 'repaired' ? ', after one repair' : origin === 'escalated' ? ', after escalation' : ''}` : typeof origin === 'string' ? origin : '';
}

/**
 * Make sure a unit has a stored, valid lesson; author it if it has none.
 * @param {object} app the app context
 * @param {{ course: object, source: object, outline: object, lessons: Set<string>, ext: object }} held
 * @param {string} unitId a unit id, or "capstone"
 * @param {HTMLElement} host where progress and problems are shown
 * @param {{ fresh?: boolean, forceDraft?: boolean, title?: string, retry?: (o: { forceDraft: boolean }) => void }} [o]
 *   retry: called when the learner asks for a draft by rule after an engine failed
 * @returns {Promise<{ lesson: object, cost: string, note: { head: string, body: string }|null }|null>}
 *   null when no lesson could be made; the reason is then on the page
 */
export async function authorUnit(app, held, unitId, host, o = {}) {
  const engine = o.forceDraft ? 'none' : app.settings.engine;
  const status = h('p.mu-say', { role: 'status', 'aria-live': 'polite' });
  const body = h('div.mu-stack');
  const back = linkButton('Back to the map', app.href(courseRoute(held.course.id)));
  fill(host, h('div.mu-page.mu-page--narrow.mu-authoring', { dataset: { role: 'authoring' } },
    h('header.mu-page__head', null, h('p.mu-caps', null, held.course.title), h('h1', null, unitId === 'capstone' ? 'Composing the capstone' : `Preparing “${o.title ?? unitId}”`),
      h('p.mu-lede', null, `${ENGINE_WORDS[engine].name}. ${ENGINE_WORDS[engine].gist}`)),
    status, body));
  const stop = (kind, head, detail, extra = []) => { fill(status); fill(body, notice(kind, head, detail), h('div.mu-cluster', { style: { '--mu-gap': 'var(--mu-space-3)' } }, extra, back)); return null; };
  const draftInstead = button('Draft it without a model instead', { onClick: () => o.retry?.({ forceDraft: true }), attrs: { dataset: { act: 'draft-instead' } } });

  const { mod, error, what } = await app.optional('author');
  if (!mod) return stop('fault', 'The lesson author is not part of this copy yet.', `${what} could not be loaded (${error}). Units that already have a lesson can still be opened from the map.`);
  // before anything is spent: what this unit can cost at worst with the chosen engine
  const spend = spendWords({ ...app.settings, engine }, mod.BUDGET, worstOf({ ...app.settings, engine }, mod));
  if (spend) status.before(h('p.mu-caption', { dataset: { role: 'worst-case' } }, spend));
  const ready = engineReady({ ...app.settings, engine }, app.takeKey(), mod.PRESETS ?? null);
  if (!ready.ready) return stop('fault', 'The chosen engine is not ready.', ready.why, [linkButton('Open Settings', app.href(settingsRoute()), { kind: 'ink' }), draftInstead]);

  const abort = new AbortController();
  // leaving the room (Back, the map link, any other address) stops the work: main.js calls app.pending.cancel()
  // before it turns to the new address, so no further call is paid for a room the reader has left
  let left = false;
  const pending = { course: held.course.id, unit: unitId, cancel: () => { left = true; abort.abort(); document.querySelector('dialog.mu-paste')?.close('cancel'); } };
  app.pending = pending;
  const settle = () => { if (app.pending === pending) app.pending = null; };
  const stopped = new Promise((_, reject) => { abort.signal.addEventListener('abort', () => reject(Object.assign(new Error('The request was stopped'), { code: 'cancelled' })), { once: true }); });
  stopped.catch(() => undefined);   // a stop after the work is done is not an error
  fill(body, h('div.mu-cluster', { style: { '--mu-gap': 'var(--mu-space-3)' } }, button('Stop', { kind: 'quiet', onClick: () => abort.abort(), attrs: { dataset: { act: 'author-stop' } } }), back));
  status.textContent = engine === 'none' ? 'Drafting the lesson from the text of this unit…' : engine === 'paste' ? 'Waiting for the pasted answer…' : 'Asking the model for one small lesson specification…';
  let rounds = 0;
  const settings = authorSettings({ ...app.settings, engine }, app.takeKey(), { paste: (request) => pasteDialog(request, (rounds += 1)), signal: abort.signal, referer: globalThis.location?.origin });
  let result;
  try {
    // the race lets a stop take effect at once, whatever the author module is waiting for
    const work = callAuthor(mod, app, held, unitId, settings, o.fresh === true);
    work.catch(() => undefined);
    result = await Promise.race([work, stopped]);
    settle();
  } catch (err) {
    settle();
    const code = err && typeof err === 'object' ? err.code : null;
    if (left) return null;
    if (code === 'cancelled') return stop('note', 'Authoring was stopped.', 'Nothing was stored.', [draftInstead]);
    if (code === 'paste-needed') return stop('fault', 'No answer was pasted.', messageOf(err), [draftInstead]);
    // front and back matter (a title page, a reference list): nothing went wrong, there is simply nothing in it to teach
    if (code === 'not-a-lesson') { await app.markUnteachable?.(held.course.id, unitId, messageOf(err)).catch(() => undefined); return stop('note', NOT_TAUGHT.head, NOT_TAUGHT.body); }
    return stop('fault', 'This unit could not be turned into a lesson.', messageOf(err), engine === 'none' ? [] : [draftInstead]);
  }

  const raw = isLesson(result) ? result : result?.lesson;
  if (!isLesson(raw)) return stop('fault', 'The author returned nothing that is a lesson.', 'No lesson was stored.', engine === 'none' ? [] : [draftInstead]);
  status.textContent = 'Checking the lesson against the document and the engine…';
  const ctx = { source: held.source, outline: held.outline, ext: Object.keys(held.ext ?? {}), capstone: unitId === 'capstone' };
  let verdict = validateLesson(raw, ctx);
  let lesson = raw;
  if (!verdict.ok && unitId !== 'capstone') { const fixed = fixLesson(raw, ctx); if (fixed.ok) { lesson = fixed.lesson; verdict = { ok: true, faults: [] }; } }
  if (!verdict.ok) {
    return stop('fault', 'The lesson did not pass the checks, so it is not shown.', `${verdict.faults.length} fault${verdict.faults.length === 1 ? '' : 's'} were found. Nothing was stored.`,
      [faultList(verdict.faults), engine === 'none' ? null : draftInstead].filter(Boolean));
  }
  // the line is shown in the room's rail, so it is written in the room's language (the document's)
  const cost = costWords(result?.usage, routeWords(result), result?.calls ?? null, stringsFor(held.source?.lang));
  // a lesson needs no storage to be read: when it cannot be kept (the browser is out of room), it is shown and the page says so
  let unkept = null;
  try { await app.putLesson(held.course.id, unitId, lesson); } catch (err) { unkept = messageOf(err); }
  if (!unkept) await app.saveCost(held.course.id, unitId, cost).catch(() => undefined);
  const unmet = result?.unmet && engine !== 'none'
    ? { head: 'The model’s answer did not pass the checks, so this is the draft made by rule.', body: (result.unmet.faults ?? []).slice(0, 2).map((f) => f.message).join(' ') }
    : null;
  const note = unkept
    ? { head: 'This lesson could not be kept, so it will be made again the next time the unit is opened.', body: [unkept, unmet?.head].filter(Boolean).join(' ') }
    : unmet;
  return { lesson, cost, note, kept: !unkept };
}

/** A page for a stored lesson that fails validation: it is named, never shown. */
export function refusedLesson(app, held, unitId, faults, host, onRedraft) {
  fill(host, h('div.mu-page.mu-page--narrow', { dataset: { role: 'refused' } },
    h('header.mu-page__head', null, h('p.mu-caps', null, held.course.title), h('h1', null, 'This lesson is not shown')),
    notice('fault', 'The stored lesson does not pass the checks.', `${faults.length} fault${faults.length === 1 ? '' : 's'}. A lesson is shown only when its quotes are found in the document and its model agrees with the engine.`),
    faultList(faults),
    h('div.mu-cluster', { style: { '--mu-gap': 'var(--mu-space-3)', 'margin-top': 'var(--mu-space-5)' } },
      button('Draft it again', { kind: 'ink', onClick: onRedraft, attrs: { dataset: { act: 'redraft' } } }), linkButton('Back to the map', app.href(courseRoute(held.course.id))))));
}
