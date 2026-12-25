/**
 * The atlas card: what the opened node or edge says, how well it is known, and where it leads. One card,
 * in the rail on a wide screen and a bottom sheet on a narrow one. What it says is js/atlas/card-model.js;
 * this module lays it out. Words set as text only.
 */
import { cardModel, edgeCardModel } from './card-model.js';
import { kindWord, typeWord } from './words.js';
import { indexAtlas } from '../core/atlas/index.js';
import { maker, scrollerOf, stateSwatch, edgeSwatch } from './dom.js';
import { markMoreY } from '../shell/scroll.js';

/**
 * @param {{ doc: Document, host: HTMLElement, atlas: object, lang: string, t: (key: string) => string, theme: () => string, keepLang: boolean,
 *   go: (zoom: string, id: string) => void, openEdge: (id: string) => void, close: () => void,
 *   live?: (host: HTMLElement, lesson: string, node: string) => void, peek?: (url: string|null) => void }} cx
 *   `live` plays a figure lesson's own figure in the card (the still stays if it cannot); `peek` shows the
 *   opened node's picture above the sheet on a narrow screen.
 */
export function createCard(cx) {
  const { doc, host, atlas, lang, t } = cx;
  const h = maker(doc);
  const ix = indexAtlas(atlas);
  let sheet = 'open';

  function frame(eyebrow, title, body) {
    const handle = h('button', { class: 'card__handle', type: 'button', text: sheet === 'open' ? t('card.less') : t('card.more'), 'aria-expanded': sheet === 'open' ? 'true' : 'false',
      on: { click: () => { sheet = sheet === 'open' ? 'closed' : 'open'; host.dataset.sheet = sheet; handle.textContent = sheet === 'open' ? t('card.less') : t('card.more'); handle.setAttribute('aria-expanded', String(sheet === 'open')); } } });
    host.dataset.sheet = sheet;
    const [more, down] = scrollerOf(doc, h('div', { class: 'card__more' }, body), t('card.below'), 'card__down', markMoreY);
    host.replaceChildren(h('p', { class: 'card__eyebrow', text: eyebrow }), h('h2', { class: 'card__title', id: 'card-title', text: title }), handle, more, down);
  }

  const stateLine = (m) => h('p', { class: 'acard__state' }, [stateSwatch(doc, m.state, m.lapsed), `${t(`state.${m.state}`)}${m.lapsed ? `, ${t('state.lapsed')}` : ''}`]);
  const practise = () => h('a', { class: 'acard__link', href: cx.keepLang ? `./session.html?lang=${lang}` : './session.html', text: t('card.practise'), data: { act: 'practise' } });

  /** The picture of an opened node: its still, and over it the figure itself when the lesson can play it. */
  function pictureOf(m) {
    if (!m.picture) return null;
    const img = h('img', { class: 'acard__pic', src: m.picture, alt: '' });
    if (!m.live || !cx.live) return img;
    const stage = h('div', { class: 'acard__live', data: { liveFigure: m.ref } }, [img]);
    cx.live(stage, m.lesson, m.ref);
    return stage;
  }

  return Object.freeze({
    empty() {
      sheet = 'closed';
      cx.peek?.(null);
      const legend = h('ul', { class: 'alegend', 'aria-label': t('legend.label') });
      fillLegend(doc, legend, t);
      frame(t('title'), t('card.none.title'), [h('p', { class: 'card__body', text: t('card.none.body') }), h('div', { class: 'acard__row' }, [practise()]), legend]);
    },
    /** @param {string} id @param {{ nodes: Map, edges: Map }} fog */
    node(id, fog) {
      const m = cardModel(atlas, id, fog, { lang, theme: cx.theme(), keepLang: cx.keepLang });
      if (!m) return;
      sheet = 'open';
      cx.peek?.(m.picture);
      frame(kindWord(ix.node(id), t), m.title, [
        pictureOf(m),
        m.claim ? h('p', { class: 'acard__claim', text: m.claim }) : null,
        stateLine(m),
        h('div', { class: 'acard__row' }, [
          m.deeper ? h('button', { class: 'tool', type: 'button', text: t('card.deeper'), data: { act: 'deeper' }, on: { click: () => cx.go(m.deeper.zoom, m.deeper.id) } }) : null,
          m.href ? h('a', { class: 'acard__link', href: m.href, text: t('card.lesson'), data: { act: 'lesson' } }) : null,
          m.capstone ? h('a', { class: 'acard__link', href: m.capstone, text: t('card.capstone'), data: { act: 'capstone' } }) : null,
          h('button', { class: 'tool', type: 'button', text: t('card.close'), data: { act: 'close' }, on: { click: cx.close } }),
        ]),
        m.edges.length ? h('h3', { class: 'acard__h', text: t('card.edges') }) : null,
        m.edges.length ? h('ul', { class: 'acard__list' }, m.edges.map((e) => h('li', {}, [h('button', { type: 'button', text: e.text, on: { click: () => cx.openEdge(e.id) } })]))) : null,
        m.quiet ? h('p', { class: 'acard__quiet aquiet', text: m.quiet === 1 ? t('map.quiet.one') : t('map.quiet').replace('{n}', String(m.quiet)) }) : null,
        m.details.length ? h('h3', { class: 'acard__h', text: t('card.details') }) : null,
        m.details.length ? h('ul', { class: 'acard__list' }, m.details.map((d) => h('li', { text: d }))) : null,
      ]);
    },
    /** @param {string} id @param {{ nodes: Map, edges: Map }} fog */
    edge(id, fog) {
      const m = edgeCardModel(atlas, id, fog, { lang });
      if (!m) return;
      sheet = 'open';
      cx.peek?.(null);
      frame(t('card.edge'), m.phrase || typeWord(ix.edge(id).type, lang), [
        h('p', { class: 'acard__claim', text: m.sentence }),
        h('p', { class: 'acard__state' }, [edgeSwatch(doc, m.produced), m.produced ? t('card.edge.produced') : t('card.edge.dashed')]),
        h('h3', { class: 'acard__h', text: t('card.edge.claims') }),
        h('ul', { class: 'acard__list' }, m.claims.map((c) => h('li', { text: c }))),
        m.quote ? h('h3', { class: 'acard__h', text: t('card.edge.quote') }) : null,
        m.quote ? h('blockquote', { class: 'acard__quote', text: m.quote }) : null,
        m.own ? h('p', { class: 'acard__note', text: t('card.edge.own') }) : null,
        h('div', { class: 'acard__row' }, [
          ...m.ends.map((end) => h('button', { class: 'tool', type: 'button', text: end.title, on: { click: () => cx.go(end.zoom, end.id) } })),
          h('button', { class: 'tool', type: 'button', text: t('card.close'), data: { act: 'close' }, on: { click: cx.close } }),
        ]),
      ]);
    },
    /** A card made by someone else (a task): eyebrow, title and a body of nodes. */
    custom(eyebrow, title, body) { sheet = 'open'; cx.peek?.(null); frame(eyebrow, title, body); },
  });
}

/** The legend: the five states, a lapse, and the two kinds of edge. */
export function fillLegend(doc, host, t) {
  const h = maker(doc);
  host.replaceChildren(
    ...['unknown', 'sighted', 'met', 'shown', 'secure'].map((s) => h('li', { data: { legend: s } }, [stateSwatch(doc, s), t(`state.${s}`)])),
    h('li', { data: { legend: 'lapsed' } }, [stateSwatch(doc, 'shown', true), t('state.lapsed')]),
    h('li', { data: { legend: 'dashed' } }, [edgeSwatch(doc, false), t('legend.dashed')]),
    h('li', { data: { legend: 'produced' } }, [edgeSwatch(doc, true), t('legend.produced')]),
  );
}
