// The rhodium probe's words on the picture, in the readout and in the notes, in English and Russian. The probe's own page is
// English (these English texts are the ones it always had); the embed mode (?embed=1&lang=ru) reads the Russian ones.
const en = {
  'view.whole': 'Whole cation', 'view.coord': 'Coordination', 'view.face': 'Bound face',
  'tag.rh': 'Rh(I)', 'tag.p1': 'P1 of DIPAMP', 'tag.p2': 'P2 of DIPAMP', 'tag.cc': 'C=C of the enamide (η²)', 'tag.o': 'amide oxygen O3',
  'tag.face': '{atom} ({pos}): {face} face toward Rh',
  'tag.faceNote': 'H₂ adds from Rh to this face: (R) at C1. Major or minor diastereomer: not stated in the file',
  'part.Rh': 'Rhodium(I)', 'part.DIPAMP': '(R,R)-DIPAMP', 'part.MAC': 'MAC, the enamide substrate', 'part.BF4': 'BF₄⁻ counter-ion', 'part.iPrOH': '2-propanol (lattice solvent)',
  'part.selected': '{label} (selected)',
  'ro.head': 'Measured from the file', 'ro.mid': 'Rh–(C=C midpoint)', 'ro.bite': 'P1–Rh–P2 (bite)', 'ro.twist': 'P1–Rh–P2 plane to C=C–Rh–O3 plane',
  'note.diagram': 'Diagram, textbook: every atom and bond where the file has it. Sticks of one even width, each half in its atom\'s element ink (oxygen madder, nitrogen indigo, phosphorus sap green; carbon in the part\'s colour); the bound C=C and the two C=O as double sticks; aromatic rings as a flat hexagon with an inner circle; the four bonds to rhodium dashed, the C=C one ending on the bond\'s midpoint (the η² mark). Hydrogens are left out except the amide N–H and the vinyl C–H.',
  'note.real': 'Real layer: COD {entry} (public domain), every atom of the cation as a van der Waals sphere (radii: {radii}; Rh {rh} nm, P {p}, C {c}, N {n}, O {o}, H {h}). The hydrogens are not measured: the file places them geometrically (riding, "calc").',
  'note.letters': 'Letters: the discs for Rh, both P and the bound oxygen are drawn through the structure, so they show even where a ring stands in front of them; every other letter is hidden by what is in front of it.',
  'note.colour': 'Colour tells parts apart and carries no chemistry: rhodium dark grey, DIPAMP verdigris, the substrate MAC ochre; BF₄⁻ and the lattice 2-propanol grey (hidden unless asked for).',
  'note.coord': 'Coordination: Rh binds both P of DIPAMP, the C=C of the enamide and its amide oxygen O3, a chelated, roughly square-planar complex. The square is twisted: the P–Rh–P plane and the (C=C midpoint)–Rh–O plane meet at {twist}°; P2 and the C=C midpoint lie {p2} and {cc} nm below the best plane.',
  'note.face': 'Face: seen from rhodium, the alpha carbon C1 shows its si face (priorities N1 > C11 (ester) > C2) and C2 its re face (C1 > C3 (phenyl) > H). CIP ranks computed from the file\'s connectivity, decided at the first or second sphere. Delivering both hydrogens from rhodium to this face would give the (R) centre at C1. Whether this crystal is the major or the minor diastereomer of the substrate complex is not stated in the file. DIPAMP and Rh are faded.',
};
const ru = {
  'view.whole': 'Весь катион', 'view.coord': 'Координация', 'view.face': 'Связанная грань',
  'tag.rh': 'Rh(I)', 'tag.p1': 'P1 DIPAMP', 'tag.p2': 'P2 DIPAMP', 'tag.cc': 'C=C енамида (η²)', 'tag.o': 'амидный кислород O3',
  'tag.face': '{atom} ({pos}): {face}-грань к Rh',
  'tag.faceNote': 'H₂ присоединяется от Rh к этой грани: (R) у C1. Основной или минорный диастереомер — в файле не указано',
  'part.Rh': 'Родий(I)', 'part.DIPAMP': '(R,R)-DIPAMP', 'part.MAC': 'MAC, енамидный субстрат', 'part.BF4': 'противоион BF₄⁻', 'part.iPrOH': '2-пропанол (растворитель в решётке)',
  'part.selected': '{label} (выбрано)',
  'ro.head': 'Измерено по файлу', 'ro.mid': 'Rh–(середина C=C)', 'ro.bite': 'P1–Rh–P2 (угол хелата)', 'ro.twist': 'плоскость P1–Rh–P2 к плоскости C=C–Rh–O3',
  'note.diagram': 'Схема, как в учебнике: каждый атом и каждая связь там, где они в файле. Стержни одной толщины, каждая половина — цветом своего элемента (кислород — краплак, азот — индиго, фосфор — травяная зелень; углерод — цветом части); связанная C=C и две C=O — двойными стержнями; ароматические кольца — плоским шестиугольником с кругом внутри; четыре связи с родием — пунктиром, связь с C=C кончается на середине связи (знак η²). Водороды не показаны, кроме амидного N–H и винильного C–H.',
  'note.real': 'Реальный слой: COD {entry} (общественное достояние), каждый атом катиона — ван-дер-ваальсовой сферой (радиусы: {radii}; Rh {rh} нм, P {p}, C {c}, N {n}, O {o}, H {h}). Водороды не измерены: файл ставит их геометрически (riding, «calc»).',
  'note.letters': 'Буквы: кружки для Rh, обоих P и связанного кислорода видны сквозь структуру, даже там, где перед ними стоит кольцо; остальные буквы скрываются тем, что перед ними.',
  'note.colour': 'Цвет различает части и не несёт химии: родий — тёмно-серый, DIPAMP — ярь-медянка, субстрат MAC — охра; BF₄⁻ и 2-пропанол из решётки — серые (скрыты, пока их не попросят).',
  'note.coord': 'Координация: Rh связывает оба P лиганда DIPAMP, C=C енамида и его амидный кислород O3 — хелатный, примерно плоско-квадратный комплекс. Квадрат скручен: плоскость P–Rh–P и плоскость (середина C=C)–Rh–O пересекаются под углом {twist}°; P2 и середина C=C лежат на {p2} и {cc} нм ниже наилучшей плоскости.',
  'note.face': 'Грань: если смотреть со стороны родия, альфа-углерод C1 обращён si-гранью (старшинство N1 > C11 (эфир) > C2), а C2 — re-гранью (C1 > C3 (фенил) > H). Старшинство по CIP вычислено по связности из файла, решено на первой или второй сфере. Перенос обоих водородов от родия на эту грань дал бы (R)-центр у C1. Основной это или минорный диастереомер комплекса с субстратом, в файле не указано. DIPAMP и Rh приглушены.',
};
const TABLES = { en, ru };

/** @param {'en'|'ru'} lang @returns {(key: string, vars?: Record<string, string|number>) => string} the language's text, else the English */
export function probeWords(lang) {
  const own = TABLES[lang] ?? en;
  return (key, vars = {}) => String(Object.hasOwn(own, key) ? own[key] : en[key] ?? key).replace(/\{(\w+)\}/g, (w, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : w));
}
