import type { LessonItem, LocalizedString, QuizQuestion, TrackId } from '../types/app';

export interface TrackMeta {
  id: TrackId;
  code: string;
  name: LocalizedString;
  subtitle: LocalizedString;
  accentHex: string;
}

export const TRACKS: TrackMeta[] = [
  {
    id: 'html',
    code: '01',
    name: { uz: 'HTML5 Arxitektura', ru: 'HTML5 Архитектура', en: 'HTML5 Architecture' },
    subtitle: {
      uz: 'Semantik tuzilma, formalar va kirish imkoniyati',
      ru: 'Семантическая структура, формы и доступность',
      en: 'Semantic structure, forms, and accessibility',
    },
    accentHex: '#2563EB',
  },
  {
    id: 'css',
    code: '02',
    name: { uz: 'CSS3 Layout & Grid', ru: 'CSS3 Сетки и Макеты', en: 'CSS3 Layout & Grid' },
    subtitle: {
      uz: 'Flexbox, CSS Grid, oʻzgaruvchilar va adaptiv dizayn',
      ru: 'Flexbox, CSS Grid, переменные и адаптивный дизайн',
      en: 'Flexbox, CSS Grid, variables, and responsive design',
    },
    accentHex: '#0284C7',
  },
  {
    id: 'javascript',
    code: '03',
    name: { uz: 'JavaScript Asoslari', ru: 'Основы JavaScript', en: 'JavaScript Core' },
    subtitle: {
      uz: 'Closure, Event Loop, Promise va zamonaviy ES2025',
      ru: 'Замыкания, Event Loop, Promise и современный ES2025',
      en: 'Closures, Event Loop, Promises, and modern ES2025',
    },
    accentHex: '#D97706',
  },
  {
    id: 'dom',
    code: '04',
    name: { uz: 'DOM va Web API', ru: 'DOM и Web API', en: 'DOM & Web APIs' },
    subtitle: {
      uz: 'Hodisalar delegatsiyasi, Fetch va brauzer xotirasi',
      ru: 'Делегирование событий, Fetch и хранилище браузера',
      en: 'Event delegation, Fetch, and browser storage',
    },
    accentHex: '#059669',
  },
  {
    id: 'react',
    code: '05',
    name: { uz: 'React 19 Tizimlari', ru: 'Системы React 19', en: 'React 19 Systems' },
    subtitle: {
      uz: 'Komponentlar, Hooklar, holat va optimizatsiya',
      ru: 'Компоненты, хуки, состояние и оптимизация',
      en: 'Components, hooks, state management, and optimization',
    },
    accentHex: '#4F46E5',
  },
  {
    id: 'backend',
    code: '06',
    name: { uz: 'Backend & Xavfsizlik', ru: 'Бэкенд и Безопасность', en: 'Backend & Security' },
    subtitle: {
      uz: 'Node.js, Express REST API, Auth va maʼlumotlar bazasi',
      ru: 'Node.js, Express REST API, авторизация и базы данных',
      en: 'Node.js, Express REST APIs, auth, and databases',
    },
    accentHex: '#0F766E',
  },
];

