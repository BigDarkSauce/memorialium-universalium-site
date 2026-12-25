/**
 * Pattern A7, file 4: CONTRACT. What the model represents, assumes, omits and cannot show (MASTER_PROMPT
 * 7.2), generated from the lesson's sampling model, plus what this pattern's picture itself simplifies. Pure.
 */
import { contractOf } from '../../core/lesson2/index.js';

const PICTURE = Object.freeze({
  en: Object.freeze([
    'Dots that share a value are stacked; the height of a stack is a count, not a measurement.',
    'A sample dot and the population dot it came from are the same member, drawn twice.',
    'The pile shows only as many means as have been drawn; a different seed gives a different pile.',
    'A pile\'s columns are as wide as it takes for the tallest to hold about 24 means, so wider for small samples; a column wide enough holds its dots side by side.',
    'On a narrow screen the population over a pile is drawn as bars, and tall columns of means overlap: the sheet says so in both cases.',
  ]),
  ru: Object.freeze([
    'Точки с одинаковым значением сложены столбиком; высота столбика — число точек, а не измерение.',
    'Точка в выборке и точка совокупности, из которой она взята, — один и тот же элемент, показанный дважды.',
    'Холм показывает столько средних, сколько отобрано выборок; при другом зерне генератора холм будет другим.',
    'Ширина столбиков холма выбрана так, чтобы в самом высоком было около 24 средних, поэтому для малых выборок они шире; в широком столбике точки стоят рядом.',
    'На узком экране совокупность над холмом показана столбиками, а высокие столбики средних сливаются: об этом сказано на самом рисунке.',
  ]),
});

/**
 * @param {object} lesson a mu-lesson/2 lesson whose model is mu-sample/1 @param {object} compiled from compile()
 * @returns {object} the fields of lesson2's contractOf (with the computed checks and bias), plus `picture` and `roles`
 */
export function contractFor(lesson, compiled, lang = 'en') {
  return { ...contractOf(lesson, lang), picture: [...(PICTURE[lang] ?? PICTURE.en)], roles: [...compiled.roles.all] };
}
