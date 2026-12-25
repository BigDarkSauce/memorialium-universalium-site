/**
 * Set for plates of kind `canon` (js/arche/c1-plates/kinds/canon.js), cast as episode 6 casts its canons: each voice has
 * its own lane, a stone score board with iron bar lines, on which every note is a bar at its pitch from its onset to its
 * end, brass for the leader and glass for a follower (js/core/geb/canon.js derive makes each follower from the leader by
 * the plate's rule). An iron playhead sweeps the bars over and over, and the notes it passes light gold. Step 0 is the
 * leader alone, step k adds the k-th follower, the last step joins the leader and the first follower by gold rods wherever
 * either changes, each rod carrying the interval in semitones (mod 12). Once a rule is not asked, its apparatus stands:
 * a glass mirror at the pitch an inversion turns about, a glass pane at the middle of a crab canon.
 * An open act never shows its answer: no count is written before the step after the one that asks it, an asked interval
 * is "?" with no rod, an asked rule leaves the follower unnamed, and the notes of a retrograde to order lie loose.
 */
import { canon } from '../../core/geb/index.js';

const W = 9.8; const X0 = -5.2; const H = 1.25; const GAP = 1.0; const SPB = 0.36; const NOTE = 0.07;
const NAMES = Object.freeze(['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']);
const WORDS = { en: { lead: 'leader', follower: 'follower', mirror: 'mirror', pane: 'the middle: the voices trade places', together: 'together', beats: 'beats', notes: 'notes', order: 'these notes, in the order the voice plays them' },
  ru: { lead: 'ведущий', follower: 'ведомый', mirror: 'зеркало', pane: 'середина: голоса меняются местами', together: 'вместе', beats: 'долей', notes: 'нот', order: 'эти ноты — в том порядке, в каком их играет голос' } };

const sounding = (line) => line.filter((n) => !n.rest);
const name = (midi) => NAMES[((midi % 12) + 12) % 12];

