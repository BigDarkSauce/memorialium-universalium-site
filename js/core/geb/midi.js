/**
 * A standard MIDI file read as notes. Pure: takes bytes, returns data, never plays or runs anything.
 *
 *   read(bytes) -> { division, tracks: [{ name, notes: [{ midi, at, len }] }] }   at and len in quarter beats
 *   toLine(notes, { grid }) -> a canon line ([{ midi, beats, at } | { rest, beats, at }]): onsets put on the grid,
 *                              each note lasting until the next onset (a gap of a grid step or more is a rest);
 *                              the last note keeps its own length, rounded to the grid
 * Used to read Bach's crab canon (examples/geb/scores/), checked against its public-domain text.
 */

function reader(bytes) {
  let i = 0;
  const need = (n) => { if (i + n > bytes.length) throw new RangeError('the file ends in the middle of a chunk'); };
  return {
    get at() { return i; }, set at(v) { i = v; },
    u8() { need(1); return bytes[i++]; },
    u16() { need(2); const v = (bytes[i] << 8) | bytes[i + 1]; i += 2; return v; },
    u32() { need(4); const v = ((bytes[i] << 24) >>> 0) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3]; i += 4; return v; },
    tag() { need(4); const s = String.fromCharCode(...bytes.slice(i, i + 4)); i += 4; return s; },
    vlq() { let v = 0; let c; do { c = this.u8(); v = (v * 128) + (c & 127); } while (c & 128); return v; },
    skip(n) { need(n); i += n; },
    text(n) { need(n); const s = String.fromCharCode(...bytes.slice(i, i + n)); i += n; return s; },
  };
}

export function read(bytes) {
  const r = reader(bytes);
  if (bytes.length < 14 || r.tag() !== 'MThd') throw new RangeError('not a MIDI file: no MThd header');
  const headLen = r.u32(); r.u16(); const count = r.u16(); const division = r.u16(); r.skip(headLen - 6);
  if (division & 0x8000) throw new RangeError('SMPTE time is not read: only beats');
  const tracks = [];
  for (let t = 0; t < count; t += 1) {
    if (r.tag() !== 'MTrk') throw new RangeError(`chunk ${t + 1} is not a track`);
    const len = r.u32(); const end = r.at + len;
    if (end > bytes.length) throw new RangeError('the file ends in the middle of a track');
    let time = 0; let status = 0; let name = ''; const on = new Map(); const notes = [];
    while (r.at < end) {
      time += r.vlq();
      let s = r.u8();
      if (s & 0x80) status = s; else { s = status; r.at -= 1; }
      if (s === 0xff) { const type = r.u8(); const l = r.vlq(); if (type === 3) name = r.text(l); else r.skip(l); continue; }
      if (s === 0xf0 || s === 0xf7) { r.skip(r.vlq()); continue; }
      const kind = s >> 4; const a = r.u8(); const b = kind === 0xc || kind === 0xd ? 0 : r.u8();
      if (kind === 0x9 && b > 0) on.set(a, time);
      else if ((kind === 0x8 || (kind === 0x9 && b === 0)) && on.has(a)) { notes.push({ midi: a, at: on.get(a) / division, len: (time - on.get(a)) / division }); on.delete(a); }
    }
    notes.sort((x, y) => x.at - y.at || x.midi - y.midi);
    tracks.push({ name, notes });
  }
  return { division, tracks };
}

export function toLine(notes, { grid = 0.5 } = {}) {
  const snap = (v) => Math.round(v / grid) * grid;
  const ns = notes.map((n) => ({ midi: n.midi, at: snap(n.at), len: Math.max(grid, snap(n.len)) })).sort((a, b) => a.at - b.at);
  const out = []; let t = ns.length ? ns[0].at : 0;
  if (t > 0) out.push({ rest: true, beats: t, at: 0 });
  ns.forEach((n, k) => {
    const next = ns[k + 1];
    const beats = next ? Math.min(next.at - n.at, n.len) : n.len;
    out.push({ midi: n.midi, beats, at: n.at });
    t = n.at + beats;
    if (next && next.at - t >= grid) { out.push({ rest: true, beats: next.at - t, at: t }); t = next.at; }
  });
  return out;
}
