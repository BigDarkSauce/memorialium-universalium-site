/**
 * The one table of words the lesson room's chrome is written with: everything the rail and the
 * stage's own controls say around a step (the lesson's sentences come from the lesson). A lesson is
 * read in the language of its document, so the chrome follows `source.lang`: English and Russian
 * are filled in; any other language (el, zh, ja, ...) falls back to English, key by key.
 *
 * Pure: no DOM. An entry is a string, or a function of the values it is built from.
 * The table also holds the transport, the lower fixtures of the rail, the cost line, and the
 * headings of the map, the library, the importer and the settings. The map follows its course's
 * document; the library, the importer and the settings have no document and follow the browser's
 * language (uiStrings). It also holds the map's own sentences, the gists under the margin's notes,
 * the headings of the text version, the stage's refusals, and (plateWords) the words a plate is
 * engraved with, which the room hands to js/plate through ctx. Still English only: what the
 * margin's panels hold when open, the bench's own controls, the importer's and the settings' body
 * text, and the checker's findings (worded in js/core).
 */

const en = {
  // phase strip
  'phases.label': 'Phases of this lesson',
  'phases.absent': (phase) => `This lesson has no ${phase} step`,
  'phases.goto': (phase) => `Go to ${phase}`,
  'step.reveals': (what) => ` · reveals ${what}`,
  'reveal.rule': 'the rule', 'reveal.surprise': 'a surprise', 'reveal.boundary': 'where it stops holding', 'reveal.explain': 'the explanation', 'reveal.transfer': 'the same idea elsewhere',
  // the opening question
  'hook.puzzle': 'A puzzle', 'hook.paradox': 'A paradox', 'hook.stakes': 'What is at stake', 'hook.gap': 'A gap', 'hook.other': 'The hook',
  'hook.paid': 'This settles the opening. ',
  // room fixtures, by grammar
  'lectern.inquiry': 'Prediction lectern', 'lectern.debate': 'Your side, before the argument', 'lectern.construction': 'Call it before you build', 'lectern.proof': 'Conjecture', 'lectern.narrative': 'What happened next?',
  'wall.inquiry': 'The question', 'wall.debate': 'The motion', 'wall.construction': 'The commission', 'wall.proof': 'To be shown', 'wall.narrative': 'The account',
  // asks
  'options.label': 'Options',
  'confidence.label': 'How sure are you?',
  'confidence.guess': 'Guess', 'confidence.fairly-sure': 'Fairly sure', 'confidence.certain': 'Certain',
  'confidently.guess': 'as a guess', 'confidently.fairly-sure': 'fairly sure', 'confidently.certain': 'with certainty',
  'predict.commit': 'Commit',
  'predict.skip': 'Skip, and note it in the ledger',
  'predict.committed': (how) => `Committed ${how}. The answer comes with the next reveal.`,
  'predict.skipped': 'Skipped, and noted in the ledger. The reveal is open.',
  'explain.kept': 'Your words are kept in the ledger and are not graded. Compare them with these:',
  'explain.label': 'Your explanation', 'explain.placeholder': 'In your own words…', 'explain.keep': 'Keep my explanation',
  'check.right': 'Right.',
  'check.wrong': 'Not this time: the marked option is the one that holds, and each line says why.',
  'check.answer': 'Answer', 'check.answerTransfer': 'Answer the transfer question',
  'check.skippedEarlier': 'You skipped this question earlier; it is still open if you want it.',
  // the verdict on a prediction
  'verdict.head': 'Your prediction',
  'verdict.said': (text, how, holds) => `You predicted “${text}” ${how}. ${holds ? 'It holds.' : 'It does not hold.'}`,
  'verdict.skipped': 'You skipped the prediction. This is how it comes out:',
  // the gate in front of a reveal
  'gate.head': 'A prediction comes first',
  'gate.say': (title) => `This step reveals something. Before you see it, say what you expect in “${title}”.`,
  'gate.go': 'Go to the prediction', 'gate.skip': 'Skip it, and note that in the ledger',
  // contrast
  'contrast.tempting': 'It is tempting to think', 'contrast.model': 'What the model shows',
  'compare.side': 'Both', 'compare.misconception': 'The misconception', 'compare.corrected': 'Corrected',
  // fold
  'fold.more': 'More', 'fold.moreCited': (n) => `More, and where this comes from (${n})`,
  'prov.outside': 'outside record', 'prov.author': 'author’s synthesis',
  // the way on
  'way.label': 'Steps', 'way.back': 'Back', 'way.next': 'Next', 'way.skipAsk': 'Skip this question', 'way.replay': 'Replay',
  'way.onward': (title) => `On to ${title}`, 'way.map': 'Return to the map', 'way.watch': 'Watch it through, or move on.',
  'dismiss': 'Dismiss',
  // the room's head and the margin's notes
  'room.back': '← Map', 'room.steps': 'Steps', 'room.rail': 'The step', 'room.count': (i, n) => `${i} / ${n}`,
  'room.stepLink': (i, title) => `Step ${i}: ${title}`,
  'room.inquiry': 'Observatory', 'room.debate': 'Disputation hall', 'room.construction': 'Workshop', 'room.proof': 'Proof room', 'room.narrative': 'Archive',
  'margin.label': 'Sources, what this shows, and the ledger',
  'margin.epistemic': 'What this shows', 'margin.sources': 'Sources', 'margin.ledger': 'Ledger', 'margin.fold': 'Fold the margin',
  // pop-out
  'pop.notOffered': 'The 2D to 3D pop-out is not offered here.',
  'pop.waits': 'A prediction is open on this step, so the model stays flat for now. Commit or skip the prediction and the pop-out you asked for is raised, or you are told why it cannot be',
  // a contrast: one state at a time, or both stacked
  'compare.tabs': 'Which state the stage shows', 'compare.key': 'or press C',
  'compare.say.misconception': 'Compare: the misconception alone (press for the corrected one)', 'compare.say.corrected': 'Compare: the corrected one alone (press for both)',
  'compare.say.side': 'Compare: both states, one above the other (press for the misconception alone)',
  'compare.say.canon': 'Compare: showing the canonical chain (press for your values)', 'compare.say.yours': 'Compare: your values against the canonical chain',
  'pair.first': '1 of 2 · scroll down for the other ↓', 'pair.second': '2 of 2', 'pair.scroll': 'The two states, one above the other: scroll to compare',
  'stage.modes': 'What the stage shows',
  // the transport under the stage
  'transport.label': 'Playback', 'transport.reset': 'Reset this step', 'transport.back': 'Step back', 'transport.play': 'Play', 'transport.pause': 'Pause', 'transport.replay': 'Replay',
  'transport.forward': 'Step forward', 'transport.scrub': 'Scrub through this step', 'transport.compare': 'Compare', 'transport.pop': 'From the flat plate to the scene in three dimensions',
  // the lower fixtures of the rail
  'fix.variables': 'Variables', 'fix.asSet': 'as the step sets them', 'fix.canonical': 'Return to the canonical chain',
  'fix.branches': 'Branches', 'fix.branchHint': 'A branch is a set of values worth coming back to.', 'fix.branchPlaceholder': 'e.g. long string, small swing', 'fix.branchName': 'Name this branch',
  'fix.branchSave': 'Save as a branch', 'fix.branchRemove': (name) => `Remove the branch ${name}`, 'fix.remove': 'remove',
  'fix.selected': 'Selected', 'fix.clear': 'Clear', 'fix.notPart': (id) => `“${id}” is not part of this instrument.`, 'fix.noClaim': 'No claim is linked to this yet.',
  'fix.yourNote': 'Your note. ', 'fix.yourNoteOn': (note) => ` Your note: ${note}`, 'fix.unlink': 'Unlink',
  'fix.hint': 'Select anything on the plate to see its note, its sources, and to link it to a claim.',
  'fix.linkClaim': 'Link to a claim', 'fix.noClaimOption': 'no claim, a note only', 'fix.noteLabel': 'Your note', 'fix.notePlaceholder': 'A note of your own…', 'fix.linkSave': 'Link, or keep the note',
  // what a lesson cost
  'cost.cache': 'Taken from the cache: no tokens spent.',
  'cost.draft': (how) => `Drafted without a model${how ? ` (${how})` : ''}: no tokens spent.`,
  'cost.authored': (how, read, written, requests, price) => `Authored${how ? ` by ${how}` : ''}: ${read} tokens read, ${written} written${requests ? ` in ${requests} request${requests === '1' ? '' : 's'}` : ''}; ${price}.`,
  'cost.about': (sum) => `about $${sum}`, 'cost.free': 'no charge (a free tier, or a model on this computer)', 'cost.unknown': 'cost unknown (no price is listed for this model)',
  'cost.worst': (most, each, mixed) => ` At worst ${most} tokens could have been written: each request was sent with an output limit of ${mixed ? 'up to ' : ''}${each} tokens (the answer’s limit, plus room for thinking on a model that cannot switch it off).`,
  // headings of the map, the library, the importer and the settings
  'map.library': '← Library', 'map.kicker': 'Course map', 'map.contents': 'Contents', 'map.key': 'Key', 'map.route': 'route travelled', 'map.capstone': 'Capstone', 'map.plate': 'Tab. II',
  'map.no': 'No.', 'map.unit': 'Unit', 'map.state': 'State', 'map.lesson': 'Lesson', 'map.inDocument': 'In the document',
  'map.missing': 'No such volume',
  'state.untouched': 'untouched', 'state.predicted': 'predicted', 'state.revealed': 'revealed', 'state.boundary-seen': 'boundary seen', 'state.transfer-passed': 'transfer passed',
  'hub.kicker': 'Library', 'hub.title': 'The table of volumes', 'hub.untitled': 'Untitled',
  'import.title': 'Add a document', 'import.close': 'Close',
  'settings.title': 'Settings', 'settings.kicker': 'Settings', 'settings.engine': 'Who authors the lessons', 'settings.look': 'Light and motion', 'settings.storage': 'What is kept, and where',
  'settings.theme': 'Theme', 'settings.motion': 'Motion', 'settings.quality': 'Rendering quality',
  // the map's own sentences
  'map.lede': (units, chapters, count, slides, revealed, aside) => `${enCount(units, 'unit')} in ${enCount(chapters, 'chapter')}, read from ${enCount(count, slides ? 'slide' : 'page')}. ${revealed} revealed.${aside ? ` ${enCount(aside, 'part')} of the document ${aside === 1 ? 'is' : 'are'} front or back matter and not taught (listed in the contents below).` : ''}`,
  'map.begin': (title) => `Begin with “${title}”`, 'map.continue': (title) => `Continue with “${title}”`,
  'map.lessonReady': 'lesson ready', 'map.drafted': 'drafted on opening',
  'map.capstoneTitle': 'The whole course as one machine', 'map.capstoneFallback': 'Capstone', 'map.unitN': (n) => `Unit ${n}`,
  'map.notAuthored': ', not yet authored', 'map.draftedWhenOpened': '; its lesson is drafted when you open it',
  'map.aria': (title, stations) => `Map of ${title}: ${enCount(stations, 'station')} along one route`,
  'untaught.short': 'not taught: front or back matter', 'untaught.head': 'This part of the document is not taught as a lesson.',
  'untaught.body': 'It is front or back matter (a title page, an agenda, a reference list, acknowledgements): it stays in the document and can be cited, but there is nothing in it to predict, inspect or explain.',
  'unit.p': 'p.', 'unit.sl': 'sl.', 'unit.page': 'page', 'unit.slide': 'slide',
  // the gists under the margin's three notes
  'gist.cannot': (what) => `cannot show: ${what}`,
  'gist.outside': (n) => `${enCount(n, 'claim')} from outside records`, 'gist.lookedUp': (n) => `${enCount(n, 'outside record')} looked up`,
  'gist.author': 'The author’s own synthesis', 'gist.noClaims': 'No claims in this lesson',
  'gist.nothing': 'Nothing recorded for this unit yet',
  'gist.predictions': (n) => enCount(n, 'prediction'), 'gist.certainWrong': (n) => `${n} certain and wrong`, 'gist.skipped': (n) => `${n} skipped`, 'gist.branches': (n) => enCount(n, 'branch', 'branches'),
  // the text version of a lesson (read by assistive technology)
  'text.question': 'Question', 'text.step': (i, n, phase, title) => `Step ${i} of ${n}, ${phase}: ${title}`,
  'text.misconception': 'A common misconception', 'text.corrected': 'Corrected', 'text.correct': ' (correct)',
  'text.predict': 'Predict', 'text.transfer': 'Transfer', 'text.explain': 'Explain', 'text.check': 'Check',
  'text.claims': 'Claims and where they come from', 'text.label': 'Text version of this lesson',
  // why the stage cannot do what was asked
  'pop.noWebgl': 'This browser has no WebGL, so plates stay flat.',
  'pop.noScene': 'This lesson has no scene: nothing in it was recognised as a thing that can be modelled, so its plate stays flat.',
  'scene.card': 'Try it', 'scene.pov': 'See it as', 'scene.director': 'The director’s shot', 'scene.turn': 'Your turn',
  // the scene's own controls (js/scene/labels/words.js lists the keys; sceneWords() hands them over)
  'scene.w.scene': 'Scene', 'scene.w.steps': 'Steps', 'scene.w.stepN': (i) => `Step ${i}`,
  'scene.w.back': 'Back', 'scene.w.backTitle': 'Back to the hold before (Shift + .)',
  'scene.w.run': 'Run', 'scene.w.pause': 'Pause', 'scene.w.runTitle': 'Run or pause (Space)',
  'scene.w.step': 'Step', 'scene.w.stepTitle': 'Advance to the next event, then hold (.)',
  'scene.w.tick': 'Tick', 'scene.w.tickTitle': 'Advance one fixed time step (,)',
  'scene.w.see': 'see', 'scene.w.seeFrom': (name) => `See from here: ${name}`,
  'scene.w.seenFrom': (name) => `Seen from: ${name}`,
  'scene.w.seeingAs': (name) => `Seeing as ${name} · drag to look · Esc to leave`,
  'scene.w.yourTurn': (names) => `Your turn: change ${names}`,
  'scene.w.noEvent': (seconds) => `No further event within ${seconds} s`,
  'scene.w.povRefused': (name, why) => `Cannot see as ${name}: ${why}`,
  'scene.w.povNotUp': 'it has not risen from the page yet', 'scene.w.povCrowd': 'it is a crowd, with no one eye', 'scene.w.povWire': 'it is wiring, with no eye',
  'scene.w.povReason': (why) => String(why ?? ''),
  'scene.w.event': (name) => String(name ?? '').replace(/[-_]+/g, ' '),
  'pop.noStage': 'The 3D stage is not available here, so plates stay flat.',
  'pop.refused': 'This instrument cannot be raised into 3D here.', 'pop.threw': 'The 3D pop-out failed to start; the plate stays flat.',
  'stage.fault': 'The instrument could not show part of this step.', 'stage.viewThrew': 'This step’s view could not be applied to the instrument.',
  'stage.benchThrew': 'The assembly bench failed to start, so a schematic is shown instead.',
  'stage.benchWebgl': 'This browser has no WebGL, so the assembly bench is shown as a schematic.', 'stage.benchWebglBody': 'The parts, their order and the questions are all still here.',
  'stage.benchMissing': 'The assembly bench is not available, so a schematic is shown instead.',
  'stage.plateThrew': (kind) => `The plate for this ${kind} failed to draw, so a schematic is shown instead.`,
  'stage.plateMissing': 'The plate renderer is not available, so instruments are shown as plain schematics.',
  'stage.tab': (numeral) => `Tab. ${numeral}`,
};

