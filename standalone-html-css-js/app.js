const I18N = {
  uz: {
    navLessons: 'Darslik',
    navSandbox: 'DOM Lab',
    navQuiz: 'Sinov',
    themeLight: 'Yorug‘',
    themeDark: 'Qorong‘i',
    heroTitle: 'Frontend, React, DOM va Backendni chuqur o‘rganish',
    heroSub: 'Takrorlanmaydigan darslar, jonli DOM hodisa sinovi va amaliy bilim tekshiruvi — sof HTML, CSS va JavaScriptda.',
    lessonsHeading: '01. Asosiy muhandislik darslari',
    sandboxHeading: '02. Jonli DOM Delegation sinovi',
    sandboxDesc: 'Quyidagi ro‘yxatda bitta delegatsiyalangan click listener ishlaydi. Elementni bosing va target hamda currentTarget farqini ko‘ring:',
    quizHeading: '03. Bilimni tekshirish',
    footerText: 'FrontendCore · Sof HTML, CSS va JS versiyasi',
    allFilter: 'Barchasi',
    markBtn: 'Yakunlash',
    doneBtn: 'Yakunlandi',
  },
  ru: {
    navLessons: 'Учебник',
    navSandbox: 'DOM Лаб',
    navQuiz: 'Тест',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    heroTitle: 'Глубокое изучение Frontend, React, DOM и Backend',
    heroSub: 'Уникальные уроки без повторов, живая практика делегирования DOM и проверка знаний на чистых HTML, CSS и JS.',
    lessonsHeading: '01. Ключевые инженерные уроки',
    sandboxHeading: '02. Живая лаборатория DOM Delegation',
    sandboxDesc: 'На списке висит один делегированный обработчик. Нажмите кнопку и сравните target с currentTarget:',
    quizHeading: '03. Проверка знаний',
    footerText: 'FrontendCore · Автономная версия на HTML, CSS и JS',
    allFilter: 'Все',
    markBtn: 'Завершить',
    doneBtn: 'Изучено',
  },
  en: {
    navLessons: 'Curriculum',
    navSandbox: 'DOM Lab',
    navQuiz: 'Quiz',
    themeLight: 'Light',
    themeDark: 'Dark',
    heroTitle: 'Deep Mastery of Frontend, React, DOM & Backend',
    heroSub: 'Zero-repetition engineering lessons, live DOM delegation lab, and mastery checks in pure HTML, CSS, and JavaScript.',
    lessonsHeading: '01. Core Engineering Lessons',
    sandboxHeading: '02. Live DOM Delegation Lab',
    sandboxDesc: 'A single delegated click listener manages this entire list. Click Toggle to inspect target vs currentTarget:',
    quizHeading: '03. Knowledge Check',
    footerText: 'FrontendCore · Pure HTML, CSS & JS Standalone Edition',
    allFilter: 'All',
    markBtn: 'Mark Complete',
    doneBtn: 'Completed',
  },
};

const LESSONS = [
  {
    id: 'html',
    track: 'HTML',
    title: { uz: 'Semantik Landmarks', ru: 'Семантические ориентиры', en: 'Semantic Landmarks' },
    body: {
      uz: '<button> avtomatik Tab fokusi va Enter bosilishini beradi; <main> esa har sahifada bitta bo‘lishi shart.',
      ru: '<button> сам даёт фокус по Tab и клик по Enter; на странице должен быть один <main>.',
      en: 'Native <button> handles Tab focus and Enter/Space triggers automatically; keep one <main> per page.',
    },
    code: '<button type="button" aria-label="Save">Saqlash</button>',
  },
  {
    id: 'css',
    track: 'CSS',
    title: { uz: 'Flexbox min-width: 0', ru: 'Flexbox и min-width: 0', en: 'Flexbox min-width: 0' },
    body: {
      uz: 'Flex farzand elementlarda text-overflow: ellipsis ishlashi uchun min-width: 0 berish zarur.',
      ru: 'Чтобы text-overflow: ellipsis сработал внутри flex-элемента, задайте min-width: 0.',
      en: 'Flex items default to min-width: auto; add min-width: 0 so truncation works cleanly.',
    },
    code: '.item { min-width: 0; overflow: hidden; text-overflow: ellipsis; }',
  },
  {
    id: 'js',
    track: 'JS',
    title: { uz: 'Event Loop Microtasks', ru: 'Event Loop и микрозадачи', en: 'Event Loop Microtasks' },
    body: {
      uz: 'Har bir Macrotask tugagach Promise.then navbati (Microtask) to‘liq bo‘shatiladi, keyin setTimeout ishlaydi.',
      ru: 'После каждой макрозадачи полностью очищается очередь Promise.then, и только потом запускается setTimeout.',
      en: 'After each macrotask, the engine drains the entire Promise microtask queue before the next timer.',
    },
    code: 'Promise.resolve().then(() => console.log("1st")); setTimeout(() => console.log("2nd"), 0);',
  },
  {
    id: 'dom',
    track: 'DOM',
    title: { uz: 'Layout Thrashing Oldini Olish', ru: 'Защита от Layout Thrashing', en: 'Avoiding Layout Thrashing' },
    body: {
      uz: 'Avval barcha offsetHeight o‘qishlarini bajaring, keyin style o‘zgartiring; ko‘p tugunlarni DocumentFragment bilan qo‘shing.',
      ru: 'Сначала выполните все чтения геометрии, затем все записи стилей; массовую вставку делайте через DocumentFragment.',
      en: 'Batch DOM reads before style writes, and stage bulk insertions inside DocumentFragment.',
    },
    code: 'const frag = document.createDocumentFragment(); items.forEach(x => frag.appendChild(x));',
  },
  {
    id: 'react',
    track: 'React',
    title: { uz: 'Barqaror Fiber Key', ru: 'Стабильный Fiber Key', en: 'Stable Fiber Identity' },
    body: {
      uz: 'Dinamik ro‘yxatda key={index} ishlatmang — boshiga element qo‘shilsa ichki state aralashib ketadi.',
      ru: 'Не ставьте key={index} в изменяемых списках — при вставке в начало состояние строк сместится.',
      en: 'Never use array index keys on dynamic lists; prepending shifts local component state onto wrong rows.',
    },
    code: '{items.map((item) => <Row key={item.id} data={item} />)}',
  },
  {
    id: 'backend',
    track: 'Backend',
    title: { uz: 'Idempotency va HttpOnly Cookie', ru: 'Идемпотентность и HttpOnly Cookie', en: 'Idempotency & HttpOnly Cookies' },
    body: {
      uz: 'Refresh tokenni XSS dan himoyalash uchun HttpOnly cookie da, to‘lov POST so‘rovini esa Idempotency-Key bilan yuboring.',
      ru: 'Храните Refresh-токен в HttpOnly cookie от XSS, а POST-платежи защищайте заголовком Idempotency-Key.',
      en: 'Store refresh tokens in HttpOnly cookies against XSS and attach Idempotency-Key headers to retried POSTs.',
    },
    code: "fetch('/api/pay', { method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() } });",
  },
];

