/**
 * The lower fixtures of the rail, which stay while the steps change:
 *   variables  the instrument's values, movable by hand (the same values every view reads)
 *   branches   name the current values, come back to them, or return to the canonical chain
 *   selection  the node, edge, part or variable picked on the plate: its note, the claims linked
 *              to it and their sources, and a form to link it to a claim or to add a note
 */
import { h, button, fill } from './dom.js';
import { variablesOf, variableNamer } from './model/gate.js';
import { stringsFor } from './model/strings.js';

const list = (v) => (Array.isArray(v) ? v : []);
/** A unit longer than this is a description, shown on its own line instead of beside the value. */
const UNIT_INLINE_MAX = 8;

/**
 * Find what an id names in an instrument.
 * @param {object} instrument
 * @param {string} id
 * @param {Map<string, string>} [unitTitles] unit id -> title, to name where a capstone element comes from
 * @returns {{ id: string, type: string, label: string, note: string, facts: string[], claims: string[] }|null}
 */
export function findObject(instrument, id, unitTitles = new Map()) {
  const labels = new Map(list(instrument.nodes).map((n) => [n.id, n.label]));
  const origin = (units) => (list(units).length ? `from ${list(units).map((u) => `“${unitTitles.get(u) ?? u}”`).join(', ')}` : '');
  const node = list(instrument.nodes).find((n) => n.id === id);
  if (node) return { id, type: node.kind || 'node', label: node.label, note: node.note ?? '', facts: [node.when !== undefined ? `when: ${node.when}` : '', node.fn ? `computed as ${node.fn}` : '', node.side ? `side ${node.side}` : '', origin(node.from)].filter(Boolean), claims: list(node.claims) };
  const edge = list(instrument.edges).find((e) => e.id === id);
  if (edge) {
    const effect = Object.entries(edge.effect ?? {}).map(([k, v]) => `${k} becomes ${v}`);
    return { id, type: edge.kind || 'relation', label: `${labels.get(edge.from) ?? edge.from} → ${labels.get(edge.to) ?? edge.to}${edge.label ? `: ${edge.label}` : ''}`, note: edge.note ?? '', facts: [edge.guard ? `only when ${edge.guard}` : '', ...effect, edge.sign ? `sign ${edge.sign}` : '', origin(edge.units)].filter(Boolean), claims: [] };
  }
  const part = list(instrument.parts).find((p) => p.id === id);
  if (part) return { id, type: `${part.role} part`, label: part.name, note: part.what, facts: [part.why, list(part.needs).length ? `needs ${part.needs.join(', ')}` : ''].filter(Boolean), claims: [] };
  const brk = list(instrument.breaks).find((b) => b.id === id);
  if (brk) return { id, type: `failure (${brk.effect})`, label: `Fails at ${brk.at}`, note: brk.why, facts: [`when ${brk.when}`, `fix: ${brk.fix}`], claims: [] };
  const fn = list(instrument.fns).find((f) => f.id === id);
  if (fn) return { id, type: 'function', label: fn.label, note: '', facts: [`${fn.label} = ${fn.expr}`], claims: [] };
  const group = list(instrument.groups).find((g) => g.id === id);
  if (group) return { id, type: 'group', label: group.title, note: '', facts: [], claims: [] };
  const variable = variablesOf(instrument).find((v) => v.name === id);
  if (variable) return { id, type: 'variable', label: variable.label, note: '', facts: [`${variable.type}${variable.unit ? `, in ${variable.unit}` : ''}`, variable.source ? `value ${variable.source === 'document' ? 'from the document' : variable.source === 'outside' ? 'from outside' : 'illustrative'}` : ''].filter(Boolean), claims: variable.claim ? [variable.claim] : [] };
  return null;
}

