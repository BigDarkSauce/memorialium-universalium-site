/**
 * The 3D panel of a film: an owner-approved probe (docs/rebuild/look/, embed mode) in a frame over the film, opened by a scene's
 * "In 3D" chip. The film waits under it and goes on when it closes. Closing removes the frame, so its WebGL work stops; focus goes
 * back to what opened it. The address comes only from the closed lists (../core/reason/structure.js), and a message from the frame
 * is read only from this origin and this frame. The probe is shown on its day paper, the look the owner approved.
 *
 *   createStructure(host, { onOpen(), onClose() }) -> { open({ probe, view, title }), close(), isOpen() }
 * While it is open, everything else in `host` is inert.
 */
import { structureSrc, readStructureReply } from '../core/reason/structure.js';

const SITE_ROOT = new URL('../../', import.meta.url);
const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

export function createStructure(host, { onOpen = () => {}, onClose = () => {} } = {}) {
  const panel = el('section', 'cine-s3d'); panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'cine-s3d-h');
  const bar = el('header', 'cine-s3d__bar');
  const title = el('h2', 'cine-s3d__h'); title.id = 'cine-s3d-h';
  const closeBtn = el('button', 'cine-btn cine-s3d__close', 'Back to the film'); closeBtn.type = 'button';
  bar.append(title, closeBtn); panel.append(bar); host.append(panel);
  let frame = null; let probe = null; let opener = null; let stilled = [];

  function open(s) {
    const src = structureSrc({ probe: s.probe, view: s.view }, { lang: 'en', theme: 'day' });
    if (!src || frame) return;
    opener = document.activeElement; probe = s.probe; title.textContent = s.title;
    frame = el('iframe', 'cine-s3d__frame'); frame.title = `${s.title}, in 3D`; frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.src = new URL(src, SITE_ROOT).href;
    panel.append(frame); panel.hidden = false;
    stilled = [...host.children].filter((c) => c !== panel && !c.inert); for (const c of stilled) c.inert = true;
    closeBtn.focus(); onOpen();
  }
  function close() {
    if (!frame) return;
    frame.remove(); frame = null; probe = null; panel.hidden = true;
    for (const c of stilled) c.inert = false; stilled = [];
    if (opener?.isConnected) opener.focus(); opener = null; onClose();
  }
  closeBtn.addEventListener('click', close);
  addEventListener('message', (e) => { if (frame && e.origin === location.origin && e.source === frame.contentWindow && readStructureReply(e.data, probe)) close(); });
  return { open, close, isOpen: () => Boolean(frame) };
}