/** "3 units", "1 unit". */
function enCount(n, one, many = `${one}s`) { return `${n} ${n === 1 ? one : many}`; }

/** A Russian count: 1 урок, 2 урока, 5 уроков (and 11 to 14 уроков, 21 урок). */
export function ruCount(n, one, few, many) {
  const [d, dd] = [Math.abs(n) % 10, Math.abs(n) % 100];
  return `${n} ${d === 1 && dd !== 11 ? one : d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? few : many}`;
}

/** The states a kernel's events name (js/core/scene/registry.js EVENTS), as the scene's caption tag shows them in Russian. */
export const RU_EVENTS = Object.freeze({
  full: 'полно', empty: 'пусто', steady: 'установилось', open: 'цепь разомкнута', short: 'короткое замыкание', lit: 'горит',
  equal: 'поровну', peak: 'пик', half: 'половина', extinct: 'исчезло', mixed: 'перемешано', hit: 'удар', stroke: 'ход',
  extended: 'выдвинуто', returned: 'вернулось', placed: 'на месте', blocked: 'преграда', complete: 'готово', node: 'узел',
  antinode: 'пучность', fire: 'срабатывание', end: 'конец', majority: 'большинство', stable: 'устойчиво', step: 'шаг',
  limiting: 'лимитирует', done: 'готово', balanced: 'равновесие', tips: 'перевес', arrive: 'прибытие', serve: 'обслуживание',
  overflow: 'переполнение', turning: 'вращается', impact: 'удар', period: 'период', apex: 'вершина', flip: 'переворот',
  stands: 'стоит', falls: 'падает', clears: 'рынок уравновешен', shortage: 'дефицит', glut: 'избыток',
});

