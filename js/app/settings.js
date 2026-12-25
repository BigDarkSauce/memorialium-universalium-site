/**
 * Settings: which engine authors the lessons, and how the page looks and moves.
 *
 *   engine   none (a draft by rule, no model) | local free bridge | your own key (Anthropic,
 *            OpenAI-compatible, Gemini) | copy the prompt and paste the JSON answer
 *   key      held in memory, or in sessionStorage if asked; never written to the database, never
 *            put in a URL, never shown again after it is entered
 *   look     theme, reduced motion, rendering quality
 *
 * Every change is saved as it is made.
 */
import { titleRoute, hubRoute } from './route.js';
import { h, button, fill, notice, messageOf } from './dom.js';
import { ENGINES, PROVIDERS, THEMES, MOTIONS, QUALITIES, ENGINE_WORDS, PROVIDER_WORDS, engineReady, spendWords, worstOf, cleanUrl } from './model/prefs.js';
import { seedExamples } from './seed.js';
import { uiStrings } from './model/strings.js';

/** The settings have no document: their headings follow the browser's language (en and ru; others read English). */
const t = uiStrings();

const THEME_WORDS = Object.freeze({ auto: 'As the system', day: 'Day', night: 'Night study' });
const MOTION_WORDS = Object.freeze({ auto: 'As the system', reduced: 'Reduced: steps jump to their end state', full: 'Full' });
const QUALITY_WORDS = Object.freeze({ auto: 'Automatic', low: 'Low: for a weak graphics chip', high: 'High' });

function radios(name, values, words, current, onPick, describe) {
  return h('div.mu-choices', { role: 'radiogroup' }, values.map((value) => {
    const input = h('input', { type: 'radio', name, value, checked: value === current });
    input.addEventListener('change', () => { if (input.checked) onPick(value); });
    return h('label.mu-choice', { dataset: { value } }, input, h('span.mu-choice__name', null, words[value]?.name ?? words[value] ?? value), describe ? h('span.mu-choice__gist', null, describe(value)) : null);
  }));
}

function textField(id, label, value, hint, onCommit, attrs = {}) {
  const input = h('input.mu-input', { id, value, autocomplete: 'off', spellcheck: 'false', ...attrs });
  input.addEventListener('change', () => onCommit(input.value, input));
  return h('div.mu-field', null, h('label', { for: id }, label), input, hint ? h('span.mu-field__hint', null, hint) : null);
}

function keyBlock(app, rerender) {
  const input = h('input.mu-input', { id: 'mu-key', type: 'password', autocomplete: 'off', spellcheck: 'false', placeholder: app.hasKey ? 'a key is held; type to replace it' : PROVIDER_WORDS[app.settings.provider].keyHint, dataset: { act: 'key' } });
  input.addEventListener('change', () => { if (input.value.trim()) { app.setKey(input.value); input.value = ''; rerender(); } });
  const keep = h('input', { type: 'checkbox', checked: app.settings.keyStore === 'session' });
  keep.addEventListener('change', () => app.saveSettings({ keyStore: keep.checked ? 'session' : 'memory' }).then(rerender));
  return h('div.mu-stack', { style: { '--mu-gap': 'var(--mu-space-2)' } },
    h('div.mu-field', null, h('label', { for: 'mu-key' }, 'API key'), input,
      h('span.mu-field__hint', { dataset: { role: 'key-status' } }, app.hasKey ? 'A key is held for this session. It is sent only to its provider, in a header.' : 'No key is held. It is never stored with your courses and never appears in an address.')),
    h('label.mu-check', null, keep, 'Keep it until this tab is closed (sessionStorage) instead of in memory only'),
    app.hasKey ? h('div', null, button('Forget the key', { kind: 'quiet', onClick: () => { app.setKey(''); rerender(); }, attrs: { dataset: { act: 'forget-key' } } })) : null);
}

