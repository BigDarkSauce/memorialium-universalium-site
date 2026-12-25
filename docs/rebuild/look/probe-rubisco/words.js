// The Rubisco probe's words on the picture and in the notes, in English and Russian. The probe's own page is English
// (these English texts are the ones it always had); the embed mode (?embed=1&lang=ru) reads the Russian ones.
const en = {
  'view.whole': 'Whole complex', 'view.top': 'Along the fourfold axis', 'view.site': 'Active site',
  'part.large': 'Large subunit (RbcL)', 'part.small': 'Small subunit (RbcS)',
  'site.mg': 'Mg²⁺', 'site.kcx': 'Lys201 (carbamylated)', 'site.cap': '2-CABP (bound analogue)',
  'site.note': 'RuBP binds here; CO₂ or O₂ adds to it at this site',
  'site.one': 'active site ({key})', 'site.ofEight': 'active site (1 of 8)',
  'note.textbook': 'Diagram, textbook: authored shapes placed and sized from the structure. Large subunit: the N-terminal domain (residues up to {split}) as one rounded body on its atoms\' principal axes; the C-terminal (β/α)8 barrel as the textbook ring of eight straight strands inside eight straight helices, each at the angle, height and length of its own SHEET or HELIX record, both rings at their mean measured radius. Small subunit: one rounded body. Schematic, not the outline of the atoms; the barrel\'s inside is drawn open, in the protein it is packed.',
  'note.real': 'Real layer: PDB {entry} (CC0), {atoms} heavy atoms: the file\'s half of the L8S8 complex and its copy by the file\'s BIOMT twofold. Water is left out. Spinach Rubisco; the lesson\'s paper used tobacco.',
  'note.colour': 'Colour tells parts apart and carries no chemistry: each L2 dimer has one ink in two tones, neighbouring dimers alternate verdigris and indigo; the small subunits share ochre.',
  'note.marks': 'Active-site marks (Mg²⁺ sphere, carbamylated Lys201 stick, bound 2-CABP stick with its two phosphates) are at the file\'s atom positions, enlarged, and shown through the structure. 2-CABP is an analogue of the carboxylation intermediate, bound where RuBP binds; RuBP itself is not in this file.',
  'note.site': 'Active site of chain {site}: its barrel carries the Mg²⁺ and Lys201; the N-terminal domain of its partner chain {partner} closes over it. The other fourteen chains are faded.',
};
const ru = {
  'view.whole': 'Весь комплекс', 'view.top': 'По оси 4-го порядка', 'view.site': 'Активный центр',
  'part.large': 'Большая субъединица (RbcL)', 'part.small': 'Малая субъединица (RbcS)',
  'site.mg': 'Mg²⁺', 'site.kcx': 'Lys201 (карбамилированный)', 'site.cap': '2-CABP (связанный аналог)',
  'site.note': 'здесь связывается RuBP; к нему присоединяется CO₂ или O₂',
  'site.one': 'активный центр ({key})', 'site.ofEight': 'активный центр (1 из 8)',
  'note.textbook': 'Схема, как в учебнике: нарисованные фигуры, размещённые и подогнанные по размеру по структуре. Большая субъединица: N-концевой домен (остатки до {split}) — одно скруглённое тело по главным осям его атомов; C-концевой (β/α)8-бочонок — учебное кольцо из восьми прямых тяжей внутри восьми прямых спиралей, каждая под углом, на высоте и длины своей записи SHEET или HELIX, оба кольца на среднем измеренном радиусе. Малая субъединица: одно скруглённое тело. Это схема, а не контур атомов; внутренность бочонка нарисована открытой, в белке она плотно заполнена.',
  'note.real': 'Реальный слой: PDB {entry} (CC0), {atoms} тяжёлых атомов: половина комплекса L8S8 из файла и её копия по оси второго порядка BIOMT из того же файла. Вода не показана. Рубиско шпината; в статье урока — табак.',
  'note.colour': 'Цвет различает части и не несёт химии: у каждого димера L2 одна краска в двух тонах, соседние димеры чередуются (ярь-медянка и индиго); малые субъединицы — охра.',
  'note.marks': 'Метки активного центра (сфера Mg²⁺, стержень карбамилированного Lys201, стержень связанного 2-CABP с двумя фосфатами) стоят в позициях атомов из файла, увеличены и видны сквозь структуру. 2-CABP — аналог интермедиата карбоксилирования, связанный там, где связывается RuBP; самого RuBP в этом файле нет.',
  'note.site': 'Активный центр цепи {site}: её бочонок несёт Mg²⁺ и Lys201; N-концевой домен партнёрской цепи {partner} закрывает его сверху. Остальные четырнадцать цепей приглушены.',
};
const TABLES = { en, ru };

/** @param {'en'|'ru'} lang @returns {(key: string, vars?: Record<string, string|number>) => string} the language's text, else the English */
export function probeWords(lang) {
  const own = TABLES[lang] ?? en;
  return (key, vars = {}) => String(Object.hasOwn(own, key) ? own[key] : en[key] ?? key).replace(/\{(\w+)\}/g, (w, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : w));
}
