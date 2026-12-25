/**
 * The two capstone figures (plan 3.13, P4.4) behind the common figure-type interface of js/figure/index.js
 * (ID, scaleOf, placesOf, objectsOf). Each draws a whole picture of its own (pictureOf); the adapter fits that
 * picture into a box as one group, so a sheet can place a plate or a tree beside other figures. Pure.
 */
import { pictureOf as chartPicture } from './chart/model.js';
import { pictureOf as treePicture } from './derivation-tree/model.js';

function adapt(ID, picture) {
  const fit = (data, box) => {
    if (!(box?.w > 0 && box?.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
    const fig = picture(data).fig;
    const scale = Math.min(box.w / fig.size.w, box.h / fig.size.h);
    return { fig, s: { scale, x: box.x, y: box.y, w: fig.size.w * scale, h: fig.size.h * scale } };
  };
  return Object.freeze({
    ID,
    scaleOf: (data, box) => fit(data, box).s,
    /** The point marks of the picture (dots and words), where the box puts them. */
    placesOf(data, box) {
      const { fig, s } = fit(data, box); const out = {};
      for (const o of fig.objects) if (typeof o.x === 'number' && typeof o.y === 'number') out[o.id] = { x: s.x + o.x * s.scale, y: s.y + o.y * s.scale };
      return out;
    },
    objectsOf(data, box) {
      const { fig, s } = fit(data, box);
      return [{ id: ID, kind: 'group', x: s.x, y: s.y, scale: s.scale, shown: true }, ...fig.objects.map((o) => ({ ...o, in: ID }))];
    },
  });
}

export const chartType = adapt('chart', (data) => chartPicture(data));
export const treeType = adapt('derivation-tree', (data) => treePicture(data));
