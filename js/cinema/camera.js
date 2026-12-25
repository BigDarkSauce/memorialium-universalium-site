/**
 * Camera flight for the cinema (pure, no DOM): keys at times are flown through on a smooth curve (a cubic Hermite
 * spline whose tangents come from the neighbouring keys, so the camera never stops dead between keys and never jumps),
 * with a slow hand-held drift that is itself a function of time. Used by the episodes (frameAt) and the palace.
 *
 *   path(keys)            keys: [{ t, pos, look, fov?, span? }] sorted by t -> (t) => { pos, look, fov, span }
 *   drift(cam, t, amount) the camera breathing a little (deterministic in t)
 *   fit(cam, aspect)      pulls the camera back until `span` world units fit across a narrow screen
 *   bezier3(a, b, c, u)   a point on a quadratic curve (flights from the palace into a station)
 */
const lerp = (a, b, u) => a + (b - a) * u;
const vlerp = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));

function tangents(keys, field) {
  return keys.map((k, i) => {
    if (i === 0 || i === keys.length - 1 || k.rest) return k[field].map(() => 0);
    const a = keys[i - 1]; const b = keys[i + 1];
    return k[field].map((_, d) => (b[field][d] - a[field][d]) / (b.t - a.t));
  });
}

function hermite(p0, m0, p1, m1, h, u) {
  const u2 = u * u; const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1; const h10 = u3 - 2 * u2 + u; const h01 = -2 * u3 + 3 * u2; const h11 = u3 - u2;
  return p0.map((_, d) => h00 * p0[d] + h10 * h * m0[d] + h01 * p1[d] + h11 * h * m1[d]);
}

export function path(keys) {
  if (!keys.length) throw new RangeError('a camera path needs at least one key');
  const ks = keys.map((k) => ({ fov: 42, span: 0, ...k }));
  const mp = tangents(ks, 'pos'); const ml = tangents(ks, 'look');
  return (t) => {
    if (t <= ks[0].t) return { pos: [...ks[0].pos], look: [...ks[0].look], fov: ks[0].fov, span: ks[0].span };
    const last = ks.length - 1;
    if (t >= ks[last].t) return { pos: [...ks[last].pos], look: [...ks[last].look], fov: ks[last].fov, span: ks[last].span };
    let i = 0;
    while (ks[i + 1].t <= t) i += 1;
    const a = ks[i]; const b = ks[i + 1]; const h = b.t - a.t; const u = (t - a.t) / h;
    const s = u * u * (3 - 2 * u);
    return { pos: hermite(a.pos, mp[i], b.pos, mp[i + 1], h, u), look: hermite(a.look, ml[i], b.look, ml[i + 1], h, u), fov: lerp(a.fov, b.fov, s), span: lerp(a.span, b.span, s) };
  };
}

export function drift(cam, t, amount = 1) {
  const k = amount * 0.14;
  const d = [Math.sin(t * 0.21) * k + Math.sin(t * 0.53 + 1.7) * k * 0.35, Math.sin(t * 0.17 + 0.6) * k * 0.6, Math.cos(t * 0.13 + 2.1) * k * 0.5];
  return { ...cam, pos: cam.pos.map((x, i) => x + d[i]), look: cam.look.map((x, i) => x + d[i] * 0.4) };
}

export function fit(cam, aspect) {
  if (!cam.span) return cam;
  const dist = Math.hypot(...cam.pos.map((x, i) => x - cam.look[i]));
  const half = Math.atan(Math.tan(((cam.fov ?? 42) * Math.PI) / 360) * aspect);
  const need = (cam.span / 2) / Math.tan(half);
  if (need <= dist) return cam;
  const k = need / dist;
  return { ...cam, pos: cam.pos.map((x, i) => cam.look[i] + (x - cam.look[i]) * k) };
}

export const bezier3 = (a, b, c, u) => vlerp(vlerp(a, b, u), vlerp(b, c, u), u);