/** The camera's reasons for a view it did not take (js/scene/camera/pov.js REFUSE), in Russian; keyed by the English it sends. */
export const RU_POV = Object.freeze({
  'it has not risen off the page yet': 'ещё не поднялось со страницы',
  'none of it is drawn now': 'сейчас его нигде не видно',
  'none of it is drawn yet; the view begins when one is': 'его ещё нет; взгляд начнётся, когда оно появится',
  'what it would look at has not risen yet': 'то, на что оно смотрит, ещё не поднялось',
  'nothing is left of what it would look at': 'от того, на что оно смотрит, ничего не осталось',
});

const ru = {
  'phases.label': 'Этапы урока',
  'phases.absent': (phase) => `В этом уроке нет шага «${phase}»`,
  'phases.goto': (phase) => `Перейти к этапу «${phase}»`,
  'step.reveals': (what) => ` · раскрывает ${what}`,
  'reveal.rule': 'правило', 'reveal.surprise': 'неожиданность', 'reveal.boundary': 'границу, за которой это перестаёт быть верным', 'reveal.explain': 'объяснение', 'reveal.transfer': 'ту же идею в другом месте',
  'hook.puzzle': 'Загадка', 'hook.paradox': 'Парадокс', 'hook.stakes': 'Что на кону', 'hook.gap': 'Пробел', 'hook.other': 'Завязка',
  'hook.paid': 'Это отвечает на вопрос, с которого начался урок. ',
  'lectern.inquiry': 'Кафедра прогноза', 'lectern.debate': 'Ваша сторона, до спора', 'lectern.construction': 'Скажите заранее, потом стройте', 'lectern.proof': 'Гипотеза', 'lectern.narrative': 'Что было дальше?',
  'wall.inquiry': 'Вопрос', 'wall.debate': 'Тезис', 'wall.construction': 'Заказ', 'wall.proof': 'Требуется показать', 'wall.narrative': 'Рассказ',
  'options.label': 'Варианты',
  'confidence.label': 'Насколько вы уверены?',
  'confidence.guess': 'Наугад', 'confidence.fairly-sure': 'Скорее уверен', 'confidence.certain': 'Уверен',
  'confidently.guess': 'наугад', 'confidently.fairly-sure': 'с некоторой уверенностью', 'confidently.certain': 'с уверенностью',
  'predict.commit': 'Зафиксировать',
  'predict.skip': 'Пропустить и отметить это в журнале',
  'predict.committed': (how) => `Прогноз зафиксирован ${how}. Ответ будет на следующем шаге с раскрытием.`,
  'predict.skipped': 'Пропущено и отмечено в журнале. Раскрытие открыто.',
  'explain.kept': 'Ваши слова сохранены в журнале и не оцениваются. Сравните их с этими:',
  'explain.label': 'Ваше объяснение', 'explain.placeholder': 'Своими словами…', 'explain.keep': 'Сохранить моё объяснение',
  'check.right': 'Верно.',
  'check.wrong': 'В этот раз нет: отмеченный вариант верен, и у каждой строки сказано почему.',
  'check.answer': 'Ответить', 'check.answerTransfer': 'Ответить на вопрос о переносе',
  'check.skippedEarlier': 'Раньше вы пропустили этот вопрос; он по-прежнему открыт, если захотите ответить.',
  'verdict.head': 'Ваш прогноз',
  'verdict.said': (text, how, holds) => `Вы предсказали «${text}» ${how}. ${holds ? 'Прогноз подтвердился.' : 'Прогноз не подтвердился.'}`,
  'verdict.skipped': 'Вы пропустили прогноз. Вот что получается:',
  'gate.head': 'Сначала прогноз',
  'gate.say': (title) => `Этот шаг что-то раскрывает. Прежде чем смотреть, скажите, чего вы ждёте, на шаге «${title}».`,
  'gate.go': 'К прогнозу', 'gate.skip': 'Пропустить и отметить это в журнале',
  'contrast.tempting': 'Хочется думать, что', 'contrast.model': 'Что показывает модель',
  'compare.side': 'Оба', 'compare.misconception': 'Заблуждение', 'compare.corrected': 'Исправлено',
  'fold.more': 'Подробнее', 'fold.moreCited': (n) => `Подробнее, и откуда это взято (${n})`,
  'prov.outside': 'внешняя запись', 'prov.author': 'обобщение автора урока',
  'way.label': 'Шаги', 'way.back': 'Назад', 'way.next': 'Дальше', 'way.skipAsk': 'Пропустить вопрос', 'way.replay': 'Повторить',
  'way.onward': (title) => `Дальше: ${title}`, 'way.map': 'Вернуться к карте', 'way.watch': 'Досмотрите до конца или идите дальше.',
  'dismiss': 'Скрыть',
  'room.back': '← Карта', 'room.steps': 'Шаги', 'room.rail': 'Шаг', 'room.count': (i, n) => `${i} / ${n}`,
  'room.stepLink': (i, title) => `Шаг ${i}: ${title}`,
  'room.inquiry': 'Обсерватория', 'room.debate': 'Зал диспутов', 'room.construction': 'Мастерская', 'room.proof': 'Комната доказательств', 'room.narrative': 'Архив',
  'margin.label': 'Источники, что здесь показано, и журнал',
  'margin.epistemic': 'Что здесь показано', 'margin.sources': 'Источники', 'margin.ledger': 'Журнал', 'margin.fold': 'Свернуть поля',
  'pop.notOffered': 'Переход из 2D в 3D здесь не предлагается.',
  'pop.waits': 'На этом шаге открыт прогноз, поэтому модель пока остаётся плоской. Зафиксируйте или пропустите прогноз: тогда модель будет поднята, как вы просили, или будет сказано, почему это невозможно',
  'compare.tabs': 'Какое состояние показано', 'compare.key': 'или клавиша C',
  'compare.say.misconception': 'Сравнение: показано только заблуждение (нажмите, чтобы увидеть исправленное)', 'compare.say.corrected': 'Сравнение: показано только исправленное (нажмите, чтобы увидеть оба)',
  'compare.say.side': 'Сравнение: оба состояния, одно над другим (нажмите, чтобы оставить только заблуждение)',
  'compare.say.canon': 'Сравнение: показана каноническая цепочка (нажмите, чтобы вернуть свои значения)', 'compare.say.yours': 'Сравнение: ваши значения и каноническая цепочка',
  'pair.first': '1 из 2 · второе ниже, прокрутите ↓', 'pair.second': '2 из 2', 'pair.scroll': 'Два состояния, одно над другим: прокрутите, чтобы сравнить',
  'stage.modes': 'Что показано на сцене',
  'transport.label': 'Воспроизведение', 'transport.reset': 'Вернуть шаг к началу', 'transport.back': 'Шаг назад', 'transport.play': 'Пуск', 'transport.pause': 'Пауза', 'transport.replay': 'Повторить',
  'transport.forward': 'Шаг вперёд', 'transport.scrub': 'Перемотка этого шага', 'transport.compare': 'Сравнить', 'transport.pop': 'От плоского листа к трёхмерной сцене',
  'fix.variables': 'Переменные', 'fix.asSet': 'как задаёт шаг', 'fix.canonical': 'Вернуться к канонической цепочке',
  'fix.branches': 'Ветви', 'fix.branchHint': 'Ветвь: набор значений, к которому стоит вернуться.', 'fix.branchPlaceholder': 'напр. длинная нить, малый размах', 'fix.branchName': 'Название ветви',
  'fix.branchSave': 'Сохранить как ветвь', 'fix.branchRemove': (name) => `Удалить ветвь «${name}»`, 'fix.remove': 'удалить',
  'fix.selected': 'Выбрано', 'fix.clear': 'Сбросить', 'fix.notPart': (id) => `«${id}» не входит в этот инструмент.`, 'fix.noClaim': 'С этим пока не связано ни одно утверждение.',
  'fix.yourNote': 'Ваша заметка. ', 'fix.yourNoteOn': (note) => ` Ваша заметка: ${note}`, 'fix.unlink': 'Отвязать',
  'fix.hint': 'Выберите что-нибудь на листе, чтобы увидеть примечание и источники и связать это с утверждением.',
  'fix.linkClaim': 'Связать с утверждением', 'fix.noClaimOption': 'без утверждения, только заметка', 'fix.noteLabel': 'Ваша заметка', 'fix.notePlaceholder': 'Своя заметка…', 'fix.linkSave': 'Связать или сохранить заметку',
  'cost.cache': 'Взято из кэша: токены не потрачены.',
  'cost.draft': (how) => `Составлено без модели${how ? ` (${how})` : ''}: токены не потрачены.`,
  'cost.authored': (how, read, written, requests, price) => `Автор урока${how ? `: ${how}` : ''}. Прочитано токенов: ${read}, написано: ${written}${requests ? `, запросов: ${requests}` : ''}; ${price}.`,
  'cost.about': (sum) => `около $${sum}`, 'cost.free': 'бесплатно (бесплатный тариф или модель на этом компьютере)', 'cost.unknown': 'стоимость неизвестна (для этой модели цена не указана)',
  'cost.worst': (most, each, mixed) => ` В худшем случае могло быть написано ${most} токенов: каждый запрос отправлен с пределом вывода ${mixed ? 'до ' : ''}${each} токенов (предел ответа и запас на размышление у модели, которая не умеет его отключать).`,
  'map.library': '← Библиотека', 'map.kicker': 'Карта курса', 'map.contents': 'Содержание', 'map.key': 'Легенда', 'map.route': 'пройденный путь', 'map.capstone': 'Итог', 'map.plate': 'Табл. II',
  'map.no': '№', 'map.unit': 'Раздел', 'map.state': 'Состояние', 'map.lesson': 'Урок', 'map.inDocument': 'В документе',
  'map.missing': 'Такого тома нет',
  'state.untouched': 'не начато', 'state.predicted': 'есть прогноз', 'state.revealed': 'раскрыто', 'state.boundary-seen': 'граница показана', 'state.transfer-passed': 'перенос пройден',
  'hub.kicker': 'Библиотека', 'hub.title': 'Стол с томами', 'hub.untitled': 'Без названия',
  'import.title': 'Добавить документ', 'import.close': 'Закрыть',
  'settings.title': 'Настройки', 'settings.kicker': 'Настройки', 'settings.engine': 'Кто пишет уроки', 'settings.look': 'Свет и движение', 'settings.storage': 'Что хранится и где',
  'settings.theme': 'Тема', 'settings.motion': 'Движение', 'settings.quality': 'Качество отрисовки',
  'map.lede': (units, chapters, count, slides, revealed, aside) => `${ruCount(units, 'раздел', 'раздела', 'разделов')} в ${ruCount(chapters, 'главе', 'главах', 'главах')}, прочитано: ${slides ? ruCount(count, 'слайд', 'слайда', 'слайдов') : ruCount(count, 'страница', 'страницы', 'страниц')}. Раскрыто: ${revealed}.${aside ? ` Частей документа, которые не преподаются (титул, оглавление, список литературы): ${aside}; они перечислены в содержании ниже.` : ''}`,
  'map.begin': (title) => `Начать с «${title}»`, 'map.continue': (title) => `Продолжить: «${title}»`,
  'map.lessonReady': 'урок готов', 'map.drafted': 'составляется при открытии',
  'map.capstoneTitle': 'Весь курс как одна машина', 'map.capstoneFallback': 'Итог', 'map.unitN': (n) => `Раздел ${n}`,
  'map.notAuthored': ', урок ещё не составлен', 'map.draftedWhenOpened': '; урок будет составлен при открытии',
  'map.aria': (title, stations) => `Карта курса «${title}»: ${ruCount(stations, 'станция', 'станции', 'станций')} на одном маршруте`,
  'untaught.short': 'не преподаётся: вводная или справочная часть', 'untaught.head': 'Эта часть документа не преподаётся как урок.',
  'untaught.body': 'Это вводная или справочная часть (титульный лист, план, список литературы, благодарности): она остаётся в документе, на неё можно сослаться, но в ней нечего предсказывать, рассматривать или объяснять.',
  'unit.p': 'с.', 'unit.sl': 'сл.', 'unit.page': 'страница', 'unit.slide': 'слайд',
  'gist.cannot': (what) => `не показывает: ${what}`,
  'gist.outside': (n) => `Утверждений из внешних записей: ${n}`, 'gist.lookedUp': (n) => `Найдено внешних записей: ${n}`,
  'gist.author': 'Собственное обобщение автора урока', 'gist.noClaims': 'В этом уроке нет утверждений',
  'gist.nothing': 'По этому разделу пока ничего не записано',
  'gist.predictions': (n) => ruCount(n, 'прогноз', 'прогноза', 'прогнозов'), 'gist.certainWrong': (n) => `уверенных и неверных: ${n}`, 'gist.skipped': (n) => `пропущено: ${n}`, 'gist.branches': (n) => ruCount(n, 'ветвь', 'ветви', 'ветвей'),
  'text.question': 'Вопрос', 'text.step': (i, n, phase, title) => `Шаг ${i} из ${n}, ${phase}: ${title}`,
  'text.misconception': 'Распространённое заблуждение', 'text.corrected': 'Исправлено', 'text.correct': ' (верно)',
  'text.predict': 'Прогноз', 'text.transfer': 'Перенос', 'text.explain': 'Объяснение', 'text.check': 'Проверка',
  'text.claims': 'Утверждения и откуда они взяты', 'text.label': 'Текстовая версия урока',
  'pop.noWebgl': 'В этом браузере нет WebGL, поэтому листы остаются плоскими.',
  'pop.noScene': 'У этого урока нет сцены: в нём не нашлось того, что можно смоделировать, поэтому лист остаётся плоским.',
  'scene.card': 'Попробуйте', 'scene.pov': 'Смотреть как', 'scene.director': 'План режиссёра', 'scene.turn': 'Ваш ход',
  'scene.w.scene': 'Сцена', 'scene.w.steps': 'Шаги', 'scene.w.stepN': (i) => `Шаг ${i}`,
  'scene.w.back': 'Назад', 'scene.w.backTitle': 'Назад, к предыдущей остановке (Shift + .)',
  'scene.w.run': 'Пуск', 'scene.w.pause': 'Пауза', 'scene.w.runTitle': 'Пуск или пауза (пробел)',
  'scene.w.step': 'Шаг', 'scene.w.stepTitle': 'До следующего события, затем остановка (.)',
  'scene.w.tick': 'Такт', 'scene.w.tickTitle': 'Один такт времени (,)',
  'scene.w.see': 'взгляд', 'scene.w.seeFrom': (name) => `Смотреть отсюда: ${name}`,
  'scene.w.seenFrom': (name) => `Вид от: ${name}`,
  'scene.w.seeingAs': (name) => `Взгляд: ${name} · тяните, чтобы осмотреться · Esc, чтобы выйти`,
  'scene.w.yourTurn': (names) => `Ваш ход, меняйте: ${names}`, // the labels stay nominative after a colon (r6: «измените пятая дорога»)
  'scene.w.noEvent': (seconds) => `В ближайшие ${seconds} с событий нет`,
  'scene.w.povRefused': (name, why) => `Нельзя смотреть как ${name}: ${why}`,
  'scene.w.povNotUp': 'ещё не поднялось со страницы', 'scene.w.povCrowd': 'это толпа, у неё нет одного взгляда', 'scene.w.povWire': 'это проводка, у неё нет взгляда',
  'scene.w.povReason': (why) => RU_POV[why] ?? 'отсюда сейчас ничего не видно', // an unlisted reason (a thrown fault) is not shown in English
  'scene.w.event': (name) => RU_EVENTS[name] ?? `событие «${String(name ?? '').replace(/[-_]+/g, ' ')}»`, // every kernel's events are named (RU_EVENTS)
  'pop.noStage': 'Трёхмерная сцена здесь недоступна, поэтому листы остаются плоскими.',
  'pop.refused': 'Этот инструмент здесь нельзя поднять в 3D.', 'pop.threw': 'Трёхмерный вид не запустился; лист остаётся плоским.',
  'stage.fault': 'Инструмент не смог показать часть этого шага.', 'stage.viewThrew': 'Вид этого шага не удалось применить к инструменту.',
  'stage.benchThrew': 'Сборочный стенд не запустился, поэтому показана схема.',
  'stage.benchWebgl': 'В этом браузере нет WebGL, поэтому сборочный стенд показан схемой.', 'stage.benchWebglBody': 'Детали, их порядок и вопросы остались на месте.',
  'stage.benchMissing': 'Сборочный стенд недоступен, поэтому показана схема.',
  'stage.plateThrew': () => 'Лист этого инструмента не удалось нарисовать, поэтому показана схема.',
  'stage.plateMissing': 'Отрисовка листов недоступна, поэтому инструменты показаны простыми схемами.',
  'stage.tab': (numeral) => `Табл. ${numeral}`,
  // phase names (the lesson's own field stays the English schema word; this is how it is shown)
  'phase.curiosity': 'любопытство', 'phase.orientation': 'ориентир', 'phase.prediction': 'прогноз', 'phase.inspection': 'осмотр', 'phase.explanation': 'объяснение', 'phase.intervention': 'вмешательство',
  'phase.consequence': 'следствие', 'phase.reflection': 'размышление', 'phase.transfer': 'перенос',
  'phase.question': 'вопрос', 'phase.positions': 'позиции', 'phase.crux': 'суть спора', 'phase.steelman': 'сильнейший довод', 'phase.evidence': 'свидетельства', 'phase.countermodel': 'контрмодель',
  'phase.revision': 'пересмотр', 'phase.synthesis': 'синтез', 'phase.next': 'что дальше',
  'phase.goal': 'цель', 'phase.parts': 'детали', 'phase.assembly': 'сборка', 'phase.test': 'испытание', 'phase.diagnosis': 'диагноз', 'phase.repair': 'починка', 'phase.mechanism': 'механизм',
  'phase.definitions': 'определения', 'phase.assumptions': 'допущения', 'phase.lemmas': 'леммы', 'phase.derivation': 'вывод', 'phase.counterexample': 'контрпример', 'phase.check': 'проверка', 'phase.scope': 'границы',
  'phase.setting': 'обстановка', 'phase.sequence': 'последовательность', 'phase.turning-point': 'перелом', 'phase.sources': 'источники', 'phase.reconstruction': 'реконструкция',
};

