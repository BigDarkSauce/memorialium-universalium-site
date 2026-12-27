/**
 * Phone frames for episode 6's deep dives 7 to 9, put only on the camera keys a scene already has, so the desktop camera
 * path is exactly what it was (a new key, even one on the path, would change its curve). frames: [[local time, look,
 * span], ...]; each key takes the last frame whose time is not after it, and the phone eases between keys as the desktop does.
 */
export const phoneKeys = (keys, frames) => keys.map((k) => {
  const [, look, span] = frames.filter(([t]) => t <= k.at + 1e-9).at(-1) ?? frames[0];
  return { ...k, phone: { look, span } };
});
