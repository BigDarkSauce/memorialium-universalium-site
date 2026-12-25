// The lesson's own figure on the session sheet: the picture of a question's step, or the replay of a rebuilt
// chain. The sheet is drawn anew on every press, so the figure is mounted again each time on the host the
// view left for it ([data-live-host]); a still under it shows until the figure is ready, and stays if the
// figure cannot be drawn.

/**
 * @param {{ doc: Document, root: HTMLElement, lang: string, reduced: () => boolean, label: string,
 *   sheet: () => HTMLElement, after: () => void }} cx `after` runs once the figure has taken its place
 * @returns {{ mount: (spec: { lesson: string, node?: string, nodes?: string[] }|null) => void }}
 */
export function createLiveHost(cx) {
  let alive = null;
  let turn = 0;
  return Object.freeze({
    mount(spec) {
      alive?.dispose(); alive = null;
      const mine = turn += 1;
      const sheet = cx.sheet();
      const host = sheet.querySelector('[data-live-host]');
      if (!host || !spec) return;
      // Which step's figure stands here, for whoever checks that a prediction is not shown its own outcome.
      if (spec.node) host.dataset.liveNode = spec.node;
      import('../atlas/live-figure.js').then((m) => m.createLiveFigure(host, { lesson: spec.lesson, lang: cx.lang, reduced: cx.reduced, label: cx.label })).then((fig) => {
        if (mine !== turn || !host.isConnected) { fig.dispose(); return null; }
        alive = fig;
        const frames = () => [...sheet.querySelectorAll('[data-frame]')];
        const mark = (i) => { for (const [k, li] of frames().entries()) li.dataset.playing = String(k === i); };
        const run = () => (spec.nodes ? fig.steps(spec.nodes, mark).then(() => mark(-1)) : fig.show(spec.node));
        sheet.querySelector('[data-replay="again"]')?.addEventListener('click', () => { run().catch(() => {}); });
        return run();
      }).then(() => cx.after()).catch((e) => { cx.root.dataset.liveError = String(e?.message ?? e).slice(0, 200); });
    },
  });
}
