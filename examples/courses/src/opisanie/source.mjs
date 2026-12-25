// The SourceDoc (mu-source/1) of the Russian sample "Описание данных": four slides of a deck, written
// for this sample as the Russian counterpart of the first section of the English deck-sections fixture.
// It exists so that the Russian words of a lesson and its scene can be checked in a browser.

const B = (i, loc, kind, text, extra = {}) => ({ i, loc, kind, text, size: kind === 'title' ? 1.38 : 1, bold: false, level: 0, y: kind === 'title' ? 0.04 : 0.233, hidden: false, ...extra });

const blocks = [
  B(0, 1, 'title', 'Статистика для начинающих', { y: 0.311 }),
  B(1, 1, 'para', 'Первое знакомство с рассуждениями на основе данных', { y: 0.567 }),
  B(2, 2, 'title', 'Описание данных', { size: 1.25, bold: true, y: 0.643 }),
  B(3, 2, 'para', 'Сводки центра и разброса', { size: 0.63, y: 0.424 }),
  B(4, 3, 'title', 'Среднее и медиана'),
  B(5, 3, 'list', 'Среднее — это сумма значений, делённая на их количество'),
  B(6, 3, 'list', 'Медиана — это значение посередине, когда данные упорядочены'),
  B(7, 3, 'list', 'Половина значений лежит ниже медианы', { size: 0.88, level: 1 }),
  B(8, 3, 'list', 'Оба показателя описывают центр распределения'),
  B(9, 3, 'note', 'Спросите у класса, сколько минут у каждого занимает дорога, и посчитайте оба показателя на доске.', { y: 1 }),
  B(10, 4, 'title', 'Среднее и медиана (продолжение)'),
  B(11, 4, 'list', 'Одно крайнее значение тянет среднее к себе'),
  B(12, 4, 'list', 'Медиана почти не сдвигается, когда добавляется выброс'),
  B(13, 4, 'list', 'Доходы распределены неравномерно, поэтому сообщают медианный доход'),
  B(14, 4, 'list', 'Для симметричных данных среднее и медиана совпадают'),
];

export default {
  format: 'mu-source/1', name: 'opisanie-dannyh.pptx', kind: 'pptx', hash: '6d750a1e5c2b9f03', lang: 'ru', unit: 'slide', count: 4,
  outline: [], sections: [{ title: 'Описание данных', fromLoc: 2 }], meta: { title: 'Статистика для начинающих: описание данных' }, warnings: [],
  slides: [1, 2, 3, 4].map((loc) => ({ loc, layout: loc === 1 ? 'title' : loc === 2 ? 'secHead' : 'obj', hidden: false, titleFrom: 'placeholder', pictures: 0 })),
  blocks,
};