function variableRow(v, value, canonical, onSet) {
  const changed = value !== canonical;
  // a unit is a few characters ("K", "%"); authors also use the field to say what the variable is, and that reads as a line of its own
  const unit = typeof v.unit === 'string' ? v.unit.trim() : '';
  const wordy = unit.length > UNIT_INLINE_MAX;
  const out = h('output.mu-value', { class: changed ? 'mu-value mu-changed' : 'mu-value' }, String(value), unit && !wordy ? h('span.mu-unit', null, unit) : null);
  let control;
  if (v.type === 'enum') {
    control = h('select.mu-select', { 'aria-label': v.label, dataset: { var: v.name } }, list(v.values).map((opt) => h('option', { value: String(opt), selected: opt === value }, String(opt))));
    control.addEventListener('change', () => onSet(v.name, list(v.values).find((opt) => String(opt) === control.value), false));
  } else {
    const step = v.type === 'int' ? 1 : Math.max((v.max - v.min) / 200, 1e-6);
    const share = (x) => (Number(x) - v.min) / ((v.max - v.min) || 1);
    const read = () => (v.type === 'int' ? Math.round(Number(control.value)) : Number(Number(control.value).toPrecision(6)));
    control = h('input.mu-scrub.mu-var__range', { type: 'range', min: v.min, max: v.max, step, value, 'aria-label': v.label, dataset: { var: v.name }, style: { '--mu-progress': share(value) } });
    // while the handle is held only the stage and the read-out follow; the fixtures are redrawn on release
    control.addEventListener('input', () => { out.firstChild.textContent = String(read()); control.style.setProperty('--mu-progress', String(share(read()))); onSet(v.name, read(), true); });
    control.addEventListener('change', () => onSet(v.name, read(), false));
  }
  return h('div.mu-var', { dataset: { changed: changed ? '1' : '0' } }, h('span.mu-label.mu-var__name', { title: v.label }, v.label), out,
    wordy ? h('span.mu-caption.mu-var__what', null, unit) : null, control);
}

function claimLine(claim, unitWord, extra, t) {
  const where = claim.basis === 'document' ? `${unitWord} ${claim.anchor?.loc ?? '?'}` : claim.basis === 'outside' ? t('prov.outside') : t('prov.author');
  return h('li.mu-linked', null, h('span.mu-prov', { dataset: { basis: claim.basis } }, where), ' ', claim.text,
    claim.basis === 'document' && claim.anchor?.quote ? h('span.mu-quote.mu-linked__quote', null, claim.anchor.quote) : null, extra ?? null);
}

function linkForm(s, on) {
  const t = s.t;
  const select = h('select.mu-select', { 'aria-label': t('fix.linkClaim'), dataset: { act: 'link-claim' } }, h('option', { value: '' }, t('fix.noClaimOption')),
    list(s.lesson.claims).map((c) => h('option', { value: c.id }, c.text.length > 70 ? `${c.text.slice(0, 69)}…` : c.text)));
  const note = h('textarea.mu-textarea.mu-inspect__note', { 'aria-label': t('fix.noteLabel'), placeholder: t('fix.notePlaceholder'), maxlength: 1000, dataset: { act: 'note-text' } }, s.note ?? '');
  const save = button(t('fix.linkSave'), { icon: 'link', attrs: { dataset: { act: 'link-save' } } });
  save.addEventListener('click', () => on.link(s.selection, select.value || null, note.value.trim()));
  return h('div.mu-stack.mu-inspect__form', { style: { '--mu-gap': 'var(--mu-space-2)' } }, select, note, h('div.mu-cluster', null, save));
}

function selectionBlock(s, on) {
  const t = s.t;
  const object = findObject(s.instrument, s.selection, s.unitTitles);
  if (!object) return h('section.mu-inspect', { dataset: { role: 'inspect' } }, h('h4', null, t('fix.selected')), h('p.mu-caption', null, t('fix.notPart', s.selection)));
  const claims = new Map(list(s.lesson.claims).map((c) => [c.id, c]));
  const authored = object.claims.map((id) => claims.get(id)).filter(Boolean);
  const mine = s.links.filter((l) => l.object.id === s.selection && l.target.claim && claims.has(l.target.claim));
  return h('section.mu-inspect', { dataset: { role: 'inspect', object: object.id } },
    h('div.mu-split', null, h('h4', null, t('fix.selected')), button(t('fix.clear'), { kind: 'quiet', onClick: () => on.select(null), attrs: { dataset: { act: 'clear-selection' } } })),
    h('p.mu-inspect__label', null, object.label, ' ', h('span.mu-label', null, object.type)),
    object.note ? h('p', null, object.note) : null,
    object.facts.length ? h('ul.mu-inspect__facts', null, object.facts.map((f) => h('li.mu-value', null, f))) : null,
    authored.length || mine.length
      ? h('ul.mu-inspect__claims', null, authored.map((c) => claimLine(c, s.unitWord, null, t)),
        mine.map((l) => claimLine(claims.get(l.target.claim), s.unitWord, [l.note ? h('span.mu-caption', null, t('fix.yourNoteOn', l.note)) : null, ' ',
          h('button.mu-btn--quiet', { type: 'button', dataset: { act: 'unlink' }, on: { click: () => on.unlink(l) } }, t('fix.unlink'))], t)))
      : h('p.mu-caption', null, t('fix.noClaim')),
    s.note ? h('p.mu-inspect__mine', null, h('span.mu-label', null, t('fix.yourNote')), s.note) : null,
    linkForm(s, on));
}