/** Every language the table holds; English is the fallback for all others. */
export const STRINGS = Object.freeze({ en: Object.freeze(en), ru: Object.freeze(ru) });

/**
 * The chrome's words for a document language.
 * @param {string|null|undefined} lang a language tag as ingest reports it ("en", "ru", "el", "zh", ...)
 * @returns {((key: string, ...values: unknown[]) => string) & { lang: 'en'|'ru', phase: (name: string) => string }}
 *   t(key, ...values); an unknown key comes back as the key itself, so a missing word is seen, not hidden
 */
export function stringsFor(lang) {
  const code = String(lang ?? '').toLowerCase().split(/[-_]/)[0];
  const table = Object.hasOwn(STRINGS, code) ? STRINGS[code] : STRINGS.en;
  const t = (key, ...values) => {
    const entry = Object.hasOwn(table, key) ? table[key] : Object.hasOwn(STRINGS.en, key) ? STRINGS.en[key] : key;
    return typeof entry === 'function' ? entry(...values) : entry;
  };
  t.lang = table === STRINGS.en ? 'en' : code;
  /** A phase's name as shown: the schema's English word unless the table has one. */
  t.phase = (name) => (Object.hasOwn(table, `phase.${name}`) ? table[`phase.${name}`] : String(name));
  return t;
}