function byokFields(app, presets, defaults, save, rerender) {
  const s = app.settings;
  const services = Object.entries(presets ?? {}).filter(([id]) => id !== 'bridge');
  const provider = h('select.mu-select', { id: 'mu-provider', dataset: { act: 'provider' } }, PROVIDERS.map((p) => h('option', { value: p, selected: p === s.provider }, PROVIDER_WORDS[p].name)));
  provider.addEventListener('change', () => save({ provider: provider.value }));
  const parts = [h('div.mu-field', null, h('label', { for: 'mu-provider' }, 'Provider'), provider)];
  if (s.provider === 'openai') {
    const service = h('select.mu-select', { id: 'mu-preset' }, h('option', { value: '', selected: !s.preset }, 'Another endpoint (give its address)'),
      services.map(([id, p]) => h('option', { value: id, selected: id === s.preset }, `${p.name}${p.free ? ' (free tier)' : ''}`)));
    service.addEventListener('change', () => save({ preset: service.value }));
    parts.push(h('div.mu-field', null, h('label', { for: 'mu-preset' }, 'Service'), service, s.preset && presets?.[s.preset]?.note ? h('span.mu-field__hint', null, presets[s.preset].note) : null));
    if (!s.preset) parts.push(textField('mu-base', 'Endpoint address', s.baseUrl, 'One of the listed services, or an address on this computer such as http://localhost:11434/v1. The page’s security policy refuses any other host.', (value, input) => { const url = cleanUrl(value); input.setAttribute('aria-invalid', String(Boolean(value.trim()) && !url)); save({ baseUrl: url }); }, { type: 'url', placeholder: 'https://…/v1' }));
  }
  const model = s.provider === 'openai' ? presets?.[s.preset]?.model ?? defaults?.openai : defaults?.[s.provider];
  parts.push(textField('mu-model', 'Model', s.model, model ? `Leave empty for ${model}.` : 'Leave empty for the provider’s default.', (value) => save({ model: value }), { placeholder: model ?? '' }));
  parts.push(keyBlock(app, rerender));
  return parts;
}

function engineSection(app, providers, rerender, budget) {
  const s = app.settings;
  const presets = providers?.PRESETS ?? null;
  const defaults = providers?.DEFAULT_MODELS ?? null;
  const save = (patch) => app.saveSettings(patch).then(rerender);
  const detail = [];
  if (s.engine === 'bridge') {
    detail.push(textField('mu-bridge', 'Address of the bridge', s.bridgeUrl, `Leave empty for ${presets?.bridge?.base ?? 'the default address on this computer'}.`, (value, input) => { const url = cleanUrl(value); input.setAttribute('aria-invalid', String(Boolean(value.trim()) && !url)); save({ bridgeUrl: url }); }, { type: 'url', placeholder: presets?.bridge?.base ?? 'http://127.0.0.1:…/v1' }),
      textField('mu-model', 'Model', s.model, presets?.bridge?.model ? `Leave empty for ${presets.bridge.model}.` : 'Leave empty for the bridge’s default.', (value) => save({ model: value }), { placeholder: presets?.bridge?.model ?? '' }),
      h('p.mu-caption', null, presets?.bridge?.note ?? 'The bridge is a separate helper you run yourself; this page only sends requests to it.'));
  }
  if (s.engine === 'byok') detail.push(...byokFields(app, presets, defaults, save, rerender));
  if (s.engine === 'paste') detail.push(h('p.mu-caption', null, 'When a unit is opened you are shown the prompt to copy and a box for the answer. The pasted JSON goes through the same checks as any lesson.'));
  const ready = engineReady(s, app.takeKey(), presets);
  // the selected model's own numbers (the author module's worstCase), not a general figure
  const spend = spendWords(s, budget, worstOf(s, providers));
  if (spend) detail.push(h('p.mu-caption', { dataset: { role: 'worst-case' } }, spend));
  return h('section.mu-stack.mu-settings__section', { dataset: { section: 'engine' } },
    h('h2', null, t('settings.engine')),
    h('p', null, 'A lesson is a small typed specification. Whoever writes it, the engine checks it against the document and its own computations before you see it, and nothing in it is ever executed.'),
    radios('mu-engine', ENGINES, ENGINE_WORDS, s.engine, (engine) => save({ engine }), (value) => ENGINE_WORDS[value].gist),
    detail.length ? h('div.mu-stack.mu-settings__detail', null, detail) : null,
    !providers && s.engine !== 'none' ? notice('note', 'The model providers are not part of this copy yet.', 'The choice is saved, and lessons are drafted by rule until js/core/author is present.') : null,
    ready.ready ? null : notice('fault', 'This engine is not ready.', ready.why));
}