const QUIZ = [
  {
    q: {
      uz: 'Qaysi CSS xossalari faqat GPU Composite bosqichida ishlaydi?',
      ru: 'Какие CSS-свойства анимируются только на GPU Composite?',
      en: 'Which CSS properties animate purely on the GPU compositor?',
    },
    opts: ['width & top', 'transform & opacity', 'margin & left'],
    ans: 1,
  },
  {
    q: {
      uz: 'XSS hujumi document.cookie orqali o‘qiy olmaydigan cookie bayrog‘i qaysi?',
      ru: 'Какой флаг скрывает cookie от чтения через document.cookie?',
      en: 'Which cookie attribute prevents reading via document.cookie?',
    },
    opts: ['HttpOnly', 'Max-Age', 'Path=/'],
    ans: 0,
  },
];

let lang = localStorage.getItem('fc_standalone_lang') || 'uz';
let filter = 'ALL';
let done = new Set(JSON.parse(localStorage.getItem('fc_standalone_done') || '[]'));

function renderAll() {
  const dict = I18N[lang];
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  const isDark = document.documentElement.classList.contains('dark');
  document.getElementById('theme-btn').textContent = isDark ? dict.themeLight : dict.themeDark;
  document.getElementById('progress-text').textContent = `${done.size} / ${LESSONS.length}`;

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  const tracks = ['ALL', ...new Set(LESSONS.map((l) => l.track))];
  const filterRoot = document.getElementById('track-filters');
  filterRoot.innerHTML = '';
  tracks.forEach((tr) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter-btn' + (filter === tr ? ' active' : '');
    b.textContent = tr === 'ALL' ? dict.allFilter : tr;
    b.onclick = () => {
      filter = tr;
      renderAll();
    };
    filterRoot.appendChild(b);
  });

  const grid = document.getElementById('lesson-grid');
  grid.innerHTML = '';
  LESSONS.filter((l) => filter === 'ALL' || l.track === filter).forEach((lesson) => {
    const card = document.createElement('article');
    card.className = 'card';
    const isDone = done.has(lesson.id);
    card.innerHTML = `
      <div class="meta">${lesson.track}</div>
      <h3>${lesson.title[lang]}</h3>
      <p>${lesson.body[lang]}</p>
      <pre class="code-box"><code>${lesson.code.replace(/</g, '&lt;')}</code></pre>
      <div style="margin-top: 0.75rem;">
        <button type="button" class="filter-btn ${isDone ? 'active' : ''}" data-lesson="${lesson.id}">
          ${isDone ? dict.doneBtn : dict.markBtn}
        </button>
      </div>
    `;
    grid.appendChild(card);
  });

  const quizRoot = document.getElementById('quiz-list');
  quizRoot.innerHTML = '';
  QUIZ.forEach((item) => {
    const box = document.createElement('div');
    box.className = 'card';
    const title = document.createElement('h3');
    title.textContent = item.q[lang];
    box.appendChild(title);
    item.opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      btn.textContent = opt;
      btn.onclick = () => {
        box.querySelectorAll('.opt-btn').forEach((x) => x.classList.remove('correct', 'wrong'));
        btn.classList.add(i === item.ans ? 'correct' : 'wrong');
      };
      box.appendChild(btn);
    });
    quizRoot.appendChild(box);
  });
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    lang = btn.dataset.lang;
    localStorage.setItem('fc_standalone_lang', lang);
    renderAll();
  });
});

document.getElementById('theme-btn').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
  renderAll();
});

document.getElementById('lesson-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-lesson]');
  if (!btn) return;
  const id = btn.dataset.lesson;
  if (done.has(id)) done.delete(id);
  else done.add(id);
  localStorage.setItem('fc_standalone_done', JSON.stringify([...done]));
  renderAll();
});

document.getElementById('demo-list').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action="toggle"]');
  if (!btn) return;
  const li = btn.closest('li');
  li.classList.toggle('done');
  document.getElementById('dom-log').textContent =
    `> target: <${e.target.tagName.toLowerCase()}> | currentTarget: <${e.currentTarget.tagName.toLowerCase()}#demo-list> | done=${li.classList.contains('done')}`;
});

renderAll();
