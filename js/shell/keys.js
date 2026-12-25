// Keys of the lesson room (master prompt 5.5): SPACE reveals one beat, Ctrl+Z steps back,
// Ctrl+Shift+Z or Ctrl+Y steps forward. None of them fire while the learner types, and SPACE on a
// control (a button, a slider, a choice) is left to that control.

const TEXT_INPUTS = new Set(['', 'text', 'search', 'url', 'tel', 'email', 'password', 'number', 'date', 'time', 'datetime-local', 'month', 'week']);
const CONTROL_TAGS = new Set(['BUTTON', 'A', 'INPUT', 'SUMMARY']);
const CONTROL_ROLES = new Set(['button', 'radio', 'checkbox', 'slider', 'tab', 'link', 'switch', 'option', 'menuitem']);

/**
 * @param {{ tagName?: string, type?: string, isContentEditable?: boolean }|null|undefined} target
 * @returns {boolean} true when key presses there are text being written
 */
export function isTyping(target) {
  if (!target) return false;
  const tag = String(target.tagName || '').toUpperCase();
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') return TEXT_INPUTS.has(String(target.type || '').toLowerCase());
  return Boolean(target.isContentEditable);
}

function isControl(target) {
  if (!target) return false;
  if (CONTROL_TAGS.has(String(target.tagName || '').toUpperCase())) return true;
  const attr = (name) => (typeof target.getAttribute === 'function' ? target.getAttribute(name) : null);
  const role = attr('role');
  if (role != null && CONTROL_ROLES.has(role)) return true;
  // A scrolling region keeps its own SPACE (page down); so does anything the learner tabbed to.
  if (attr('data-scroller') != null || target.closest?.('[data-scroller]')) return true;
  const tabindex = attr('tabindex');
  return tabindex != null && Number(tabindex) >= 0;
}

/**
 * Which letter a Ctrl chord means. The printed letter decides when it is a Latin one (QWERTZ puts Z and Y
 * on each other's keys); for any other script the physical key does (Cyrillic: Я is on the Z key).
 */
function chordLetter(e) {
  const key = String(e.key || '').toLowerCase();
  if (/^[a-z]$/.test(key)) return key;
  if (e.code === 'KeyZ') return 'z';
  if (e.code === 'KeyY') return 'y';
  return '';
}

/**
 * @param {{ key?: string, code?: string, ctrlKey?: boolean, metaKey?: boolean, shiftKey?: boolean, altKey?: boolean, target?: any }} e
 * @returns {'next'|'back'|'forward'|null}
 */
export function keyAction(e) {
  if (e.altKey || e.repeat || e.isComposing || isTyping(e.target)) return null;
  const mod = Boolean(e.ctrlKey || e.metaKey);
  const letter = mod ? chordLetter(e) : '';
  if (letter === 'z') return e.shiftKey ? 'forward' : 'back';
  if (letter === 'y' && !e.shiftKey) return 'forward';
  if (!mod && !e.shiftKey && (e.code === 'Space' || e.key === ' ')) return isControl(e.target) ? null : 'next';
  return null;
}

/**
 * @param {Document} doc
 * @param {(action: 'next'|'back'|'forward') => boolean|void} onAction false: it did nothing, so the key keeps its default
 * @param {AbortSignal} [signal] removes the listener when it fires
 * @returns {() => void} removes the listener
 */
export function attachKeys(doc, onAction, signal) {
  const handler = (e) => {
    const action = keyAction(e);
    if (!action) return;
    if (onAction(action) === false) return;
    e.preventDefault();
  };
  doc.addEventListener('keydown', handler, signal ? { signal } : undefined);
  return () => doc.removeEventListener('keydown', handler);
}