export const LESSONS: LessonItem[] = [
  {
    id: 'html_semantic',
    trackId: 'html',
    order: 1,
    durationMinutes: 15,
    title: {
      uz: 'Semantik HTML5 va ARIA asoslari',
      ru: 'Семантический HTML5 и основы ARIA',
      en: 'Semantic HTML5 & ARIA Foundations',
    },
    summary: {
      uz: 'Brauzer va ekran oʻquvchi dasturlar sahifa tuzilmasini toʻgʻri tushunishi uchun <header>, <main>, <article>, <section> va <nav> teglaridan foydalanish qoidalari.',
      ru: 'Правила использования <header>, <main>, <article>, <section> и <nav>, чтобы браузеры и скринридеры точно понимали структуру страницы.',
      en: 'How to structure documents with <header>, <main>, <article>, <section>, and <nav> so browsers and screen readers parse hierarchy accurately.',
    },
    keyPoints: {
      uz: [
        'Har bir sahifada faqat bitta asosiy <main> va mantiqiy sarlavha ierarxiyasi (h1 -> h2 -> h3) boʻlishi kerak.',
        'Interaktiv amallar uchun <div> oʻrniga har doim <button> yoki <a href> ishlating.',
        'Rasm va ikonkalarga aniq alt atributi hamda formalarga <label for="..."> biriktiring.',
      ],
      ru: [
        'На каждой странице должен быть один основной <main> и строгая иерархия заголовков (h1 -> h2 -> h3).',
        'Для интерактивных действий всегда используйте <button> или <a href> вместо <div>.',
        'Добавляйте осмысленный атрибут alt к изображениям и связывайте поля формы через <label for="...">.',
      ],
      en: [
        'Keep one <main> landmark per page and a sequential heading hierarchy (h1 -> h2 -> h3).',
        'Use native <button> and <a href> controls rather than clickable <div> elements.',
        'Pair every form input with a <label> and add descriptive alt attributes to images.',
      ],
    },
    codeExample: `<header>
  <nav aria-label="Asosiy navigatsiya">
    <a href="#lessons">Darslar</a>
    <a href="#practice">Amaliyot</a>
  </nav>
</header>
<main>
  <article>
    <h1>Semantik HTML5</h1>
    <p>Toza tuzilma SEO va qulaylikni oshiradi.</p>
    <button type="button">Boshlash</button>
  </article>
</main>`,
    sandboxHtml: `<article style="font-family: sans-serif; padding: 16px; border: 1px solid #cbd5e1; border-radius: 10px;">
  <h2 style="margin: 0 0 8px; color: #0f172a;">Semantik Karta</h2>
  <p style="margin: 0 0 12px; color: #475569;">Bu kontent jonli HTML maydonida ishlamoqda.</p>
  <button onclick="this.textContent='Tasdiqlandi!'" style="padding: 8px 14px; background:#2563eb; color:white; border:none; border-radius:6px; cursor:pointer;">Sinab ko'rish</button>
</article>`,
  },
  {
    id: 'html_forms',
    trackId: 'html',
    order: 2,
    durationMinutes: 18,
    title: {
      uz: 'Zamonaviy HTML5 formalari va validatsiya',
      ru: 'Современные формы HTML5 и валидация',
      en: 'Modern HTML5 Forms & Validation',
    },
    summary: {
      uz: 'Foydalanuvchidan xavfsiz va aniq maʼlumot qabul qilish uchun input turlari, required, pattern va autocomplete atributlari.',
      ru: 'Типы полей ввода, атрибуты required, pattern и autocomplete для безопасного и удобного сбора данных.',
      en: 'Using native input types, required, pattern, and autocomplete attributes for reliable client validation.',
    },
    keyPoints: {
      uz: [
        'type="email", type="number", type="date" mobil klaviaturani moslaydi.',
        'Formani yuborishda preventDefault() orqali maʼlumotni tekshirib joʻnating.',
        'Accessible xato xabarlari uchun aria-describedby ishlating.',
      ],
      ru: [
        'Атрибуты type="email", type="number", type="date" адаптируют мобильную клавиатуру.',
        'Используйте preventDefault() при обработке формы через JavaScript.',
        'Связывайте сообщения об ошибках через aria-describedby.',
      ],
      en: [
        'Native types like email, number, and date optimize mobile keyboards and validation.',
        'Use aria-describedby to connect error messages to inputs.',
        'Always validate again on the backend even when HTML constraints pass.',
      ],
    },
    codeExample: `<form id="signup">
  <label for="email">Gmail manzilingiz</label>
  <input id="email" type="email" required placeholder="student@gmail.com" />
  <button type="submit">Saqlash</button>
</form>`,
    sandboxHtml: `<form onsubmit="event.preventDefault(); document.getElementById('out').textContent='Yuborildi: ' + this.email.value;" style="font-family: sans-serif; display:grid; gap:10px; max-width:320px;">
  <label style="font-size:14px; font-weight:600;">Email</label>
  <input name="email" type="email" required placeholder="student@gmail.com" style="padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px;" />
  <button type="submit" style="padding:8px 14px; background:#059669; color:white; border:none; border-radius:6px; cursor:pointer;">Tekshirish</button>
  <p id="out" style="margin:0; font-size:13px; color:#0f172a;"></p>
</form>`,
  },
  {
    id: 'css_grid_flex',
    trackId: 'css',
    order: 1,
    durationMinutes: 20,
    title: {
      uz: 'Flexbox va CSS Grid: mukammal joylashuv',
      ru: 'Flexbox и CSS Grid: идеальная вёрстка',
      en: 'Flexbox & CSS Grid Mastery',
    },
    summary: {
      uz: 'Bir oʻlchamli qatorlar uchun Flexbox, ikki oʻlchamli sahifa toʻrlari uchun esa CSS Grid (repeat, minmax, gap) dan foydalanish.',
      ru: 'Использование Flexbox для одномерных осей и CSS Grid (repeat, minmax, gap) для двумерных сеток.',
      en: 'Choosing Flexbox for 1D alignment and CSS Grid (repeat, minmax, gap) for 2D responsive page layouts.',
    },
    keyPoints: {
      uz: [
        'Flexbox menyular, tugmalar qatori va kartalar ichidagi joylashuv uchun ideal.',
        'Grid: grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)) media-soʻrovsiz adaptiv panjara yaratadi.',
        'Elementlar orasidagi masofani margin oʻrniga gap bilan boshqaring.',
      ],
      ru: [
        'Flexbox идеален для навигации, панелей действий и выравнивания внутри карточек.',
        'Grid: repeat(auto-fit, minmax(220px, 1fr)) создаёт адаптивную сетку без лишних media-запросов.',
        'Управляйте отступами через gap вместо сложных margin-хаков.',
      ],
      en: [
        'Use Flexbox for 1D toolbars, nav links, and card internal alignment.',
        'Use repeat(auto-fit, minmax(220px, 1fr)) for fluid grids without extra breakpoints.',
        'Prefer gap over asymmetric margins between siblings.',
      ],
    },
    codeExample: `.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}`,
    sandboxHtml: `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:12px; font-family:sans-serif;">
  <div style="padding:14px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px;">01. Grid</div>
  <div style="padding:14px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px;">02. Flex</div>
  <div style="padding:14px; background:#fef3c7; border:1px solid #fde68a; border-radius:8px;">03. Gap</div>
</div>`,
  },
  {
    id: 'css_tokens',
    trackId: 'css',
    order: 2,
    durationMinutes: 16,
    title: {
      uz: 'CSS Custom Properties va Dark Mode tizimi',
      ru: 'CSS-переменные и система тёмной темы',
      en: 'CSS Custom Properties & Theme Architecture',
    },
    summary: {
      uz: 'Dizayn tizimida ranglar, shriftlar va masofalarni :root oʻzgaruvchilari orqali markazlashtirish.',
      ru: 'Централизация цветов, шрифтов и отступов через CSS-переменные в :root.',
      en: 'Centralizing color palettes, spacing, and typography tokens with CSS custom properties.',
    },
    keyPoints: {
      uz: [
        '60-30-10 rang taqsimoti interfeysni sokin va professional koʻrsatadi.',
        'Yorugʻ va qorongʻi rejimlarda matn kontrasti kamida 4.5:1 boʻlishi shart.',
        'calc() va clamp() funksiyalari bilan suyuq tipografiya yarating.',
      ],
      ru: [
        'Правило 60-30-10 сохраняет визуальную чистоту интерфейса.',
        'Контраст текста в светлой и тёмной темах должен быть не ниже 4.5:1.',
        'Используйте clamp() для адаптивного размера заголовков.',
      ],
      en: [
        'Follow the 60-30-10 color balance for calm, legible dashboards.',
        'Maintain WCAG AA contrast (4.5:1) across both light and dark modes.',
        'Use clamp() for fluid responsive display headings.',
      ],
    },
    codeExample: `:root {
  --surface: #ffffff;
  --accent: #2563eb;
}
.card {
  background: var(--surface);
  border: 1px solid #e2e8f0;
}`,
    sandboxHtml: `<div style="--accent:#2563eb; font-family:sans-serif; padding:16px; border:1px solid #cbd5e1; border-radius:10px;">
  <div style="font-weight:700; color:var(--accent); margin-bottom:6px;">Design Token Active</div>
  <div style="font-size:14px; color:#334155;">CSS o'zgaruvchilar real vaqtda mavzuni boshqaradi.</div>
</div>`,
  },
  {
    id: 'js_closures_async',
    trackId: 'javascript',
    order: 1,
    durationMinutes: 25,
    title: {
      uz: 'Closure, Scope va Async/Await mexanizmi',
      ru: 'Замыкания, области видимости и Async/Await',
      en: 'Closures, Scope & Async/Await',
    },
    summary: {
      uz: 'Funksiya oʻz leksik muhitini qanday eslab qolishi (Closure) va Promise hamda async/await yordamida asinxron soʻrovlarni boshqarish.',
      ru: 'Как функции запоминают лексическое окружение (замыкания) и как управлять асинхронностью через Promise и async/await.',
      en: 'Understanding lexical closures and managing asynchronous operations cleanly with Promises and async/await.',
    },
    keyPoints: {
      uz: [
        'Closure — ichki funksiya tashqi funksiya oʻzgaruvchilariga murojaat qilish imkoniyatidir.',
        'async/await bilan xatolarni ushlash uchun har doim try/catch ishlating.',
        'Event Loop: Microtask navbati (Promise) har doim Macrotask (setTimeout) dan oldin bajariladi.',
      ],
      ru: [
        'Замыкание позволяет внутренней функции сохранять доступ к переменным внешней функции.',
        'Всегда оборачивайте await в try/catch для обработки ошибок.',
        'Event Loop: очередь микрозадач (Promise) выполняется раньше макрозадач (setTimeout).',
      ],
      en: [
        'A closure lets an inner function retain access to its outer lexical scope.',
        'Always wrap async/await calls in try/catch blocks.',
        'In the Event Loop, microtasks (Promises) drain before macrotasks (setTimeout).',
      ],
    },
    codeExample: `function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}
const next = createCounter(10);
console.log(next(), next()); // 11, 12`,
    sandboxHtml: `<div style="font-family:sans-serif;">
  <button id="incBtn" style="padding:8px 14px; background:#d97706; color:white; border:none; border-radius:6px; cursor:pointer;">Closure Hisoblagich: 0</button>
  <script>
    const makeCounter = () => { let n = 0; return () => ++n; };
    const inc = makeCounter();
    document.getElementById('incBtn').onclick = function() {
      this.textContent = 'Closure Hisoblagich: ' + inc();
    };
  </script>
</div>`,
  },
  {
    id: 'js_arrays_map',
    trackId: 'javascript',
    order: 2,
    durationMinutes: 20,
    title: {
      uz: 'Massiv metodlari: map, filter, reduce',
      ru: 'Методы массивов: map, filter, reduce',
      en: 'Array Transformations: map, filter, reduce',
    },
    summary: {
      uz: 'Oʻquvchilar roʻyxati, reyting va baholarni asl massivni oʻzgartirmasdan (immutable) qayta ishlash usullari.',
      ru: 'Иммутабельная обработка списков учеников, рейтингов и оценок с помощью map, filter и reduce.',
      en: 'Transforming student lists, rankings, and grades immutably using map, filter, and reduce.',
    },
    keyPoints: {
      uz: [
        'map() har bir elementni oʻzgartirib yangi massiv qaytaradi.',
        'filter() shartga mos keluvchi elementlarni ajratib oladi.',
        'reduce() umumiy yigʻindi yoki oʻrtacha ballni hisoblash uchun eng qulay.',
      ],
      ru: [
        'map() преобразует каждый элемент и возвращает новый массив.',
        'filter() отбирает элементы по заданному условию.',
        'reduce() удобен для подсчёта суммы и среднего балла.',
      ],
      en: [
        'map() transforms every element into a new array of the same length.',
        'filter() keeps only elements passing a predicate.',
        'reduce() aggregates totals, averages, and grouped maps cleanly.',
      ],
    },
    codeExample: `const scores = [88, 94, 72, 98];
const avg = scores.reduce((sum, s) => sum + s, 0) / scores.length;`,
    sandboxHtml: `<div id="stats" style="font-family:monospace; padding:12px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;"></div>
<script>
  const scores = [88, 94, 72, 98];
  const top = scores.filter(s => s >= 90);
  const avg = Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
  document.getElementById('stats').textContent = 'Top >=90: [' + top.join(', ') + '] | Avg: ' + avg;
</script>`,
  },
  {
    id: 'dom_events',
    trackId: 'dom',
    order: 1,
    durationMinutes: 18,
    title: {
      uz: 'DOM manipulyatsiya va Event Delegation',
      ru: 'Работа с DOM и делегирование событий',
      en: 'DOM Manipulation & Event Delegation',
    },
    summary: {
      uz: 'Yuzlab elementlar uchun bitta ota-konteynerga event listener ulash (Event Bubbling) va xavfsiz DOM yangilash.',
      ru: 'Подписка на события через родительский контейнер (всплытие событий) и безопасное обновление DOM.',
      en: 'Attaching a single delegated listener to a parent container via event bubbling and updating DOM safely.',
    },
    keyPoints: {
      uz: [
        'Xavfsizlik uchun foydalanuvchi matnini innerHTML oʻrniga textContent bilan joylang.',
        'event.target.closest("[data-id]") yordamida bosilgan tugmani aniq toping.',
        'DocumentFragment katta roʻyxatlarni bir urinishda chizishga yordam beradi.',
      ],
      ru: [
        'Используйте textContent вместо innerHTML для пользовательского текста (защита от XSS).',
        'Находите нужный элемент через event.target.closest("[data-id]").',
        'DocumentFragment ускоряет массовую вставку узлов.',
      ],
      en: [
        'Use textContent instead of innerHTML for untrusted text to prevent XSS.',
        'Use event.target.closest("[data-id]") inside delegated click handlers.',
        'Batch multiple insertions with DocumentFragment to minimize reflows.',
      ],
    },
    codeExample: `listEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (!btn) return;
  console.log('Tanlangan:', btn.dataset.id);
});`,
    sandboxHtml: `<ul id="ulBox" style="font-family:sans-serif; list-style:none; padding:0; display:flex; gap:8px;">
  <li><button data-item="HTML" style="padding:6px 12px; border:1px solid #cbd5e1; border-radius:6px; cursor:pointer;">HTML</button></li>
  <li><button data-item="DOM" style="padding:6px 12px; border:1px solid #cbd5e1; border-radius:6px; cursor:pointer;">DOM</button></li>
</ul>
<p id="domRes" style="font-family:sans-serif; font-size:13px;"></p>
<script>
  document.getElementById('ulBox').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-item]');
    if (b) document.getElementById('domRes').textContent = 'Delegated click: ' + b.dataset.item;
  });
</script>`,
  },
  {
    id: 'react_hooks',
    trackId: 'react',
    order: 1,
    durationMinutes: 24,
    title: {
      uz: 'React 19: useState, useEffect va State arxitekturasi',
      ru: 'React 19: useState, useEffect и архитектура состояния',
      en: 'React 19: useState, useEffect & State Architecture',
    },
    summary: {
      uz: 'React komponentlarida holatni toza saqlash, ortiqcha re-renderlardan qochish va useEffect tozalash funksiyalari.',
      ru: 'Управление состоянием в компонентах React, предотвращение лишних ререндеров и очистка эффектов.',
      en: 'Managing component state cleanly, avoiding redundant renders, and cleaning up side effects.',
    },
    keyPoints: {
      uz: [
        'Hisoblanadigan qiymatlarni (derived state) alohida useState da saqlamang, render paytida hisoblang.',
        'useEffect ichida obunalar va taymerlar uchun har doim cleanup funksiyasi qaytaring.',
        'Roʻyxatlarda key sifatida barqaror ID ishlating, massiv indeksini emas.',
      ],
      ru: [
        'Вычисляемые значения не нужно дублировать в useState — вычисляйте их при рендере.',
        'Всегда возвращайте функцию очистки из useEffect для подписок и таймеров.',
        'Используйте стабильный ID как key в списках, а не индекс массива.',
      ],
      en: [
        'Compute derived values during render instead of duplicating them in state.',
        'Always return cleanup functions from useEffect for timers and listeners.',
        'Use stable unique IDs for list keys rather than array indices.',
      ],
    },
    codeExample: `const [items, setItems] = useState([]);
const completedCount = items.filter(i => i.done).length;`,
    sandboxHtml: `<div style="font-family:sans-serif; padding:12px; border:1px solid #c7d2fe; background:#eef2ff; border-radius:8px;">
  <strong>React State Pattern:</strong> <code>derived = items.filter(...).length</code>
</div>`,
  },
  {
    id: 'backend_rest_security',
    trackId: 'backend',
    order: 1,
    durationMinutes: 25,
    title: {
      uz: 'Express REST API, Token Auth va Server Xavfsizligi',
      ru: 'Express REST API, токен-авторизация и безопасность',
      en: 'Express REST APIs, Auth & Server Security',
    },
    summary: {
      uz: 'Server tomonda API kalitlarni himoyalash, Bearer token tekshiruvi, fayl yuklash chegaralari va kiruvchi maʼlumotlarni validatsiya qilish.',
      ru: 'Защита API-ключей на сервере, проверка Bearer-токенов, безопасная загрузка файлов и валидация входных данных.',
      en: 'Protecting API keys on the server, verifying Bearer tokens, confining file uploads, and validating request payloads.',
    },
    keyPoints: {
      uz: [
        'GEMINI_API_KEY va maxfiy kalitlar hech qachon brauzer kodida saqlanmasligi kerak.',
        'Har bir himoyalangan yoʻnalishda (route) foydalanuvchi tokeni va rolini tekshiring.',
        'Fayl yuklashda path.resolve() orqali faqat ruxsat etilgan papka ichida saqlang.',
      ],
      ru: [
        'Секретные ключи вроде GEMINI_API_KEY должны храниться строго на сервере.',
        'Проверяйте токен и права доступа на каждом защищённом маршруте.',
        'При сохранении файлов проверяйте путь через path.resolve().',
      ],
      en: [
        'Keep private API keys strictly in server-side environment variables.',
        'Verify authentication tokens and role authorization on every protected route.',
        'Normalize and confine uploaded file paths with path.resolve() boundary checks.',
      ],
    },
    codeExample: `app.post('/api/files/upload', requireAuth, upload.single('file'), (req, res) => {
  res.json({ fileName: req.file.originalname, size: req.file.size });
});`,
    sandboxHtml: `<div style="font-family:monospace; font-size:13px; padding:12px; background:#0f172a; color:#e2e8f0; border-radius:8px;">
  POST /api/files/upload -> 200 OK (Auth Verified · Path Confined)
</div>`,
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q_html_1',
    trackId: 'html',
    prompt: {
      uz: 'Sahifaning asosiy noyob kontentini belgilash uchun qaysi semantik teg ishlatiladi?',
      ru: 'Какой семантический тег используется для обозначения основного уникального контента страницы?',
      en: 'Which semantic tag marks the primary unique content of a document?',
    },
    options: {
      uz: ['<div class="main">', '<main>', '<section>', '<header>'],
      ru: ['<div class="main">', '<main>', '<section>', '<header>'],
      en: ['<div class="main">', '<main>', '<section>', '<header>'],
    },
    correctIndex: 1,
    explanation: {
      uz: '<main> tegi ekran oʻquvchi va qidiruv tizimlariga sahifaning asosiy mazmunini bildiradi.',
      ru: 'Тег <main> указывает скринридерам и поисковым системам на основное содержимое страницы.',
      en: '<main> identifies the primary content landmark for assistive technologies and search engines.',
    },
  },
  {
    id: 'q_css_1',
    trackId: 'css',
    prompt: {
      uz: 'CSS Grid da konteyner kengligiga moslashuvchan ustunlar sonini yaratish uchun qaysi qoida ishlatiladi?',
      ru: 'Какое правило CSS Grid создаёт адаптивное количество колонок по ширине контейнера?',
      en: 'Which CSS Grid rule creates fluid columns that automatically wrap to fit the container?',
    },
    options: {
      uz: [
        'repeat(auto-fit, minmax(220px, 1fr))',
        'flex-direction: column',
        'position: sticky',
        'display: inline-block',
      ],
      ru: [
        'repeat(auto-fit, minmax(220px, 1fr))',
        'flex-direction: column',
        'position: sticky',
        'display: inline-block',
      ],
      en: [
        'repeat(auto-fit, minmax(220px, 1fr))',
        'flex-direction: column',
        'position: sticky',
        'display: inline-block',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'repeat(auto-fit, minmax(...)) mavjud kenglikka qarab ustunlarni avtomatik joylashtiradi.',
      ru: 'repeat(auto-fit, minmax(...)) автоматически подстраивает число колонок под доступную ширину.',
      en: 'repeat(auto-fit, minmax(...)) automatically fits as many columns as space permits.',
    },
  },
  {
    id: 'q_js_1',
    trackId: 'javascript',
    prompt: {
      uz: 'JavaScript Event Loop da qaysi navbat birinchi boʻlib bajariladi?',
      ru: 'Какая очередь выполняется первой в цикле событий JavaScript (Event Loop)?',
      en: 'In the JavaScript Event Loop, which queue runs before macrotasks?',
    },
    options: {
      uz: ['setTimeout navbati', 'Microtask navbati (Promise)', 'setInterval', 'DOM Render'],
      ru: ['Очередь setTimeout', 'Очередь микрозадач (Promise)', 'setInterval', 'Рендер DOM'],
      en: ['setTimeout queue', 'Microtask queue (Promise)', 'setInterval', 'DOM Render'],
    },
    correctIndex: 1,
    explanation: {
      uz: 'Har bir makro-vazifadan soʻng barcha microtasklar (Promise.then) toʻliq bajariladi.',
      ru: 'После каждой макрозадачи полностью очищается очередь микрозадач (Promise.then).',
      en: 'The entire microtask queue (Promise callbacks) drains immediately after each call stack finishes.',
    },
  },
  {
    id: 'q_dom_1',
    trackId: 'dom',
    prompt: {
      uz: 'Foydalanuvchi kiritgan matnni XSS xavfisiz DOM ga qoʻshish uchun qaysi xususiyat xavfsiz?',
      ru: 'Какое свойство безопасно вставляет пользовательский текст в DOM без риска XSS?',
      en: 'Which DOM property safely inserts untrusted user text without executing HTML scripts?',
    },
    options: {
      uz: ['innerHTML', 'outerHTML', 'textContent', 'document.write'],
      ru: ['innerHTML', 'outerHTML', 'textContent', 'document.write'],
      en: ['innerHTML', 'outerHTML', 'textContent', 'document.write'],
    },
    correctIndex: 2,
    explanation: {
      uz: 'textContent matnni oddiy tekst sifatida chiqaradi va teglarni bajarib yubormaydi.',
      ru: 'textContent отображает строку как обычный текст и не интерпретирует HTML-теги.',
      en: 'textContent treats input strictly as plain text and never parses HTML tags.',
    },
  },
  {
    id: 'q_react_1',
    trackId: 'react',
    prompt: {
      uz: 'useEffect ichidagi timer yoki listener xotira oqishini (memory leak) oldini olish uchun nima qilish kerak?',
      ru: 'Что нужно сделать в useEffect, чтобы предотвратить утечку памяти от таймера или слушателя?',
      en: 'How do you prevent memory leaks from timers or subscriptions created inside useEffect?',
    },
    options: {
      uz: [
        'Cleanup funksiyasini return qilish',
        'Yana bitta useState ochish',
        'window.reload() chaqirish',
        'Bogʻliqlik massivini olib tashlash',
      ],
      ru: [
        'Вернуть функцию очистки (cleanup)',
        'Создать ещё один useState',
        'Вызвать window.reload()',
        'Удалить массив зависимостей',
      ],
      en: [
        'Return a cleanup function',
        'Create another useState',
        'Call window.reload()',
        'Remove the dependency array',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'useEffect dan qaytarilgan funksiya komponent yopilganda yoki qayta ishlashdan oldin resurslarni tozalaydi.',
      ru: 'Функция очистки, возвращённая из useEffect, освобождает ресурсы при размонтировании компонента.',
      en: 'Returning a cleanup function ensures listeners and timers are cleared before re-running or unmounting.',
    },
  },
  {
    id: 'q_backend_1',
    trackId: 'backend',
    prompt: {
      uz: 'GEMINI_API_KEY kabi maxfiy kalitlarni qayerda saqlash va ishlatish shart?',
      ru: 'Где необходимо хранить и использовать секретные ключи вроде GEMINI_API_KEY?',
      en: 'Where must sensitive keys like GEMINI_API_KEY be stored and invoked?',
    },
    options: {
      uz: [
        'React komponenti ichida',
        'localStorage da',
        'Faqat server tomonda (process.env)',
        'HTML meta tegida',
      ],
      ru: [
        'Внутри React-компонента',
        'В localStorage',
        'Только на сервере (process.env)',
        'В HTML meta-теге',
      ],
      en: [
        'Inside a React component',
        'In localStorage',
        'Strictly on the server (process.env)',
        'In an HTML meta tag',
      ],
    },
    correctIndex: 2,
    explanation: {
      uz: 'Brauzer kodidagi har qanday kalit ommaga koʻrinadi; shu sabab AI soʻrovlar server proxy orqali bajariladi.',
      ru: 'Любой ключ в клиентском коде виден пользователю, поэтому запросы к AI должны идти через сервер.',
      en: 'Client code is public; keeping API keys strictly on the server protects credentials.',
    },
  },
];
