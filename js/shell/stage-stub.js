// A stand-in for js/stage2 with the same contract. It draws each present id as a labelled box on a
// 2D canvas, joined by straight lines, inside the safe rectangle. It exists so the shell can be built
// and tested while the real stage is absent or cannot start (no WebGL); it is not the figure.

const token = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
const partOf = (ref) => String(ref).split('.')[0];

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ safeRect?: {x:number,y:number,w:number,h:number} }} [opts]
 */
export async function createStage(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('stage stub: this canvas already has another kind of context');
  let spec = { parts: [], joins: [], tokens: [] };
  let shown = new Set();
  let params = new Map();
  let pose = { name: 'diagram', u: 0 };
  let safe = opts.safeRect ?? null;
  let pick = null;
  let boxes = new Map();
  let loaded = false;
  let known = new Set();
  const needLoaded = () => { if (!loaded) throw new Error('load a spec before using the stage'); };

  function layout(w, h) {
    const r = safe ?? { x: 0, y: 0, w, h };
    const bodies = spec.parts.filter((p) => p.part !== 'wire' && p.part !== 'board');
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const rx = Math.max(40, r.w * 0.3);
    const ry = Math.max(30, r.h * 0.26);
    const out = new Map();
    bodies.forEach((p, k) => {
      const a = -Math.PI / 2 + (k / Math.max(1, bodies.length)) * 2 * Math.PI;
      out.set(p.id, { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), w: Math.min(150, r.w * 0.2), h: 54 });
    });
    const board = spec.parts.find((p) => p.part === 'board');
    if (board) out.set(board.id, { x: cx, y: cy, w: r.w * 0.94, h: r.h * 0.9, board: true });
    return out;
  }

  function render() {
    const dpr = Math.min(globalThis.devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ink = token(canvas, '--mu-ink') || 'black';
    const paper = token(canvas, '--mu-paper-lit') || 'white';
    const wash = token(canvas, '--mu-c-wash') || paper;
    const accent = token(canvas, '--mu-accent') || ink;
    const rule = token(canvas, '--mu-rule') || ink;
    const font = token(canvas, '--mu-font-ui') || 'sans-serif';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    boxes = layout(w, h);
    const lifted = pose.u >= 0.5;

    const board = [...boxes].find(([, b]) => b.board);
    if (board && shown.has(board[0])) {
      const b = board[1];
      ctx.fillStyle = lifted ? wash : 'transparent';
      ctx.strokeStyle = rule;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 14);
      ctx.fill();
      ctx.stroke();
    }
    // Wires: a line between the two bodies a wire joins.
    for (const p of spec.parts.filter((q) => q.part === 'wire' && shown.has(q.id))) {
      const ends = spec.joins.filter((j) => partOf(j.a) === p.id || partOf(j.b) === p.id).map((j) => (partOf(j.a) === p.id ? partOf(j.b) : partOf(j.a)));
      const [a, b] = ends.map((id) => boxes.get(id));
      if (!a || !b) continue;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lifted ? 4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      const running = (spec.tokens ?? []).some((t) => shown.has(t.id) && t.along.includes(p.id) && params.get(t.id)?.running);
      if (running) {
        ctx.fillStyle = accent;
        for (const f of [0.3, 0.5, 0.7]) {
          ctx.beginPath();
          ctx.arc(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    }
    ctx.font = `500 14px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [id, b] of boxes) {
      if (b.board || !shown.has(id)) continue;
      const glow = params.get(id)?.glow > 0;
      ctx.fillStyle = glow ? accent : lifted ? wash : paper;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = glow ? paper : ink;
      const state = params.get(id)?.closed === true ? ' (closed)' : params.get(id)?.closed === false ? ' (open)' : '';
      ctx.fillText(id + state, b.x, b.y);
    }
  }

  const onClick = (e) => {
    if (!pick) return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    for (const [id, b] of boxes) {
      if (!b.board && shown.has(id) && Math.abs(x - b.x) <= b.w / 2 && Math.abs(y - b.y) <= b.h / 2) { pick({ id }); return; }
    }
  };
  canvas.addEventListener('click', onClick);

  return {
    kind: 'stub',
    async load(next) {
      spec = { parts: next.parts ?? [], joins: next.joins ?? [], tokens: next.tokens ?? [] };
      known = new Set([...spec.parts, ...spec.tokens].map((p) => p.id));
      shown = new Set();
      params = new Map();
      loaded = true;
    },
    show(ids) {
      needLoaded();
      const wanted = new Set(ids);
      const unknown = [...wanted].filter((id) => !known.has(id));
      if (unknown.length) throw new Error(`cannot show unknown ids: ${unknown.join(', ')}`);
      // As in the real stage: a token exists only while every body it runs along exists.
      for (const t of spec.tokens) if (wanted.has(t.id) && !t.along.every((a) => wanted.has(a))) wanted.delete(t.id);
      shown = wanted;
    },
    set(id, p) {
      needLoaded();
      if (!known.has(id)) throw new Error(`cannot set unknown id "${id}"`);
      params.set(id, { ...p });
    },
    pose(name, u) { pose = { name, u: typeof u === 'number' ? u : name === 'object' ? 1 : 0 }; },
    setSafeRect(rect) { safe = rect ? { ...rect } : null; },
    render,
    ids: () => { needLoaded(); return [...shown].sort(); },
    info: () => ({ kind: 'stub', calls: 0, triangles: 0 }),
    onPick(cb) { pick = cb; },
    dispose() { pick = null; canvas.removeEventListener('click', onClick); ctx.clearRect(0, 0, canvas.width, canvas.height); },
  };
}
