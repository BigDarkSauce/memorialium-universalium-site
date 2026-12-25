// The scene of «Описание данных»: the commuters on a beam of Statistics c1.u1, in Russian. Every word
// the learner reads on the stage (actor names, quantity labels, callouts, the card) is Russian, so the
// room's Russian scene words can be checked in a browser.

import { actor, qty, rvar, beat, add, point, run, set, scene, card } from '../scene-lib.mjs';

const describing = scene('poezdki-na-balke', 'Пять поездок на балке: среднее — там, где она в равновесии',
  card(
    'Пять человек стоят на балке, каждый на расстоянии, равном его дороге в минутах. Балка уравновешена, только когда опора стоит под средним.',
    'Один человек уезжает далеко. Какой центр следует за ним, а какой остаётся?',
    'deterministic',
    {
      assumptions: ['Все весят одинаково, поэтому каждая дорога тянет балку пропорционально своему расстоянию от опоры.', 'Балка подвешена за опору, так что её собственный вес не помогает ни одной стороне. Метр балки — пятьдесят минут.'],
      simplifications: ['Люди нарисованы рядом, а не на настоящих расстояниях; моменты считаются по настоящим расстояниям.', 'Медиана берётся из упорядоченных значений, а не с балки.'],
      establishes: ['Точка равновесия пятерых — их среднее.', 'Если отодвинуть самого дальнего, точка равновесия уходит за ним, а средний по порядку остаётся на месте.'],
      cannot: ['Сказать, какой центр правильно сообщать: это зависит от вопроса.'],
    },
  ), 'desk', {
    actors: [
      actor('beam', 'Балка, размеченная в минутах', 'lever', 'centre', 'subject', { variant: 'beam', size: 2 }),
      actor('c1', 'Дорога 10 минут', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.8, tone: 'b' }),
      actor('c2', 'Дорога 20 минут', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.8, tone: 'b' }),
      actor('c3', 'Дорога 25 минут', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.8, tone: 'c' }),
      actor('c4', 'Дорога 30 минут', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.8, tone: 'b' }),
      actor('c5', 'Пятый человек', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.8, tone: 'a' }),
      actor('dial', 'Среднее', 'meter', 'right', 'gauge', { variant: 'ammeter', label: 'мин', size: 1.6 }),
    ],
    quantities: [
      qty('tilt', 'Наклон балки', 'рад', 'beam', 'angle', { span: [-0.35, 0.35] }),
      qty('people', 'Людей', '', 'beam', 'tag', { expr: '5' }),
      qty('mean', 'Среднее', 'мин', 'dial', 'dial', { expr: '(10 + 20 + 25 + 30 + far) / people', span: [0, 60] }),
      qty('total', 'Сумма дорог', 'мин', 'dial', 'tag', { expr: '10 + 20 + 25 + 30 + far' }),
      qty('median', 'Медиана', 'мин', 'c3', 'tag', { expr: 'clamp(far, 20, 25)' }),
      qty('fifth', 'Пятая дорога', 'мин', 'c5', 'tag', { expr: 'far' }),
      qty('fulcrum', 'Опора под отметкой', 'мин', 'beam', 'tag', { expr: 'pivot' }),
    ],
    rule: {
      kernel: 'statics',
      wire: { beam: 'beam', loads: ['c1', 'c2', 'c3', 'c4', 'c5'] },
      net: { mode: 'lever' },
      params: {
        'beam.m': 1, 'beam.len': 8, sag: 0.3, damp: 3,
        'c1.m': 1, 'c2.m': 1, 'c3.m': 1, 'c4.m': 1, 'c5.m': 1,
        'c1.x': '(10 - pivot) / 50', 'c2.x': '(20 - pivot) / 50', 'c3.x': '(25 - pivot) / 50', 'c4.x': '(30 - pivot) / 50', 'c5.x': '(far - pivot) / 50',
      },
      vars: {
        far: rvar('real', 30, 180, 40, 'Пятая дорога', { unit: 'мин' }),
        pivot: rvar('real', 10, 60, 25, 'Где стоит опора', { unit: 'мин' }),
      },
    },
    steps: [
      beat('s1', 'establish', null, ['beam', 'Пять дорог на одной балке'], [add(['beam', 'c1', 'c2', 'c3', 'c4', 'c5'], 'left-right')]),
      beat('s2', 'medium', ['beam', 'dial'], ['dial', 'Среднее: точка равновесия'], [add('dial'), point(['dial', 'c3']), run('beam')], { run: { for: 2 } }),
      beat('s3', 'medium', ['beam', 'c5'], ['c5', 'Один человек уезжает'], [set('c5', { far: 180 }), run('beam')], { run: { until: 'tips', for: 20 } }),
      beat('s4', 'push', ['beam', 'dial'], ['dial', 'Среднее тянется следом'], [set('beam', { pivot: 53 }), run('beam')], { run: { for: 8 } }),
      // ученику передают опору: последний кадр показывает балку, под которой она стоит, и прибор, который читает равновесие
      beat('s5', 'handover', ['beam', 'dial'], ['beam', 'Равновесие на 53, там никого'], [point('beam')]),
    ],
  });

export default { 'c1.u1': describing };