function branchBlock(s, on) {
  const t = s.t;
  const named = variableNamer(s.instrument);
  const input = h('input.mu-input', { placeholder: t('fix.branchPlaceholder'), 'aria-label': t('fix.branchName'), maxlength: 80, dataset: { act: 'branch-name' } });
  const save = button(t('fix.branchSave'), { icon: 'branch', attrs: { dataset: { act: 'branch-save' } } });
  save.addEventListener('click', () => { if (input.value.trim()) on.saveBranch(input.value.trim()); else input.focus(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save.click(); } });
  return h('section.mu-branches', null, h('h4', null, t('fix.branches')),
    s.branches.length
      ? h('ul.mu-branches__list', null, s.branches.map((b) => h('li', null,
        h('button.mu-chip', { type: 'button', dataset: { tone: 'd', act: 'branch-load', branch: b.name }, 'aria-pressed': String(s.activeBranch === b.name), title: Object.entries(b.values).map(([k, v]) => `${named(k)}: ${v}`).join(', '), on: { click: () => on.loadBranch(b) } }, b.name),
        h('button.mu-btn--quiet', { type: 'button', 'aria-label': t('fix.branchRemove', b.name), dataset: { act: 'branch-remove' }, on: { click: () => on.removeBranch(b) } }, t('fix.remove')))))
      : h('p.mu-caption', null, t('fix.branchHint')),
    h('div.mu-cluster', null, h('div.mu-grow', null, input), save));
}

/**
 * Draw the fixtures.
 * @param {HTMLElement} host
 * @param {{ lesson: object, instrument: object, values: Record<string, unknown>, canonical: Record<string, unknown>, branches: object[],
 *   activeBranch: string|null, selection: string|null, links: object[], note: string, unitWord: string, off: boolean }} s
 * @param {{ set: Function, canonical: Function, saveBranch: Function, loadBranch: Function, removeBranch: Function, select: Function, link: Function, unlink: Function }} on
 */
export function renderFixtures(host, given, on) {
  const s = { ...given, t: given.t ?? stringsFor('en') };   // the room's words (model/strings.js); English when the caller gives none
  const t = s.t;
  const vars = variablesOf(s.instrument).filter((v) => v.type === 'enum' ? list(v.values).length > 0 : typeof v.min === 'number' && typeof v.max === 'number');
  const moved = vars.some((v) => s.values[v.name] !== s.canonical[v.name]);
  const parts = [];
  if (vars.length && !s.off) {
    parts.push(h('section.mu-vars', { dataset: { role: 'variables' } },
      h('div.mu-split', null, h('h4', null, t('fix.variables')), moved ? button(t('fix.canonical'), { kind: 'quiet', onClick: () => on.canonical(), attrs: { dataset: { act: 'canonical' } } }) : h('span.mu-label', null, t('fix.asSet'))),
      vars.map((v) => variableRow(v, s.values[v.name] ?? v.init, s.canonical[v.name] ?? v.init, on.set))));
    parts.push(branchBlock(s, on));
  }
  if (s.selection) parts.push(selectionBlock(s, on));
  else if (!s.off) parts.push(h('p.mu-caption.mu-inspect__hint', null, t('fix.hint')));
  fill(host, parts);
}