/**
 * The words for a page that has no document of its own (the library, the importer, the settings):
 * the browser's first language, when the table has it.
 * @param {{ language?: string, languages?: readonly string[] }|null} [nav] defaults to the global navigator, when there is one
 * @returns {ReturnType<typeof stringsFor>}
 */
export function uiStrings(nav = globalThis.navigator ?? null) {
  return stringsFor(nav?.languages?.[0] ?? nav?.language ?? 'en');
}

const count = (v) => (Array.isArray(v) ? v.length : 0);

/**
 * The plate's own words in Russian (the shape of WORDS in js/plate/words.js; the plate keeps the
 * English for whatever is not here). The checker's findings are worded by the checker and stay English.
 */
const PLATE_RU = Object.freeze({
  plate: (numeral) => `Лист ${numeral}`,
  figure: (n) => `Рис. ${n}.`,
  schematic: 'Схема, без соблюдения масштаба',
  toScale: 'Оси в масштабе',
  afterDocument: (unit, locs) => `По документу, ${unit} ${locs}`,
  outsideRecords: (n) => `внешних записей: ${n}`,
  authorStatements: (n) => `утверждений автора урока: ${n}`,
  restsOn: (n) => `Опирается на утверждения со ссылкой: ${n}`,
  values: (parts) => `значения: ${parts}`,
  valuesFrom: { document: (n) => `${n} из документа`, outside: (n) => `${n} из внешних записей`, illustrative: (n) => `${n} для иллюстрации` },
  drawnFrom: (n) => `собрано из ${ruCount(n, 'раздела', 'разделов', 'разделов')}`,
  noSource: 'Построено по модели урока; на документ ссылок нет',
  notAccepted: 'Проверка не пройдена',
  waiting: (n) => (n === 1 ? 'Один вывод ждёт, пока урок до него дойдёт' : `Выводов, которые ждут, пока урок до них дойдёт: ${n}`),
  more: (n) => `и ещё ${n} в карточке`,
  faults: (n, first) => `Ошибок: ${n}. ${first}`,
  head: (kind, s) => {
    switch (kind) {
      case 'statechart':
        return s.exhaustive
          ? ['Разобраны все случаи', `${ruCount(s.configurations ?? 0, 'конфигурация', 'конфигурации', 'конфигураций')}, ${ruCount(s.steps ?? 0, 'шаг', 'шага', 'шагов')}, глубина ${s.depth ?? 0}`]
          : ['Перебор не закончен: ничего не доказано', `остановлен на ${s.configurations ?? 0}-й конфигурации`];
      case 'analogy': return ['Соответствие вычислено', `пар: ${s.mapped ?? 0}, параллелей: ${count(s.parallels)}, разрывов: ${count(s.breaks)}`];
      case 'argument': {
        const labels = Object.values(s.labels ?? {});
        const of = (l) => labels.filter((x) => x === l).length;
        return ['Обоснованная разметка', `принято: ${of('in')}, отвергнуто: ${of('out')}, не решено: ${of('undecided')}`];
      }
      case 'proof': return ['Зависимости упорядочены', `${ruCount(s.lines ?? 0, 'строка', 'строки', 'строк')}, допущений: ${count(s.assumptions)}`];
      case 'causal': return ['Знаки и петли прослежены', `корней: ${count(s.roots)}, петель: ${count(s.loops)}`];
      case 'process': return ['Прослежена каждая стадия', `источников: ${count(s.sources)}, петель: ${count(s.loops)}`];
      case 'timeline': return ['Порядок проверен', `событий по порядку времени: ${count(s.order)}`];
      case 'plot': return ['Кривые просчитаны', `точек на кривую: ${s.samples ?? 0}, на всех краях параметров`];
      default: return ['Проверено', ''];
    }
  },
  together: {
    'statechart:graph': (reached, states, fired, transitions) => `достигнуто состояний: ${reached} из ${states}; срабатывает переходов: ${fired} из ${transitions}`,
    'statechart:sound': () => 'Тупиков нет; на событие один исход; диапазоны соблюдены',
    'analogy:rel': (ok, n) => `переносится отношений: ${ok} из ${n}`,
    'argument:crux': (ok) => `ключевых пунктов: ${ok}; без любого из них исход меняется`,
    'causal:sign': (ok, n) => `заявленных знаков подтверждено расчётом: ${ok} из ${n}`,
    'process:fed': (ok, n) => `стадий, получающих поток от источника: ${ok} из ${n}`,
    'timeline:order': (ok, n) => `связей, идущих вперёд во времени: ${ok} из ${n}`,
    'plot:finite': (ok, n) => `кривых, конечных на всём диапазоне: ${ok} из ${n}`,
  },
  legend: {
    initial: 'начало', terminal: 'конечное состояние', in: 'принято', out: 'отвергнуто', undecided: 'не решено', parallel: 'переносится', break: 'разрыв',
    plus: 'больше даёт больше', minus: 'больше даёт меньше', given: 'дано', derived: 'выведено', ghost: 'недостижимо', dead: 'не срабатывает',
  },
});

