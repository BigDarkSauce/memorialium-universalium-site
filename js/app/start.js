import { readPointerPref, setPointerPref, applyPointerPref } from '../shell/pointer-pref.js';
import { browserStorage } from '../shell/persist.js';

// Start page (home.html): lists the current build (the GEB course, the 25 domain lessons, the slices). Titles are read from the lesson files themselves, so the list
// always shows what is in this working tree. Links use the rooms' own addresses (js/room/main.js).

// Domain names as universalium_validation/03_domain_case_index.md gives them.
const DOMAINS = ['Pure mathematics', 'Applied mathematics and mathematical modelling',
  'Theoretical computer science and software foundations', 'Artificial intelligence, statistics and data science',
  'Physics', 'Chemistry and molecular sciences', 'Biological sciences', 'Medicine, physiology and public health',
  'Neuroscience and cognitive science', 'Engineering and technological systems',
  'Earth systems, climate and environmental science', 'Economics and mathematical finance',
  'Political science, international relations and public policy', 'Law and jurisprudence',
  'Philosophy and foundations of knowledge', 'Linguistics and language sciences',
  'History, archaeology and historical method', 'Anthropology and sociology', 'Literature, visual arts and music',
  'Architecture, urbanism and design', 'Education, learning sciences and assessment',
  'Business, management, operations and accounting', 'Religion, theology and religious studies',
  'Geography, GIS and spatial analysis', 'Agriculture, plant science, food systems and bioeconomy'];

const SLICES = [
  { href: './s1.html', name: 'Lesson room', meta: 'slice S1: a mechanism lesson' },
  { href: './s2.html', name: 'Sampling lesson', meta: 'slice S2' },
  { href: './s3.html', name: 'Atlas', meta: 'slice S3: the map of a course' },
  { href: './s4.html', name: 'Capstone', meta: 'slice S4: statecharts' },
  { href: './session.html', name: 'Study session', meta: 'spaced review' },
  { href: './docs/rebuild/look/probe-real/3d.html', name: 'Thylakoid proteins in 3D', meta: 'approved probe: PSII, b6f, PSI, ATP synthase' },
  { href: './docs/rebuild/look/probe-rubisco/index.html', name: 'Rubisco in 3D', meta: 'new probe for D25, awaiting your approval' },
  { href: './docs/rebuild/look/probe-rh/index.html', name: 'Rhodium catalyst in 3D', meta: 'new probe for D06, awaiting your approval' },
];

const lessonTitle = (l) => l?.strings?.en?.title ?? (typeof l?.title === 'string' ? l.title : l?.title?.en) ?? null;

function item({ href, name, meta }) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.className = 'start__item';
  a.href = href;
  const n = document.createElement('span'); n.className = 'start__name'; n.textContent = name;
  const m = document.createElement('span'); m.className = 'start__meta'; m.textContent = meta;
  a.append(n, m); li.append(a);
  return li;
}

async function titleOf(url) {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    return res.ok ? lessonTitle(await res.json()) : null;
  } catch { return null; }
}

async function domains(list) {
  const ids = DOMAINS.map((_, i) => `d${String(i + 1).padStart(2, '0')}`);
  const titles = await Promise.all(ids.map((d) => titleOf(`./examples/corpus/proto-${d}/compiled/lessons/u1.lesson.json`)));
  ids.forEach((d, i) => {
    if (!titles[i]) return;
    list.append(item({ href: `./course-lesson.html?course=proto-${d}&unit=u1`, name: titles[i], meta: `${d.toUpperCase()} · ${DOMAINS[i]}` }));
  });
}

/** The Gödel, Escher, Bach course (examples/corpus/geb, pattern C1): every lesson file present, in order. */
async function geb(list) {
  const units = Array.from({ length: 15 }, (_, i) => `u${i + 1}`);
  const titles = await Promise.all(units.map((u) => titleOf(`./examples/corpus/geb/compiled/lessons/${u}.lesson.json`)));
  units.forEach((u, i) => {
    if (!titles[i]) return;
    // Each lesson opens in the cinematic lesson room (js/lesson3), on the same stage as the films.
    list.append(item({ href: `./lesson.html?course=geb&unit=${u}`, name: titles[i], meta: `Lesson ${i + 1} · Gödel, Escher, Bach` }));
  });
}

const gebList = document.querySelector('[data-list="geb"]');
if (gebList) geb(gebList);
const domainList = document.querySelector('[data-list="domains"]');
const sliceList = document.querySelector('[data-list="slices"]');
if (sliceList) SLICES.forEach((s) => sliceList.append(item(s)));
if (domainList) domains(domainList);

// The pointer setting (js/shell/pointer-pref.js), shared with every lesson.
const storage = browserStorage();
const opts = [...document.querySelectorAll('.start__opt[data-pointer]')];
const showPointer = (pref) => { applyPointerPref(document, pref); for (const b of opts) b.setAttribute('aria-pressed', String(b.dataset.pointer === pref)); };
showPointer(readPointerPref(storage));
for (const b of opts) b.addEventListener('click', () => showPointer(setPointerPref(storage, document, b.dataset.pointer)));
