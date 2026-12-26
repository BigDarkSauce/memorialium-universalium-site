// Start page (home.html): the Gödel, Escher, Bach course, its memory palace and its fifteen lessons. Titles are read from
// the lesson files themselves, so the list always shows what is built. (The older domain prototypes, rebuild slices and
// legacy hall were taken off this page at the owner's request, 2026-12-26; their pages stay in the repository.)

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

/** A book's lessons (examples/corpus/<course>/compiled/lessons), in order; only those whose file is present. */
async function lessons(list, course, count, book) {
  const units = Array.from({ length: count }, (_, i) => `u${i + 1}`);
  const titles = await Promise.all(units.map((u) => titleOf(`./examples/corpus/${course}/compiled/lessons/${u}.lesson.json`)));
  units.forEach((u, i) => {
    if (!titles[i]) return;
    // Each lesson opens in the cinematic lesson room (js/lesson3), on the same stage as the films.
    list.append(item({ href: `./lesson.html?course=${course}&unit=${u}`, name: titles[i], meta: `Lesson ${i + 1} · ${book}` }));
  });
}

for (const [course, count, book] of [['geb', 15, 'Gödel, Escher, Bach'], ['cmrb', 22, 'Conscious Mind, Resonant Brain']]) {
  const list = document.querySelector(`[data-list="${course}"]`); if (list) lessons(list, course, count, book);
}