/** The keys of the scene's own controls (js/scene/labels/words.js SCENE_WORDS). */
export const SCENE_WORD_KEYS = Object.freeze(['scene', 'steps', 'stepN', 'back', 'backTitle', 'run', 'pause', 'runTitle', 'step', 'stepTitle', 'tick', 'tickTitle', 'see', 'seeFrom', 'seenFrom', 'seeingAs', 'yourTurn', 'noEvent', 'povRefused', 'povNotUp', 'povCrowd', 'povWire', 'povReason', 'event']);

/**
 * The scene's own controls in a document language, as js/scene takes them (ctx.words).
 * @param {string|null|undefined} lang
 * @returns {Record<string, string|Function>}
 */
export function sceneWords(lang) {
  const code = stringsFor(lang).lang;
  const table = Object.hasOwn(STRINGS, code) ? STRINGS[code] : STRINGS.en;
  return Object.fromEntries(SCENE_WORD_KEYS.map((key) => [key, table[`scene.w.${key}`] ?? STRINGS.en[`scene.w.${key}`]]));
}

/**
 * The words a plate is engraved with, for a document language: passed to js/plate as ctx.words.
 * @param {string|null|undefined} lang
 * @returns {object|null} null where the plate's own English stands
 */
export function plateWords(lang) {
  return stringsFor(lang).lang === 'ru' ? PLATE_RU : null;
}

/** What a reader is told about a unit the author refuses as front or back matter (DraftError code "not-a-lesson"). */
export const NOT_TAUGHT = Object.freeze({
  head: 'This part of the document is not taught as a lesson.',
  body: 'It is front or back matter (a title page, an agenda, a reference list, acknowledgements): it stays in the document and can be cited, but there is nothing in it to predict, inspect or explain.',
  short: 'not taught: front or back matter',
});