export default function make(kit) {
  const { fresh, put, digits, TONE, GATHER, grain, markBody, solidity, settle, span } = kit;
  const memo = new Map();
  /** Everything the set is drawn from, computed once per plate: the voices, the window, the lanes and the pitch scale. */
  function model(plate) {
    if (memo.has(plate)) return memo.get(plate);
    const lead = canon.parseRelative(String(plate.line), { start: plate.start ?? 60 });
    const voices = [{ id: 'lead', line: lead, rule: null, label: plate.leadLabel }, ...(plate.voices ?? []).map((v) => ({ id: v.id, line: canon.derive(lead, v), rule: v, label: v.label }))];
    const total = Math.max(...voices.map((v) => canon.totalBeats(v.line)));
    const win = Array.isArray(plate.window) ? plate.window : [0, Math.ceil(total / 4) * 4];
    const inWin = (n) => n.at < win[1] && n.at + n.beats > win[0];
    const all = voices.flatMap((v) => sounding(v.line).filter(inWin).map((n) => n.midi));
    const lo = Math.min(...all); const hi = Math.max(...all); const dy = H / Math.max(12, hi - lo);
    const m = voices.length; const laneY = (i) => ((m - 1) / 2) * (H + GAP) - i * (H + GAP) + 0.35;
    const x = (beat) => X0 + ((Math.min(win[1], Math.max(win[0], beat)) - win[0]) / (win[1] - win[0])) * W;
    const y = (i, midi) => laneY(i) - H / 2 + (midi - lo + (Math.max(12, hi - lo) - (hi - lo)) / 2) * dy;
    const out = { lead, voices, total, win, inWin, laneY, x, y, m, lo, hi };
    memo.set(plate, out);
    return out;
  }
  const shown = (plate, step) => Math.min(model(plate).m, 1 + Math.max(0, step));
  const intervalsOn = (plate, step) => step >= model(plate).m && model(plate).m > 1;
  const verticalsOf = (plate) => { const M = model(plate); return M.m > 1 ? canon.verticals({ upper: M.voices[0].line, lower: M.voices[1].line }).filter((v) => v.interval !== null && v.at >= M.win[0] && v.at < M.win[1]) : []; };
  const noteAt = (line, beat) => line.find((n) => !n.rest && n.at <= beat && beat < n.at + n.beats) ?? null;

  /** The notes of a retrograde act that lie loose: which notes of which voice, and the order the learner has them in. */
  function looseNotes(plate, hide) {
    if (hide?.what !== 'retro') return null;
    const M = model(plate); const vi = M.voices.findIndex((v) => v.id === hide.voice); if (vi < 0) return null;
    const notes = sounding(M.voices[vi].line).slice(hide.from, hide.from + hide.count);
    let items;
    if (Array.isArray(hide.order)) items = hide.order.map((id) => ({ id, text: hide.labels?.[id] ?? id }));
    else { const k = notes.length; const perm = Array.from({ length: k }, (_, j) => (j * (k % 3 ? 3 : 1) + 1) % k); const p = perm.every((q, j) => q === j) ? perm.reverse() : perm; items = p.map((j) => ({ id: `n${j}`, text: name(notes[j].midi) })); }
    return { vi, notes, items };
  }
  /** A follower whose rule an open act asks for keeps its rule (its name and its apparatus) to itself. */
  const ruleHidden = (hide, v) => hide?.what === 'transform' && hide.voice === v.id;

  function bars(plate, step, hide) {
    const M = model(plate); const L = looseNotes(plate, hide); const out = [];
    M.voices.slice(0, shown(plate, step)).forEach((v, i) => {
      const away = L && L.vi === i ? new Set(L.notes) : null;
      sounding(v.line).filter(M.inWin).forEach((n, k) => {
        if (away?.has(n)) return;
        const y = M.y(i, n.midi);
        out.push({ id: `${v.id}.${k}`, voice: i, note: n, a: [M.x(n.at) + 0.03, y, 0.06], b: [M.x(n.at + n.beats) - 0.03, y, 0.06] });
      });
    });
    return out;
  }
  const looseAt = (plate, k, m) => { const M = model(plate); const yb = M.laneY(M.m - 1) - H / 2 - 0.85; return [(k - (m - 1) / 2) * 1.5, yb - (k % 2) * 0.18, 0.5 + (k % 2) * 0.3]; };

  /** The words written into the set (crisp text bodies): readouts that the steps after their acts have earned, and intervals. */
  function words(plate, step, hide) {
    const M = model(plate); const out = []; const lastY = M.laneY(shown(plate, step) - 1) - H / 2 - 0.42;
    if (step >= 1) {
      const lead = M.voices[0].line; const beats = canon.totalBeats(lead); const notes = sounding(lead).length;
      out.push({ id: 'readlead', text: `${hide?.what === 'beats' ? '?' : beats} beats · ${hide?.what === 'notes' ? '?' : notes} notes`, pos: [X0 + W - 1.3, M.laneY(0) + H / 2 + 0.3, 0.1], height: 0.22 });
    }
    if (intervalsOn(plate, step)) {
      out.push({ id: 'together', text: `together ${hide?.what === 'length' ? '?' : M.total} beats`, pos: [X0 + W - 1.5, lastY, 0.1], height: 0.22 });
      const mid = (M.laneY(0) + M.laneY(1)) / 2;
      verticalsOf(plate).forEach((v, k) => out.push({ id: `iv${v.at}`, text: hide?.what === 'interval' && hide.at === v.at ? '?' : String(v.interval), pos: [M.x(v.at) + 0.02, mid + (k % 2 ? 0.17 : -0.17), 0.3], height: 0.2 }));
    }
    return out;
  }

  function form(plate, step, hide) {
    const f = fresh(); const M = model(plate); let at = 0;
    const s1 = at;
    for (let i = 0; i < shown(plate, step); i += 1) for (let q = 0; q < 420; q += 1) put(f, at + q, [X0 + grain(at + q, 101) * W, M.laneY(i) + (grain(at + q, 102) - 0.5) * (H + 0.35), -0.08], TONE.stone, 0.22, 'stone');
    at += 420 * shown(plate, step);
    markBody(f, s1, at - s1, 1);
    const s3 = at;
    for (const b of bars(plate, step, hide)) {
      const len = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]); const k = Math.max(6, Math.round(len * 34));
      for (let q = 0; q < k; q += 1) { const u = (q + grain(at + q, 103)) / k; put(f, at + q, [b.a[0] + (b.b[0] - b.a[0]) * u, b.a[1] + (grain(at + q, 104) - 0.5) * 0.04, 0.06], b.voice ? TONE.glass : TONE.brass, 1.1, b.voice ? 'glass' : 'brass'); }
      at += k;
    }
    for (const t of words(plate, step, hide)) at = digits(f, at, t.text, t.pos, { per: 34, h: t.height * 0.85, gap: t.height * 0.6, tone: TONE.gold, mat: 'gold' });
    const L = looseNotes(plate, hide);
    if (L) L.items.forEach((it, k) => { const p = looseAt(plate, k, L.items.length); for (let q = 0; q < 40; q += 1) put(f, at + q, [p[0] - 0.4 + (q / 40) * 0.8, p[1], p[2]], TONE.gold, 1.2, 'gold'); at += 40; at = digits(f, at, it.text, [p[0], p[1] + 0.32, p[2]], { per: 60, h: 0.24, gap: 0.2, tone: TONE.gold, mat: 'gold' }); });
    markBody(f, s3, at - s3, 3);
    return f;
  }

  /** Where the playhead stands at local time: sweeping the window once the set has gathered, then again. */
  function playhead(plate, local) {
    const M = model(plate); const len = M.win[1] - M.win[0]; const t = local - GATHER - 0.6;
    if (t < 0) return null;
    return M.win[0] + ((t / SPB) % (len + 2));
  }

  function bodies(plate, step, local, hide) {
    const M = model(plate); const out = []; const n = shown(plate, step); const s = solidity(local, GATHER + 0.1);
    const lines = Array.from({ length: Math.floor((M.win[1] - M.win[0]) / 4) + 1 }, (_, k) => M.x(M.win[0] + 4 * k));
    for (let i = 0; i < n; i += 1) {
      out.push({ id: `board${i}`, kind: 'slab', material: 'stone', channel: 1, solid: s * 0.5, pos: [X0 + W / 2, M.laneY(i), -0.16], size: [W + 0.5, H + 0.45, 0.12] });
      out.push({ id: `bars${i}`, kind: 'grid', material: 'iron', channel: 1, solid: s * 0.7, xs: lines, ys: [M.laneY(i) - H / 2 - 0.1, M.laneY(i) + H / 2 + 0.1], z: -0.06, thick: 0.007 });
    }
    const beat = playhead(plate, local);
    bars(plate, step, hide).forEach((b, k) => {
      const lit = beat !== null && b.note.at <= beat && beat < b.note.at + b.note.beats;
      out.push({ id: `n${b.id}`, kind: 'bar', material: b.voice ? 'glass' : 'brass', channel: 3, solid: solidity(local, GATHER + 0.3 + 0.004 * k), a: [b.a[0], b.a[1], lit ? 0.16 : 0.06], b: [b.b[0], b.b[1], lit ? 0.16 : 0.06], thick: lit ? NOTE * 1.35 : NOTE, ...(lit ? { tint: '#ffd36b' } : {}) });
    });
    if (beat !== null && beat <= M.win[1]) out.push({ id: 'playhead', kind: 'bar', material: 'iron', channel: 2, solid: solidity(local, GATHER + 0.6), a: [M.x(beat), M.laneY(n - 1) - H / 2 - 0.2, 0.12], b: [M.x(beat), M.laneY(0) + H / 2 + 0.2, 0.12], thick: 0.018 });
    // The apparatus of each rule that is not asked: a mirror at the pitch an inversion turns about; the middle of a crab.
    M.voices.slice(1, n).forEach((v, j) => {
      const i = j + 1; if (ruleHidden(hide, v)) return;
      if (v.rule.about !== undefined && v.rule.about !== null) out.push({ id: `mirror${i}`, kind: 'bar', material: 'glass', channel: 2, solid: solidity(local, GATHER + 1.0), a: [X0 - 0.15, M.y(i, v.rule.about), 0.1], b: [X0 + W + 0.15, M.y(i, v.rule.about), 0.1], thick: 0.03 });
      if (v.rule.retro) {
        const mid = canon.totalBeats(M.voices[0].line) / 2;
        if (mid >= M.win[0] && mid <= M.win[1]) out.push({ id: `pane${i}`, kind: 'slab', material: 'glass', channel: 2, solid: solidity(local, GATHER + 1.0) * 0.8, pos: [M.x(mid), (M.laneY(0) + M.laneY(i)) / 2, 0.05], size: [0.05, M.laneY(0) - M.laneY(i) + H + 0.3, 0.7] });
      }
    });
    if (intervalsOn(plate, step)) {
      verticalsOf(plate).forEach((v) => {
        if (hide?.what === 'interval' && hide.at === v.at) return;
        const a = noteAt(M.voices[0].line, v.at); const b = noteAt(M.voices[1].line, v.at); if (!a || !b) return;
        out.push({ id: `rod${v.at}`, kind: 'bar', material: 'gold', channel: 2, solid: solidity(local, GATHER + 1.2 + 0.02 * (v.at - M.win[0])) * 0.9, a: [M.x(v.at) + 0.02, M.y(0, a.midi), 0.04], b: [M.x(v.at) + 0.02, M.y(1, b.midi), 0.04], thick: 0.012 });
      });
    }
    words(plate, step, hide).forEach((t, k) => out.push({ id: `${t.id}:${t.text}`, kind: 'text', text: t.text, pos: t.pos, height: t.height, font: 'mono', material: t.text.includes('?') ? 'chalk' : 'gold', channel: 3, solid: solidity(local, GATHER + 0.8 + 0.01 * k) }));
    const L = looseNotes(plate, hide);
    if (L) L.items.forEach((it, k) => {
      const p = looseAt(plate, k, L.items.length); const sol = solidity(local, GATHER + 0.4 + 0.15 * k); const bob = 0.04 * Math.sin(local * 1.3 + k);
      out.push({ id: `loose${k}`, kind: 'bar', material: 'gold', channel: 3, solid: sol, a: [p[0] - 0.4, p[1] + bob, p[2]], b: [p[0] + 0.4, p[1] + bob, p[2]], thick: NOTE * 1.3 });
      out.push({ id: `looset${k}:${it.id}`, kind: 'text', text: it.text, pos: [p[0], p[1] + 0.32 + bob, p[2]], height: 0.3, font: 'serif', material: 'gold', channel: 3, solid: sol });
    });
    return out;
  }

  function labels(plate, step, local, lang, hide) {
    const W2 = WORDS[lang] ?? WORDS.en; const M = model(plate); const a = span(local, GATHER + 0.4, GATHER + 1.2); const out = [];
    M.voices.slice(0, shown(plate, step)).forEach((v, i) => {
      const text = i === 0 ? (v.label?.[lang] ?? v.label?.en ?? W2.lead) : ruleHidden(hide, v) ? `${W2.follower} ?` : (v.label?.[lang] ?? v.label?.en ?? W2.follower);
      out.push({ id: `v${i}`, text, at: [X0 + 0.2 + Math.min(2.6, text.length * 0.075), M.laneY(i) + H / 2 + 0.36, 0], tone: i ? 'light' : 'gold', size: 'sm', alpha: a });
    });
    M.voices.slice(1, shown(plate, step)).forEach((v, j) => {
      if (ruleHidden(hide, v)) return;
      if (v.rule.about !== undefined && v.rule.about !== null) out.push({ id: `lm${j}`, text: `${W2.mirror} · ${name(Math.round(v.rule.about))}`, at: [X0 + W + 0.75, M.y(j + 1, v.rule.about), 0.1], tone: 'light', size: 'xs', alpha: span(local, GATHER + 1.2, GATHER + 2) });
      if (v.rule.retro) { const mid = canon.totalBeats(M.voices[0].line) / 2; if (mid >= M.win[0] && mid <= M.win[1]) out.push({ id: `lp${j}`, text: W2.pane, at: [M.x(mid), M.laneY(0) + H / 2 + 0.75, 0.1], tone: 'light', size: 'xs', alpha: span(local, GATHER + 1.2, GATHER + 2) }); }
    });
    if (looseNotes(plate, hide)) { const p = looseAt(plate, 0, 1); out.push({ id: 'order', text: W2.order, at: [0, p[1] - 0.62, 0.5], tone: 'dim', size: 'sm', alpha: a }); }
    return out;
  }

  function camera(plate, step, hide) {
    const M = model(plate); const top = M.laneY(0) + H / 2 + 0.9; const bottom = M.laneY(M.m - 1) - H / 2 - (looseNotes(plate, hide) ? 1.9 : 0.7);
    const cy = (top + bottom) / 2;
    return { pos: [X0 + W / 2 + 0.2, cy - 0.4, 10.4], look: [X0 + W / 2, cy, 0], span: W + 1.4 };
  }
  function focus(plate, step, hide, ask) {
    const M = model(plate); const cx = X0 + W / 2;
    if (ask?.what === 'interval' && Number.isFinite(ask.at)) { const x = M.x(ask.at); const y = (M.laneY(0) + M.laneY(1)) / 2; return { pos: [x, y, 6.2], look: [x, y, 0], span: 5.6 }; }
    if (ask?.what === 'retro') { const y = M.laneY(M.m - 1) - H / 2 - 0.3; return { pos: [0, y, 6.4], look: [0, y, 0], span: 7 }; }
    const i = ask?.what === 'transform' ? Math.max(1, M.voices.findIndex((v) => v.id === ask.voice)) : intervalsOn(plate, step) ? null : Math.min(step, M.m - 1);
    if (i === null) { const y = (M.laneY(0) + M.laneY(1)) / 2; return { pos: [cx, y - 0.2, 7.8], look: [cx, y, 0], span: W + 0.4 }; }
    const y = M.laneY(i); return { pos: [cx, y + 0.1, 7.6], look: [cx, y, 0], span: W + 0.6 };
  }
  function cue(plate, step, hide, ask) {
    const M = model(plate); const lead = M.voices[0].line;
    if (ask?.what === 'beats') return `the leader lasts ${hide ? '?' : canon.totalBeats(lead)} beats`;
    if (ask?.what === 'notes') return `the leader sounds ${hide ? '?' : sounding(lead).length} notes`;
    if (ask?.what === 'length') return `together: ${hide ? '?' : M.total} beats`;
    if (ask?.what === 'interval') { const v = verticalsOf(plate).find((x) => x.at === ask.at); return `interval at beat ${ask.at}: ${hide ? '?' : v?.interval ?? '–'}`; }
    if (ask?.what === 'transform') { const v = M.voices.find((x) => x.id === ask.voice); const r = v?.rule ?? {}; const rule = r.retro ? 'retrograde' : r.about != null ? 'inversion' : (r.factor ?? 1) > 1 ? 'augmentation' : 'transposition'; return `${hide ? 'which rule' : rule} makes this follower${hide ? '?' : ''}`; }
    if (ask?.what === 'retro') return hide ? `${ask.count} notes to order` : `notes ${ask.from + 1}-${ask.from + ask.count}: ${sounding(M.voices.find((v) => v.id === ask.voice).line).slice(ask.from, ask.from + ask.count).map((x) => name(x.midi)).join(' ')}`;
    if (step === 0) return `the leader: ${sounding(lead).filter(M.inWin).length} notes in bars ${M.win[0] / 4 + 1}-${M.win[1] / 4}`;
    if (intervalsOn(plate, step)) return `${verticalsOf(plate).length} intervals between the voices`;
    const v = M.voices[Math.min(step, M.m - 1)]; return `${v.label?.en ?? 'follower'}`;
  }

  return { form, bodies, labels, camera, focus, cue };
}
