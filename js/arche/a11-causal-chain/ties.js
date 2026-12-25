/**
 * Pattern A11: what ties a cited claim to the link or effect it is cited for. Pure.
 *
 * A link's mechanism and evidence must be about that link: each shares a word with the link's own claim
 * (its quote, or for an inference its name and premises' quotes). An exception that excuses a stated effect
 * the links contradict must be a quoted claim of its own, cited by the effect, that speaks of the effect's
 * variable. "Shares a word": a stem of three letters or more (stop words aside), or an acronym such as "OA".
 *
 *   tieFaults(model, claims) -> faults (codes cause-basis-off, cause-exception)
 */
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

const STOP = new Set(['the', 'and', 'not', 'that', 'this', 'with', 'from', 'into', 'its', 'has', 'have', 'been', 'are', 'was', 'for', 'all', 'can', 'may', 'such', 'their', 'they', 'which', 'when', 'some', 'other', 'others', 'most', 'more', 'less', 'also', 'will', 'like', 'along', 'over', 'due']);
function marks(text) {
  const s = String(text ?? '');
  const words = (s.toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 3));
  const acronyms = s.match(/\b\p{Lu}{2,}/gu) ?? [];
  return new Set([...words, ...acronyms]);
}
const meets = (a, b) => { const B = marks(b); return [...marks(a)].some((m) => B.has(m)); };

function textOf(claims, id) {
  const c = claims.get(id);
  if (!c) return '';
  if (typeof c.quote === 'string') return c.quote;
  return [c.name, ...list(c.premises).map((p) => claims.get(p)?.quote)].filter(Boolean).join(' ');
}

export function tieFaults(model, claims) {
  const out = [];
  for (const l of list(model.links)) {
    const own = textOf(claims, l.claim);
    for (const id of [l.how, ...list(l.evidence)]) {
      if (id === undefined || id === null || id === l.claim || !claims.get(id)) continue;
      if (!meets(textOf(claims, id), own)) out.push(fault('cause-basis-off', l.id, `link "${l.id}" cites "${id}", which shares no word with the link's own claim "${l.claim}"`));
    }
  }
  const labelOf = (id) => list(model.vars).find((v) => v.id === id)?.label?.en ?? '';
  for (const e of list(model.effects)) {
    if (e.exception === undefined || e.exception === null) continue;
    const c = claims.get(e.exception);
    const why = !c || typeof c.quote !== 'string' ? 'is not a quoted claim'
      : e.exception === e.claim ? 'is the effect\'s own claim'
        : !list(e.cites).includes(e.exception) ? 'is not cited by the effect (cites)'
          : !meets(c.quote, labelOf(e.var)) ? `does not speak of "${labelOf(e.var)}"` : null;
    if (why) out.push(fault('cause-exception', e.id, `effect "${e.id}" is excused by "${String(e.exception)}", which ${why}`));
  }
  return out;
}