function lookSection(app, rerender) {
  const s = app.settings;
  const save = (patch) => app.saveSettings(patch).then(rerender);
  return h('section.mu-stack.mu-settings__section', { dataset: { section: 'look' } },
    h('h2', null, t('settings.look')),
    h('div.mu-settings__grid', null,
      h('div.mu-stack', { style: { '--mu-gap': 'var(--mu-space-2)' } }, h('h4', null, t('settings.theme')), radios('mu-theme', THEMES, THEME_WORDS, s.theme, (theme) => save({ theme }))),
      h('div.mu-stack', { style: { '--mu-gap': 'var(--mu-space-2)' } }, h('h4', null, t('settings.motion')), radios('mu-motion', MOTIONS, MOTION_WORDS, s.motion, (motion) => save({ motion }))),
      h('div.mu-stack', { style: { '--mu-gap': 'var(--mu-space-2)' } }, h('h4', null, t('settings.quality')), radios('mu-quality', QUALITIES, QUALITY_WORDS, s.quality, (quality) => save({ quality })))),
    h('p.mu-caption', null, 'Motion is always under your hand: every step can be paused, scrubbed and replayed. Quality affects only the raised 3D view; plates are drawn the same at every setting.'));
}

function storageSection(app, flash, rerender) {
  const stats = h('span.mu-value', null, '…');
  app.db.cacheStats().then((c) => { stats.textContent = `${c.entries} entr${c.entries === 1 ? 'y' : 'ies'}, ${(c.bytes / 1024).toFixed(0)} kB`; }, () => { stats.textContent = 'unavailable'; });
  const say = (kind, head, body) => fill(flash, notice(kind, head, body));
  return h('section.mu-stack.mu-settings__section', { dataset: { section: 'storage' } },
    h('h2', null, t('settings.storage')),
    app.persistent ? h('p', null, 'Courses, lessons and your ledger are kept in this browser (IndexedDB). Nothing is uploaded; export a course file from the library to move it.')
      : notice('fault', 'Storage is unavailable in this window.', `${app.storeFault ?? ''} Everything in this session is held in memory and will be gone when the tab closes.`),
    h('p', null, 'Authored lessons in the cache: ', stats),
    h('div.mu-cluster', { style: { '--mu-gap': 'var(--mu-space-3)' } },
      button('Clear the author’s cache', { onClick: () => app.db.cacheClear().then(() => { say('note', 'The cache is empty.', 'Lessons already stored with their courses are untouched.'); rerender(); }, (err) => say('fault', 'The cache could not be cleared.', messageOf(err))), attrs: { dataset: { act: 'clear-cache' } } }),
      button('Shelve the example courses again', { onClick: async () => {
        try { await app.db.delete('meta', '@seeded'); const r = await seedExamples(app); say('note', r.missing ? 'The example courses are not part of this copy.' : `${r.added.length} example course${r.added.length === 1 ? '' : 's'} shelved.`, r.skipped.length ? `${r.skipped.length} already stood on the table.` : ''); } catch (err) { say('fault', 'The examples could not be shelved.', messageOf(err)); }
      }, attrs: { dataset: { act: 'reseed' } } })));
}

/**
 * Show the settings page.
 * @param {object} app the app context
 * @param {object} route
 * @param {HTMLElement} host
 * @returns {Promise<{ destroy: () => void }>}
 */
export async function show(app, route, host) {
  const { mod: providers } = await app.optional('providers');
  const budget = (await app.optional('author')).mod?.BUDGET ?? null;   // the author's own limits, for the worst-case line
  const body = h('div.mu-stack', { style: { '--mu-gap': 'var(--mu-space-7)' } });
  const flash = h('div', { 'aria-live': 'polite' });
  const rerender = () => {
    const focused = document.activeElement?.id;
    fill(body, engineSection(app, providers, rerender, budget), lookSection(app, rerender), storageSection(app, flash, rerender));
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
    app.state = { view: 'settings', loading: false, engine: app.settings.engine, provider: app.settings.provider, theme: app.settings.theme, motion: app.settings.motion, quality: app.settings.quality, hasKey: app.hasKey, keyStore: app.settings.keyStore };
  };
  host.append(h('div.mu-page.mu-page--narrow.mu-settings', null,
    h('header.mu-page__head', null,
      h('p.mu-caps', null, h('a', { href: app.href(titleRoute()) }, 'Memorialium Universalium'), ' · ', h('a', { href: app.href(hubRoute()) }, t('hub.kicker')), ` · ${t('settings.kicker')}`),
      h('h1', null, t('settings.title'))),
    flash, body));
  rerender();
  return { destroy() {} };
}
