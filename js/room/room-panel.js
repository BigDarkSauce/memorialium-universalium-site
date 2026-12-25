// The Info drawer as the room uses it: what it shows is read from the room at the moment it opens, and each
// thing the learner does in it (a setting, a kept branch, starting over) goes back to the room as one call.
import { createPanel } from './panel.js';
import { panelDataOf } from './snapshot.js';
import { pack, unpack, saveBranch, openBranch, branchFree } from './store.js';

/**
 * @param {object} cx the room's shared context (lesson, lang, t, els, signal, compiled, kind, stringOf, bodyNotes)
 * @param {{ state: () => object, extra: () => object, setExtra: (extra: object) => void, nodes: Map<string, object>, frame: () => object,
 *   unitName: Function, quoteLang: string, save: () => void, reparam: () => void, update: () => void, take: (state: object) => void, reset: () => void }} room
 */
export function createRoomPanel(cx, room) {
  const { lesson, lang, t, els, signal, compiled, kind, stringOf, bodyNotes } = cx;
  const panel = createPanel(els.drawer, [els.top, els.stage, els.card, els.strip], signal, t, () => ({
    ...panelDataOf({ lesson, lang, t, state: room.state(), extra: room.extra(), nodes: room.nodes, compiled, kind, frame: room.frame(), stringOf, unitName: room.unitName, quoteLang: room.quoteLang, bodyNotes }),
    onParam: (id, value) => {
      const extra = room.extra();
      room.setExtra(unpack(lesson, pack(room.state(), { ...extra, params: { ...extra.params, [id]: value } })).extra);
      room.save(); room.reparam(); room.update();
    },
    onSaveBranch: (name) => { room.setExtra(saveBranch(room.extra(), name, room.state())); room.save(); },
    // The path left behind is kept under the name with a star, with the learner's own values as they stand;
    // the branch opened brings back the values it was kept with.
    onOpenBranch: (name) => {
      const s = openBranch(lesson, room.extra(), name);
      if (!s) return;
      const free = branchFree(lesson, room.extra(), name);
      room.setExtra({ ...saveBranch(room.extra(), `${name} *`, room.state()), free });
      panel.close();
      room.take(s);
    },
    onReset: () => { panel.close(); room.reset(); },
  }));
  return panel;
}
