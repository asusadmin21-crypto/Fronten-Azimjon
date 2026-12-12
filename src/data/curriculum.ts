import { Lesson, Track } from '../types/learning';

export const TRACKS: Track[] = [
  {
    id: 'html',
    order: '01',
    title: {
      uz: 'HTML5 va Semantik Arxitektura',
      ru: 'HTML5 и Семантическая Архитектура',
      en: 'HTML5 & Semantic Architecture',
    },
    subtitle: {
      uz: 'Parser, Accessibility daraxti va resurslarni yuklash',
      ru: 'Парсер, дерево доступности и приоритет ресурсов',
      en: 'Parser mechanics, Accessibility tree & resource hints',
    },
    focusArea: { uz: 'Markup & A11y', ru: 'Разметка и A11y', en: 'Markup & A11y' },
  },
  {
    id: 'css',
    order: '02',
    title: {
      uz: 'CSS3 Joylashuv va Render Dvigateli',
      ru: 'CSS3 Макеты и Движок Отрисовки',
      en: 'CSS3 Layout & Composite Engine',
    },
    subtitle: {
      uz: 'BFC, Grid Subgrid va GPU qatlamlari',
      ru: 'BFC, Grid Subgrid и слои GPU-композитинга',
      en: 'BFC, Grid Subgrid & GPU composite layers',
    },
    focusArea: { uz: 'Layout & Paint', ru: 'Вёрстка и Paint', en: 'Layout & Paint' },
  },
  {
    id: 'javascript',
    order: '03',
    title: {
      uz: 'JavaScript Runtime va Asinxronlik',
      ru: 'JavaScript Runtime и Асинхронность',
      en: 'JavaScript Runtime & Async Mechanics',
    },
    subtitle: {
      uz: 'Closures, Event Loop, Microtask va Proxy',
      ru: 'Замыкания, Event Loop, микрозадачи и Proxy',
      en: 'Closures, Event Loop, Microtasks & Proxy',
    },
    focusArea: { uz: 'Core Engine', ru: 'Движок JS', en: 'Core Engine' },
  },
  {
    id: 'dom',
    order: '04',
    title: {
      uz: 'DOM Tuzilishi va Brauzer API',
      ru: 'DOM Архитектура и API Браузера',
      en: 'DOM Mastery & Browser APIs',
    },
    subtitle: {
      uz: 'Reflow oldini olish, Delegatsiya va Observerlar',
      ru: 'Защита от Reflow, делегирование и Observer API',
      en: 'Reflow prevention, Delegation & Observers',
    },
    focusArea: { uz: 'DOM Engine', ru: 'DOM Движок', en: 'DOM Engine' },
  },
  {
    id: 'react',
    order: '05',
    title: {
      uz: 'React Fiber, Hooklar va Arxitektura',
      ru: 'React Fiber, Хуки и Архитектура',
      en: 'React Fiber, Hooks & Architecture',
    },
    subtitle: {
      uz: 'Reconciliation, State Joylashuvi va Concurrent',
      ru: 'Согласование, локализация состояния и Concurrent',
      en: 'Reconciliation, State Colocation & Transitions',
    },
    focusArea: { uz: 'React Core', ru: 'Ядро React', en: 'React Core' },
  },
  {
    id: 'backend',
    order: '06',
    title: {
      uz: 'Frontendchi uchun Backend Asoslari',
      ru: 'Основы Backend для Frontend-инженера',
      en: 'Backend Essentials for Frontend Devs',
    },
    subtitle: {
      uz: 'HTTP Cache, CORS, Idempotent REST va JWT',
      ru: 'HTTP Cache, CORS, идемпотентный REST и JWT',
      en: 'HTTP Cache, CORS, Idempotent REST & JWT',
    },
    focusArea: { uz: 'API & Security', ru: 'API и Защита', en: 'API & Security' },
  },
];

export const LESSONS: Lesson[] = [
  // ================= TRACK 1: HTML5 =================
  {
    id: 'html-1',
    trackId: 'html',
    number: '1.1',
    durationMinutes: 6,
    level: { uz: 'Asosiy poydevor', ru: 'Фундамент', en: 'Foundation' },
    title: {
      uz: 'Semantik Landmark Daraxti va Brauzer Parseri',
      ru: 'Семантическое дерево ориентиров и парсер',
      en: 'Semantic Landmark Tree & HTML Parser',
    },
    summary: {
      uz: 'Brauzer HTML matnini qanday qilib bir vaqtda ham DOM, ham Accessibility (AOM) daraxtiga aylantirishi.',
      ru: 'Как браузер одновременно строит DOM и дерево доступности (AOM) из HTML-потока.',
      en: 'How the browser tokenizes HTML bytes into both the DOM and the Accessibility Object Model (AOM).',
    },
    mentalModel: {
      uz: '<div onClick> tugma emas. Brauzer <header>, <nav>, <main>, <article> va <button> teglaridan avtomatik klaviatura navigatsiyasi hamda ekran o‘quvchi xaritasini (AOM) quradi.',
      ru: '<div onClick> — не кнопка. Нативные теги <header>, <nav>, <main>, <article> и <button> автоматически формируют карту навигации для клавиатуры и скринридеров.',
      en: 'A clickable <div> is invisible to assistive tech. Native landmarks (<header>, <nav>, <main>, <button>) automatically wire focus order, Enter/Space activation, and screen-reader landmarks.',
    },
    rules: {
      uz: [
        'Har bir sahifada faqat bitta asosiy <main> bo‘lishi shart — bu foydalanuvchiga asosiy kontentga sakrash imkonini beradi.',
        'Harakat (action) uchun faqat <button type="button">, boshqa sahifaga o‘tish uchun esa faqat <a href> ishlating.',
        'Sarlavha darajalarini (h1 → h2 → h3) dizayn o‘lchami uchun emas, mantiqiy iyerarxiya uchun ketma-ket qo‘ying.',
      ],
      ru: [
        'На странице должен быть ровно один <main> — это главный ориентир для быстрого перехода к контенту.',
        'Для действий используйте <button type="button">, для навигации по URL — только <a href>.',
        'Соблюдайте строгую иерархию заголовков (h1 → h2 → h3) по смыслу, а не ради размера шрифта.',
      ],
      en: [
        'Use exactly one visible <main> landmark per document so assistive tools can skip navigation.',
        'Use <button type="button"> for in-page actions and <a href> exclusively for URL navigation.',
        'Maintain sequential heading levels (h1 → h2 → h3) for outline structure; style size with CSS.',
      ],
    },
    antiPatternLabel: {
      uz: 'Div-sho‘rva va klaviaturasiz tugma',
      ru: 'Div-суп без поддержки клавиатуры',
      en: 'Div-soup lacking keyboard & semantic roles',
    },
    antiPatternCode: `<div class="header">
  <div class="btn" onclick="submitOrder()">Buyurtma</div>
</div>`,
    productionLabel: {
      uz: 'Sof semantik landmark va tugma',
      ru: 'Чистый семантический ориентир и кнопка',
      en: 'Semantic landmark and native button',
    },
    productionCode: `<header>
  <nav aria-label="Primary">
    <a href="/catalog">Katalog</a>
  </nav>
</header>
<main>
  <button type="button" onClick={submitOrder}>
    Buyurtma berish
  </button>
</main>`,
    check: {
      question: {
        uz: 'Nima uchun modal oynani yopish tugmasi uchun <div onClick={close}> o‘rniga <button type="button"> ishlatish shart?',
        ru: 'Почему для кнопки закрытия модального окна нужен <button type="button"> вместо <div onClick={close}>?',
        en: 'Why must a modal close trigger use <button type="button"> instead of <div onClick={close}>?',
      },
      options: {
        uz: [
          '<div> tegi CSS Flexbox ichida ishlamaydi',
          '<button> avtomatik Tab fokusi, Enter/Space bosilishi va "button" rolini beradi',
          '<button> sahifa yuklanish tezligini 2 baravar oshiradi',
        ],
        ru: [
          'Тег <div> не работает внутри CSS Flexbox',
          '<button> автоматически даёт фокус по Tab, клик по Enter/Space и роль в AOM',
          '<button> ускоряет загрузку HTML в 2 раза',
        ],
        en: [
          '<div> elements cannot participate in CSS Flexbox',
          '<button> provides native Tab focus, Enter/Space activation, and an AOM button role',
          '<button> doubles HTML parsing speed',
        ],
      },
      correctIndex: 1,
      explanation: {
        uz: 'Native <button> elementi qo‘shimcha JavaScript kodisiz klaviatura fokusi, Enter/Space hodisasi va AOM rolini ta’minlaydi.',
        ru: 'Нативный <button> без лишнего JS обеспечивает фокусировку с клавиатуры, реакцию на Enter/Space и правильную роль.',
        en: 'Native <button> automatically handles keyboard focusability, Enter/Space key triggers, and exposes the button role to assistive APIs.',
      },
    },
  },
  {
    id: 'html-2',
    trackId: 'html',
    number: '1.2',
    durationMinutes: 7,
    level: { uz: 'Amaliy daraja', ru: 'Практика', en: 'Intermediate' },
    title: {
      uz: 'Formalar Validatsiyasi va ARIA Live Hududlar',
      ru: 'Нативная валидация форм и ARIA Live-регионы',
      en: 'Constraint Validation & ARIA Live Regions',
    },
    summary: {
      uz: 'JavaScript yozmasdan turib HTML5 cheklovlar API va dinamik xatolarni xabar berish mexanizmi.',
      ru: 'Использование встроенного Constraint Validation API и оповещения об асинхронных изменениях.',
      en: 'Leveraging native HTML5 Constraint Validation and aria-live announcements for dynamic UI feedback.',
    },
    mentalModel: {
      uz: 'Har bir <input> tegi o‘zining brauzer darajasidagi tekshiruvchisiga (ValidityState) ega. Dinamik xatolar esa aria-live="polite" orqali e’lon qilinadi.',
      ru: 'Каждый <input> содержит встроенный объект ValidityState. Динамические ошибки озвучиваются через aria-live="polite".',
      en: 'Every form control carries a native ValidityState object. Dynamic status updates require aria-live="polite" or role="alert" so updates are announced without moving focus.',
    },
    rules: {
      uz: [
        'Har bir kiritish maydonini aniq <label for="..."> bilan bog‘lang; placeholder hech qachon label o‘rnini bosmaydi.',
        'Klaviatura qulayligi uchun inputmode="numeric" va autocomplete="email" atributlaridan foydalaning.',
        'Serverdan kelgan xato xabarlarini inputga aria-describedby orqali bog‘lang.',
      ],
      ru: [
        'Всегда связывайте поле с <label for="...">; placeholder не заменяет подпись.',
        'Указывайте inputmode и autocomplete для мобильных клавиатур и автозаполнения.',
        'Связывайте текст ошибки с полем через aria-describedby и aria-invalid="true".',
      ],
      en: [
        'Always pair inputs with explicit <label for="...">; placeholders vanish on typing and fail contrast.',
        'Set inputmode and autocomplete attributes to optimize mobile keyboards and password managers.',
        'Connect validation error messages to the input via aria-describedby and aria-invalid="true".',
      ],
    },
    antiPatternLabel: {
      uz: 'Label va bog‘lanishsiz kiritish maydoni',
      ru: 'Поле без label и связи с ошибкой',
      en: 'Unlabeled input with disconnected error text',
    },
    antiPatternCode: `<input type="text" placeholder="Email kiriting" />
<span class="red-text">Email noto‘g‘ri</span>`,
    productionLabel: {
      uz: 'Bog‘langan label, aria-invalid va xato izohi',
      ru: 'Связанный label, aria-invalid и описание ошибки',
      en: 'Bound label, aria-invalid, and live error',
    },
    productionCode: `<label for="user-email">Elektron pochta</label>
<input
  id="user-email"
  type="email"
  autocomplete="email"
  aria-invalid="true"
  aria-describedby="email-err"
  required
/>
<p id="email-err" role="alert">To‘g‘ri email kiriting</p>`,
    check: {
      question: {
        uz: 'Foydalanuvchi telefon raqami kiritayotganda mobil qurilmada raqamli klaviatura chiqishi uchun qaysi atribut eng to‘g‘ri?',
        ru: 'Какой атрибут корректнее всего откроет цифровую клавиатуру на телефоне для ввода кода/номера?',
        en: 'Which attribute opens a numeric keypad on mobile without stripping leading zeros like type="number"?',
      },
      options: {
        uz: [
          'type="number"',
          'type="text" inputmode="numeric"',
          'pattern="digits"',
        ],
        ru: [
          'type="number"',
          'type="text" inputmode="numeric"',
          'pattern="digits"',
        ],
        en: [
          'type="number"',
          'type="text" inputmode="numeric"',
          'pattern="digits"',
        ],
      },
      correctIndex: 1,
      explanation: {
        uz: 'type="number" boshidagi nollarni o‘chirib yuboradi va skroll bilan qiymatni buzadi. inputmode="numeric" esa raqamli klaviatura berib, matnni saqlaydi.',
        ru: 'type="number" обрезает ведущие нули и меняется при скролле, а inputmode="numeric" вызывает цифровую клавиатуру безопасно.',
        en: 'type="number" strips leading zeros and alters values on mouse-wheel scroll; type="text" with inputmode="numeric" keeps exact digits.',
      },
    },
  },
  {
    id: 'html-3',
    trackId: 'html',
    number: '1.3',
    durationMinutes: 6,
    level: { uz: 'Yuqori daraja', ru: 'Продвинутый', en: 'Senior' },
    title: {
      uz: 'Resurs Prioriteti va Tanqidiy Yuklash Yo‘li',
      ru: 'Приоритет ресурсов и критический путь рендера',
      en: 'Resource Hints & Critical Rendering Path',
    },
    summary: {
      uz: '<head> ichidagi skript va shriftlar sahifa ochilish tezligini (LCP) qanday boshqarishi.',
      ru: 'Как скрипты, preload и fetchpriority в <head> управляют метрикой LCP.',
      en: 'How script defer/async, preload, and fetchpriority inside <head> control Largest Contentful Paint.',
    },
    mentalModel: {
      uz: 'Oddiy <script> HTML parserni to‘xtatib qo‘yadi. defer esa yuklashni parallel olib borib, DOM tayyor bo‘lgach tartib bilan ishga tushiradi.',
      ru: 'Обычный <script> блокирует парсер HTML. Атрибут defer грузит файл параллельно и запускает его строго после разбора DOM.',
      en: 'A blocking <script> halts the HTML tokenizer. Adding defer downloads scripts in parallel and executes them in document order right before DOMContentLoaded.',
    },
    rules: {
      uz: [
        'Barcha asosiy JS modullarda defer yoki type="module" ishlating — parser bloklanmasin.',
        'Birinchi ekrandagi asosiy rasm (LCP) uchun fetchpriority="high" qo‘ying, pastki rasmlarga esa loading="lazy" bering.',
        'Tashqi shrift serverlari uchun <link rel="preconnect"> qo‘shib, DNS + TLS vaqtini tejang.',
      ],
      ru: [
        'Используйте defer или type="module" для скриптов, чтобы не блокировать парсинг HTML.',
        'Для главного hero-изображения (LCP) ставьте fetchpriority="high", а для нижних картинок — loading="lazy".',
        'Добавляйте <link rel="preconnect"> для внешних доменов шрифтов и CDN.',
      ],
      en: [
        'Always use defer or type="module" on head scripts so HTML parsing never stalls.',
        'Mark above-the-fold LCP hero images with fetchpriority="high"; defer offscreen images with loading="lazy".',
        'Preconnect to critical third-party font/API origins to eliminate cold DNS + TLS handshake latency.',
      ],
    },
    antiPatternLabel: {
      uz: 'Parserni to‘xtatuvchi skript va kechikkan rasm',
      ru: 'Блокирующий скрипт и ленивый LCP-баннер',
      en: 'Render-blocking script & lazy-loaded LCP image',
    },
    antiPatternCode: `<head>
  <script src="/bundle.js"></script>
</head>
<img src="/hero.jpg" loading="lazy" />`,
    productionLabel: {
      uz: 'Parallel yuklash va LCP ustuvorligi',
      ru: 'Параллельная загрузка и приоритет LCP',
      en: 'Non-blocking module & prioritized LCP image',
    },
    productionCode: `<head>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <script type="module" src="/app.js"></script>
</head>
<img src="/hero.webp" fetchpriority="high" width="1200" height="675" alt="Hero" />`,
    check: {
      question: {
        uz: 'Agar bir nechta skript bir-biriga bog‘liq bo‘lsa (masalan: vendor.js keyin app.js), qaysi atribut ularning tartibini buzmaydi?',
        ru: 'Какой атрибут сохраняет строгий порядок выполнения зависимых скриптов без блокировки парсера?',
        en: 'Which script loading mode preserves execution order for dependent scripts without blocking HTML parsing?',
      },
      options: {
        uz: ['async', 'defer', 'nomodule'],
        ru: ['async', 'defer', 'nomodule'],
        en: ['async', 'defer', 'nomodule'],
      },
      correctIndex: 1,
      explanation: {
        uz: 'async kim birinchi yuklansa o‘shani ishga tushiradi (tartib buziladi). defer esa doim HTMLdagi tartibni saqlaydi.',
        ru: 'async запускает скрипт сразу после скачивания в случайном порядке, а defer строго сохраняет порядок из HTML.',
        en: 'async executes as soon as download finishes (breaking order); defer executes sequentially in document order.',
      },
    },
  },

  // ================= TRACK 2: CSS3 =================
  {
    id: 'css-1',
    trackId: 'css',
    number: '2.1',
    durationMinutes: 7,
    level: { uz: 'Asosiy poydevor', ru: 'Фундамент', en: 'Foundation' },
    title: {
      uz: 'Block Formatting Context va Flexbox O‘lchov Matematikasi',
      ru: 'BFC и математика размеров во Flexbox',
      en: 'Formatting Contexts & Flexbox Sizing Math',
    },
    summary: {
      uz: 'Nega ba’zan flex element ichidagi uzun matn konteynerni yorib chiqishi va flex-basis qanday hisoblanishi.',
      ru: 'Почему длинный текст ломает flex-контейнер и как на самом деле работает min-width: auto.',
      en: 'Why flex children overflow containers by default and how flex-grow, shrink, and min-width: auto interact.',
    },
    mentalModel: {
      uz: 'Flex elementlarining standart min-width qiymati 0 emas, balki auto (kontent kengligi). Shu sabab uzun kod yoki URL konteynerni kengaytirib yuboradi.',
      ru: 'По умолчанию у flex-элементов min-width: auto, а не 0. Поэтому длинный текст или блок кода растягивает карточку за пределы экрана.',
      en: 'Flex items default to min-width: auto, preventing them from shrinking below their intrinsic content width unless min-width: 0 is set.',
    },
    rules: {
      uz: [
        'Teng bo‘linuvchi ustunlar uchun flex: 1 1 0% yozing (flex-basis: 0% kontent kengligini tenglaydi).',
        'Matn qisqarishi (truncate) ishlashi uchun flex farzandga albatta min-width: 0 bering.',
        'Margin qulashi (margin collapse) faqat blok oqimida bo‘ladi; Flex va Grid ichida marginlar qo‘shilmaydi.',
      ],
      ru: [
        'Для равных колонок используйте flex: 1 1 0%, чтобы распределять всю ширину, а не только остаток.',
        'Чтобы сработал text-overflow: ellipsis внутри flex-элемента, задайте ему min-width: 0.',
        'Схлопывание внешних отступов (margin collapse) не происходит внутри Flex и Grid контекстов.',
      ],
      en: [
        'Use flex: 1 1 0% for truly equal columns rather than flex-basis: auto.',
        'Add min-width: 0 on any flex child that needs text truncation or internal scrolling.',
        'Create a new Block Formatting Context (display: flow-root) instead of overflow: hidden hacks to contain floats.',
      ],
    },
    antiPatternLabel: {
      uz: 'Kengayib ketgan flex ustuni',
      ru: 'Вылезающий flex-элемент',
      en: 'Overflowing flex item without min-width: 0',
    },
    antiPatternCode: `.row { display: flex; }
.title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis; /* Ishlamaydi! */
}`,
    productionLabel: {
      uz: 'min-width: 0 bilan to‘g‘ri qisqarish',
      ru: 'Корректное усечение с min-width: 0',
      en: 'Proper truncation with min-width: 0',
    },
    productionCode: `.row { display: flex; gap: 1rem; }
.content { min-width: 0; flex: 1; }
.title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}`,
    check: {
      question: {
        uz: 'Flexbox ichidagi elementda text-overflow: ellipsis ishlamay qolsa, birinchi bo‘lib qaysi CSS xossani qo‘shish kerak?',
        ru: 'Какое CSS-свойство нужно добавить flex-элементу, чтобы внутри него заработал text-overflow: ellipsis?',
        en: 'Which CSS property unlocks text-overflow: ellipsis inside a flex item?',
      },
      options: {
        uz: ['min-width: 0', 'flex-wrap: wrap', 'position: relative'],
        ru: ['min-width: 0', 'flex-wrap: wrap', 'position: relative'],
        en: ['min-width: 0', 'flex-wrap: wrap', 'position: relative'],
      },
      correctIndex: 0,
      explanation: {
        uz: 'min-width: 0 flex elementiga o‘zining ichki matnidan kichikroq bo‘lishga ruxsat beradi.',
        ru: 'min-width: 0 снимает ограничение min-width: auto и позволяет flex-элементу сжиматься.',
        en: 'Setting min-width: 0 overrides the default min-width: auto floor so overflow clipping can occur.',
      },
    },
  },
  {
    id: 'css-2',
    trackId: 'css',
    number: '2.2',
    durationMinutes: 7,
    level: { uz: 'Amaliy daraja', ru: 'Практика', en: 'Intermediate' },
    title: {
      uz: 'CSS Grid, minmax(0, 1fr) va Subgrid Moslashuvchanligi',
      ru: 'CSS Grid, minmax(0, 1fr) и магия Subgrid',
      en: 'CSS Grid Intrinsic Tracks & Subgrid Alignment',
    },
    summary: {
      uz: 'Media so‘rovlarsiz (media query) moslashuvchan panjara qurish va kartochkalar ichki chiziqlarini tekislash.',
      ru: 'Адаптивные сетки без медиа-запросов и сквозное выравнивание карточек через subgrid.',
      en: 'Building responsive grids without media queries and aligning nested card rows across tracks with subgrid.',
    },
    mentalModel: {
      uz: 'Oddiy 1fr aslida minmax(auto, 1fr) degani. Keng jadval yoki kod bloki uni cho‘zib yuboradi. minmax(0, 1fr) esa qat’iy teng taqsimlaydi.',
      ru: 'Запись 1fr на самом деле означает minmax(auto, 1fr). Безопасная равная колонка — это minmax(0, 1fr).',
      en: '1fr actually means minmax(auto, 1fr). Using minmax(0, 1fr) locks track distribution regardless of child content size.',
    },
    rules: {
      uz: [
        'Avto-moslashuvchan kartalar uchun grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)) ishlating.',
        'Kartochkalar sarlavhasi har xil uzunlikda bo‘lsa ham tugmalari bir chiziqda turishi uchun grid-template-rows: subgrid qo‘llang.',
        'Container Queries (@container) orqali komponentni ekran o‘lchamiga emas, o‘z konteyneriga moslang.',
      ],
      ru: [
        'Для адаптивных карточек используйте repeat(auto-fit, minmax(min(280px, 100%), 1fr)).',
        'Применяйте grid-template-rows: subgrid, чтобы кнопки в карточках разной высоты стояли на одном уровне.',
        'Используйте @container для адаптации компонентов под ширину родителя, а не всего экрана.',
      ],
      en: [
        'Use repeat(auto-fit, minmax(min(280px, 100%), 1fr)) to prevent mobile overflow below 280px.',
        'Use grid-template-rows: subgrid with grid-row: span 3 so card titles and footers align across neighbors.',
        'Prefer @container queries over @media queries for reusable components placed in sidebars or grids.',
      ],
    },
    antiPatternLabel: {
      uz: 'Kichik ekranda gorizontal skroll chiqaruvchi minmax',
      ru: 'minmax, вызывающий горизонтальный скролл',
      en: 'Fixed minmax causing narrow-screen overflow',
    },
    antiPatternCode: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
}`,
    productionLabel: {
      uz: 'Xavfsiz min() himoyasi va Subgrid',
      ru: 'Безопасная сетка с min() и Subgrid',
      en: 'Overflow-safe grid with min() and Subgrid',
    },
    productionCode: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 1.5rem;
}
.card {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 3;
}`,
    check: {
      question: {
        uz: '1fr o‘rniga minmax(0, 1fr) yozishning asosiy foydasi nimada?',
        ru: 'В чём главное преимущество minmax(0, 1fr) перед обычным 1fr?',
        en: 'What does minmax(0, 1fr) prevent compared to bare 1fr?',
      },
      options: {
        uz: [
          'Keng ichki elementlar (rasm, pre) grid ustunini cho‘zib yuborishini oldini oladi',
          'Grid elementlariga avtomatik soyalar qo‘shadi',
          'Internet Explorer 9 ni qo‘llab-quvvatlaydi',
        ],
        ru: [
          'Запрещает широкому контенту (pre, таблицы) растягивать колонку шире заданной доли',
          'Автоматически добавляет gap между строками',
          'Отключает GPU-ускорение',
        ],
        en: [
          'Prevents wide intrinsic content (like <pre> or tables) from expanding the track past its equal share',
          'Automatically enables subgrid inheritance',
          'Forces synchronous layout recalculation',
        ],
      },
      correctIndex: 0,
      explanation: {
        uz: 'minmax(0, 1fr) ustunning minimal chegarasini 0 ga tushiradi, natijada keng bloklar ustunni buzmaydi.',
        ru: 'Нижняя граница 0 не даёт широкому содержимому ломать пропорции колонок.',
        en: 'Setting the minimum track size to 0 lets the track shrink gracefully instead of expanding to fit unbreakable content.',
      },
    },
  },
  {
    id: 'css-3',
    trackId: 'css',
    number: '2.3',
    durationMinutes: 6,
    level: { uz: 'Yuqori daraja', ru: 'Продвинутый', en: 'Senior' },
    title: {
      uz: 'Stacking Context va 60fps GPU Kompozit Qatlamlari',
      ru: 'Контексты наложения и 60fps слои композитинга',
      en: 'Stacking Contexts & GPU Composite Layers',
    },
    summary: {
      uz: 'Nega z-index: 9999 ba’zan ishlamasligi va animatsiyalarni faqat GPU orqali silliq qilish.',
      ru: 'Почему z-index: 9999 иногда не помогает и какие свойства анимируются на GPU без лагов.',
      en: 'Why z-index: 9999 fails across isolated stacking contexts and why animations must stick to transform and opacity.',
    },
    mentalModel: {
      uz: 'transform, opacity < 1 yoki isolation: isolate yangi Stacking Context (qavat qutisi) yaratadi. Ichidagi z-index tashqaridagi qavatdan o‘tib keta olmaydi.',
      ru: 'transform, opacity < 1 или isolation: isolate создают новый Stacking Context. Внутренний z-index заперт внутри родителя.',
      en: 'Properties like transform, filter, opacity < 1, or isolation: isolate trap child z-index values inside a local stacking context.',
    },
    rules: {
      uz: [
        'Animatsiya uchun faqat transform va opacity ishlating; top/left/width/margin qayta hisoblash (Layout) chaqiradi.',
        'Katta ro‘yxatlardagi kartalar uchun isolation: isolate qo‘llab, keraksiz z-index jangini to‘xtating.',
        'will-change: transform ni hamma joyga emas, faqat murakkab animatsiya vaqtida bering (aks holda GPU xotirasi to‘ladi).',
      ],
      ru: [
        'Анимируйте только transform и opacity; изменение top/left/width вызывает дорогой перерасчёт Layout.',
        'Используйте isolation: isolate на компонентах, чтобы изолировать локальные z-index.',
        'Не ставьте will-change: transform на десятки элементов сразу — это перегружает видеопамять.',
      ],
      en: [
        'Animate exclusively transform and opacity to run entirely on the compositor thread at 60/120fps.',
        'Apply isolation: isolate on self-contained components so negative z-index backdrops stay inside.',
        'Avoid slapping will-change: transform globally; promote layers sparingly to protect GPU VRAM.',
      ],
    },
    antiPatternLabel: {
      uz: 'Har kadrda Layoutni buzadigan animatsiya',
      ru: 'Анимация, вызывающая Layout на каждом кадре',
      en: 'Layout-thrashing margin/left hover animation',
    },
    antiPatternCode: `.drawer {
  transition: left 0.3s ease;
  left: -300px;
}
.drawer.open { left: 0; }`,
    productionLabel: {
      uz: 'Faqat GPU kompozitorida ishlovchi animatsiya',
      ru: 'Плавная анимация только на GPU-композиторе',
      en: 'Compositor-only GPU transform animation',
    },
    productionCode: `.drawer {
  transform: translateX(-100%);
  transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
}
.drawer.open {
  transform: translateX(0);
}`,
    check: {
      question: {
        uz: 'Qaysi ikki CSS xossasi brauzerda Layout va Paint bosqichlarini chetlab o‘tib, to‘g‘ridan-to‘g‘ri Composite bosqichida ishlaydi?',
        ru: 'Какие два CSS-свойства анимируются напрямую в фазе Composite без пересчёта Layout и Paint?',
        en: 'Which two CSS properties bypass both Layout and Paint, running purely on the Compositor thread?',
      },
      options: {
        uz: ['width va height', 'transform va opacity', 'top va background-color'],
        ru: ['width и height', 'transform и opacity', 'top и background-color'],
        en: ['width and height', 'transform and opacity', 'top and background-color'],
      },
      correctIndex: 1,
      explanation: {
        uz: 'transform va opacity geometriya va piksel bo‘yashni qayta hisoblamaydi, shuning uchun ular eng tez va silliq ishlaydi.',
        ru: 'transform и opacity обрабатываются композитором GPU напрямую, обеспечивая стабильные 60fps.',
        en: 'transform and opacity operate on already-rasterized GPU textures, avoiding expensive main-thread Layout and Paint.',
      },
    },
  },

  // ================= TRACK 3: JAVASCRIPT =================
  {
    id: 'js-1',
    trackId: 'javascript',
    number: '3.1',
    durationMinutes: 8,
    level: { uz: 'Asosiy poydevor', ru: 'Фундамент', en: 'Foundation' },
    title: {
      uz: 'Lexical Scope, Closures va Xotira Oqishi (Memory Leaks)',
      ru: 'Лексическое окружение, замыкания и утечки памяти',
      en: 'Lexical Scope, Closures & Garbage Collection',
    },
    summary: {
      uz: 'Funksiya o‘zi yaratilgan muhitni qanday eslab qolishi va bu React hooklarida nimaga olib kelishi.',
      ru: 'Как функция удерживает ссылки на внешнюю область видимости и когда это вызывает утечки памяти.',
      en: 'How lexical environments keep outer variables alive after execution returns, and how detached references leak memory.',
    },
    mentalModel: {
      uz: 'Closure — bu funksiyaning o‘zi yaratilgan paytdagi o‘zgaruvchilarga bo‘lgan jonli havola sumkasi. Asosiy funksiya tugasa ham, ichki funksiya tirik ekan, xotira tozalanmaydi.',
      ru: 'Замыкание — это живая ссылка функции на окружение, где она была создана. Пока жива внутренняя функция, сборщик мусора не удалит эти данные.',
      en: 'A closure binds a function to its lexical environment. Even after the outer function pops off the call stack, referenced bindings remain in heap memory.',
    },
    rules: {
      uz: [
        'Closure qiymatni nusxalamaydi, o‘zgaruvchi katagiga jonli havola saqlaydi (let va var farqi shunda).',
        'Katta massiv yoki DOM tugunini closure ichida ushlab qolmaslik uchun event listenerlarni tozalang.',
        'Kesh (cache) uchun WeakMap ishlating: obyekt o‘chirilganda xotiradan avtomatik bo‘shaydi.',
      ],
      ru: [
        'Замыкание хранит живую ссылку на переменную, а не её снимок на момент создания.',
        'Всегда снимайте слушатели событий и таймеры, чтобы не удерживать в памяти целые ветки DOM.',
        'Для кэширования метаданных объектов используйте WeakMap — он не мешает сборке мусора.',
      ],
      en: [
        'Closures capture live variable bindings, not static snapshots (why let in loops creates distinct bindings).',
        'Detach event listeners and clear intervals to prevent closures from pinning large detached DOM trees.',
        'Use WeakMap for object-keyed caches so garbage collection reclaims entries automatically.',
      ],
    },
    antiPatternLabel: {
      uz: 'Kattagina obyektni xotirada ushlab qoluvchi global listener',
      ru: 'Утечка памяти через неочищенный глобальный обработчик',
      en: 'Unremoved global listener pinning heavy state',
    },
    antiPatternCode: `function attachAnalytics(heavyDataset) {
  window.addEventListener('resize', () => {
    console.log(heavyDataset.length);
  }); // Hech qachon o‘chirilmaydi!
}`,
    productionLabel: {
      uz: 'AbortController bilan bir zumda tozalash',
      ru: 'Мгновенная очистка через AbortController',
      en: 'Clean teardown with AbortController',
    },
    productionCode: `function attachAnalytics(heavyDataset) {
  const controller = new AbortController();
  window.addEventListener(
    'resize',
    () => console.log(heavyDataset.length),
    { signal: controller.signal }
  );
  return () => controller.abort();
}`,
    check: {
      question: {
        uz: 'Agar closure katta bir obyektga havola saqlab qolsa, Garbage Collector (GC) qachon uni xotiradan o‘chira oladi?',
        ru: 'Когда сборщик мусора (GC) сможет освободить объект, захваченный замыканием?',
        en: 'When can the V8 Garbage Collector reclaim an object referenced inside a closure?',
      },
      options: {
        uz: [
          'Tashqi funksiya tugashi bilanoq',
          'Ichki closure funksiyasiga ham barcha havolalar uzilgandan keyin',
          'Hech qachon o‘chirmaydi',
        ],
        ru: [
          'Сразу после завершения внешней функции',
          'Только когда исчезнут все ссылки на саму внутреннюю функцию-замыкание',
          'Никогда не удалит',
        ],
        en: [
          'Immediately when the outer function finishes returning',
          'Only after the inner closure function itself becomes unreachable',
          'Closures are never garbage collected',
        ],
      },
      correctIndex: 1,
      explanation: {
        uz: 'Closure ichki funksiya yashab turgan paytda tashqi o‘zgaruvchilarni tirik ushlab turadi; funksiya yo‘qolgach xotira bo‘shaydi.',
        ru: 'Пока доступна внутренняя функция, ссылки на замкнутые переменные живы для сборщика мусора.',
        en: 'Reachability flows through the closure: once the inner function has no live references, the captured scope becomes collectable.',
      },
    },
  },
  {
    id: 'js-2',
    trackId: 'javascript',
    number: '3.2',
    durationMinutes: 8,
    level: { uz: 'Amaliy daraja', ru: 'Практика', en: 'Intermediate' },
    title: {
      uz: 'Event Loop: Call Stack, Microtasks va Render Navbati',
      ru: 'Event Loop: Call Stack, микрозадачи и кадр рендера',
      en: 'Event Loop: Call Stack, Microtasks & rAF',
    },
    summary: {
      uz: 'Promise.then nima uchun setTimeout(..., 0) dan doim oldin bajarilishi va sahifa qachon chizilishi.',
      ru: 'Почему Promise.then всегда выполняется раньше setTimeout(..., 0) и когда браузер рисует кадр.',
      en: 'Exact execution ordering across synchronous frames, the microtask drain, requestAnimationFrame, and macrotasks.',
    },
    mentalModel: {
      uz: 'Har bir bitta Macrotask (masalan, klik yoki setTimeout) tugashi bilan brauzer Microtask navbatini (Promise.then, queueMicrotask) to‘liq bo‘shatadi, shundan keyingina keyingi kadrlarga o‘tadi.',
      ru: 'После каждой макрозадачи (клик, setTimeout) движок полностью очищает очередь микрозадач (Promise.then) до единой, и только потом переходит к рендеру или следующему таймеру.',
      en: 'After each macrotask empties the call stack, the engine drains the entire microtask queue (including newly queued microtasks) before painting or picking the next macrotask.',
    },
    rules: {
      uz: [
        'Cheksiz rekursiv Promise.then() asosiy oqimni (UI render) butunlay muzlatib qo‘yadi.',
        'Animatsiya va DOM o‘lchov o‘zgarishlarini requestAnimationFrame ichiga joylang — u aynan chizishdan oldin ishlaydi.',
        'Og‘ir hisob-kitoblarni (JSON parsing, saralash) Web Worker yoki scheduler.yield() orqali bo‘lib bajaring.',
      ],
      ru: [
        'Бесконечная цепочка микрозадач полностью блокирует отрисовку кадра и клики пользователя.',
        'Визуальные обновления DOM синхронизируйте с экраном через requestAnimationFrame.',
        'Тяжёлые вычисления (>50ms) разбивайте на порции или выносите в Web Worker.',
      ],
      en: [
        'Recursive microtask scheduling starves rendering and input events indefinitely.',
        'Schedule visual DOM updates in requestAnimationFrame so they run cleanly right before Paint.',
        'Break long CPU tasks (>50ms) into chunks or offload to Web Workers to keep INP responsive.',
      ],
    },
    antiPatternLabel: {
      uz: 'Mikrovazifa bilan ekranni muzlatish',
      ru: 'Блокировка рендера рекурсивной микрозадачей',
      en: 'Starving the paint loop with microtask recursion',
    },
    antiPatternCode: `function pump() {
  Promise.resolve().then(pump);
}
pump(); // Brauzer hech qachon rasm chiza olmaydi!`,
    productionLabel: {
      uz: 'Kadrga mos bo‘lingan asinxron ish',
      ru: 'Асинхронная разбивка по кадрам',
      en: 'Yielding control back to the browser frame',
    },
    productionCode: `async function processBatch(items) {
  for (let i = 0; i < items.length; i += 100) {
    processSlice(items.slice(i, i + 100));
    await new Promise((r) => setTimeout(r, 0));
  }
}`,
    check: {
      question: {
        uz: 'console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)); console.log(4); — chiqish tartibi qanday?',
        ru: 'В каком порядке выведутся числа: log(1), setTimeout(log(2), 0), Promise.then(log(3)), log(4)?',
        en: 'What is the console output order for: log(1); setTimeout(log(2), 0); Promise.then(log(3)); log(4);?',
      },
      options: {
        uz: ['1, 4, 2, 3', '1, 4, 3, 2', '1, 3, 4, 2'],
        ru: ['1, 4, 2, 3', '1, 4, 3, 2', '1, 3, 4, 2'],
        en: ['1, 4, 2, 3', '1, 4, 3, 2', '1, 3, 4, 2'],
      },
      correctIndex: 1,
      explanation: {
        uz: 'Avval sinxron kod (1, 4), keyin barcha Microtasklar (3), eng oxirida esa Macrotask (2) bajariladi.',
        ru: 'Сначала синхронный стек (1, 4), затем очередь микрозадач (3), и только потом макрозадача (2).',
        en: 'Synchronous statements run first (1, 4), then the microtask queue drains (3), then the macrotask executes (2).',
      },
    },
  },
  {
    id: 'js-3',
    trackId: 'javascript',
    number: '3.3',
    durationMinutes: 7,
    level: { uz: 'Yuqori daraja', ru: 'Продвинутый', en: 'Senior' },
    title: {
      uz: 'Prototip Zanjiri va Proxy Reaktivlik Mexanizmi',
      ru: 'Цепочка прототипов и реактивность на Proxy',
      en: 'Prototypal Delegation & Proxy Reactivity',
    },
    summary: {
      uz: 'JavaScript class aslida nima ekanligi va zamonaviy kutubxonalar Proxy yordamida o‘zgarishlarni qanday kuzatishi.',
      ru: 'Как на самом деле работают классы в JS через прототипы и как Proxy перехватывает чтение/запись.',
      en: 'How ES6 classes delegate via [[Prototype]] chains and how Proxy traps power reactive state tracking.',
    },
    mentalModel: {
      uz: 'Obyektdan xossa o‘qilganda JS uni topmasa, [[Prototype]] zanjiri bo‘ylab tepaga qidiradi. Proxy esa bu get/set operatsiyalarini tutib olib, obunachilarni uyg‘otadi.',
      ru: 'Если свойство не найдено в объекте, движок идёт вверх по цепочке [[Prototype]]. Proxy перехватывает операции чтения и записи на лету.',
      en: 'Property lookups walk the [[Prototype]] chain until null. Proxy wraps an object to intercept get/set/has operations transparently.',
    },
    rules: {
      uz: [
        'Object.hasOwn(obj, key) orqali xossa obyektning o‘ziniki yoki prototipdan kelganini tekshiring.',
        'Proxy ichida doim Reflect.get / Reflect.set ishlating — getterlardagi this konteksti buzilmasin.',
        'Ichki reaktivlik uchun chuqur nusxa olishda structuredClone() dan foydalaning.',
      ],
      ru: [
        'Проверяйте собственные свойства через Object.hasOwn(obj, key), чтобы не задеть прототип.',
        'Внутри ловушек Proxy всегда вызывайте Reflect.get / Reflect.set для правильной передачи receiver (this).',
        'Для глубокого клонирования структур данных используйте нативный structuredClone().',
      ],
      en: [
        'Use Object.hasOwn(obj, key) instead of obj.hasOwnProperty to avoid prototype pollution edge cases.',
        'Forward Proxy traps with Reflect.get(target, prop, receiver) so getters preserve proper `this` binding.',
        'Use structuredClone() for deep cloning objects, Dates, Maps, and Sets without JSON stringify data loss.',
      ],
    },
    antiPatternLabel: {
      uz: 'Reflect siz noto‘g‘ri Proxy getter',
      ru: 'Proxy без Reflect теряет контекст getter',
      en: 'Proxy trap dropping receiver context without Reflect',
    },
    antiPatternCode: `const proxy = new Proxy(user, {
  get(target, prop) {
    return target[prop]; // Getterda 'this' asl obyektga bog‘lanib qoladi!
  }
});`,
    productionLabel: {
      uz: 'Reflect bilan xavfsiz kuzatuv',
      ru: 'Корректный перехват через Reflect',
      en: 'Receiver-safe Proxy trap with Reflect',
    },
    productionCode: `const reactive = (obj, onChange) =>
  new Proxy(obj, {
    get(target, prop, receiver) {
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      const ok = Reflect.set(target, prop, value, receiver);
      if (ok) onChange(prop, value);
      return ok;
    },
  });`,
    check: {
      question: {
        uz: 'Proxy get/set traplari ichida to‘g‘ridan-to‘g‘ri target[prop] o‘rniga Reflect.get/set ishlatishning sababi nima?',
        ru: 'Зачем внутри ловушек Proxy использовать Reflect.get/set вместо target[prop]?',
        en: 'Why should Proxy traps delegate via Reflect.get(target, prop, receiver)?',
      },
      options: {
        uz: [
          'Getter ichidagi `this` qiymati asl obyekt emas, balki Proxy (receiver) bo‘lib qolishi uchun',
          'Reflect JavaScript kodini C++ ga kompilatsiya qiladi',
          'Proxy faqat massivlar bilan ishlashi uchun',
        ],
        ru: [
          'Чтобы внутри getter-свойств `this` указывал на Proxy (receiver), а не на исходный объект',
          'Чтобы код выполнялся без Event Loop',
          'Иначе Proxy не работает со строками',
        ],
        en: [
          'It preserves the `receiver` as `this` inside getters so nested reactive reads stay tracked',
          'It compiles JavaScript into WebAssembly',
          'target[prop] throws a SyntaxError in strict mode',
        ],
      },
      correctIndex: 0,
      explanation: {
        uz: 'Reflect.get uchinchi argument (receiver) orqali getter ichidagi `this`ni Proxyga yo‘naltiradi.',
        ru: 'Передача receiver в Reflect.get гарантирует, что вложенные обращения через `this` тоже пройдут через Proxy.',
        en: 'Passing `receiver` ensures `this.otherProp` inside a getter still passes through the Proxy trap.',
      },
    },
  },

  // ================= TRACK 4: DOM MASTERY =================
  {
    id: 'dom-1',
    trackId: 'dom',
    number: '4.1',
    durationMinutes: 7,
    level: { uz: 'Asosiy poydevor', ru: 'Фундамент', en: 'Foundation' },
    title: {
      uz: 'Layout Thrashing, Reflow va DocumentFragment',
      ru: 'Layout Thrashing, Reflow и DocumentFragment',
      en: 'Layout Thrashing, Reflow & DocumentFragment',
    },
    summary: {
      uz: 'Siklda DOM o‘qish va yozishni aralashtirish nega brauzerni sekinlashtirishi va buni qanday to‘xtatish.',
      ru: 'Почему чередование чтения геометрии и записи стилей в цикле вызывает принудительный Reflow.',
      en: 'Why interleaving geometric reads and DOM writes triggers forced synchronous layouts and how to batch updates.',
    },
    mentalModel: {
      uz: 'Agar siz element uslubini o‘zgartirib, darhol offsetHeight ni o‘qisangiz, brauzer navbatni kutmay, majburan butun sahifa geometriyasini qayta hisoblaydi (Forced Reflow).',
      ru: 'Если сразу после изменения стиля прочитать offsetHeight, браузер вынужден немедленно пересчитать геометрию всей страницы (Forced Reflow).',
      en: 'Reading layout metrics (offsetWidth, getBoundingClientRect) immediately after mutating styles forces the browser to flush layout synchronously.',
    },
    rules: {
      uz: [
        'Barcha DOM o‘qishlarni (read) bitta guruhga, barcha yozishlarni (write) keyingi guruhga ajrating.',
        '100 ta element qo‘shishda har birini alohida appendChild qilmang — DocumentFragment yoki replaceChildren ishlating.',
        'Animatsiyali elementlar o‘lchamini har kadrda offsetTop bilan o‘lchamang.',
      ],
      ru: [
        'Группируйте все чтения геометрии DOM отдельно от всех операций записи стилей.',
        'Для массовой вставки узлов собирайте их в DocumentFragment и вставляйте за один вызов.',
        'Избегайте чтения getBoundingClientRect() внутри циклов анимации.',
      ],
      en: [
        'Batch all geometric DOM reads before mutating styles or classes.',
        'Stage bulk node insertions inside a DocumentFragment (or element.append(...nodes)) to trigger a single reflow.',
        'Avoid querying offsetHeight or scrollTop inside animation loops.',
      ],
    },
    antiPatternLabel: {
      uz: 'Har iteratsiyada majburiy Reflow chaqiruvchi sikl',
      ru: 'Принудительный Reflow на каждой итерации цикла',
      en: 'Read-after-write layout thrashing loop',
    },
    antiPatternCode: `cards.forEach((card) => {
  const h = card.offsetHeight; // O‘QISH (Reflow!)
  card.style.height = h + 10 + 'px'; // YOZISH
});`,
    productionLabel: {
      uz: 'Avval barcha o‘qish, keyin barcha yozish',
      ru: 'Сначала все чтения, затем все записи',
      en: 'Batched reads followed by batched writes',
    },
    productionCode: `const heights = cards.map((card) => card.offsetHeight);
requestAnimationFrame(() => {
  cards.forEach((card, i) => {
    card.style.height = heights[i] + 10 + 'px';
  });
});`,
    check: {
      question: {
        uz: '1000 ta <li> elementini <ul> ichiga eng tez va bitta Reflow bilan qo‘shish usuli qaysi?',
        ru: 'Какой способ быстрее всего добавит 1000 элементов <li> в <ul> за один Reflow?',
        en: 'Which technique inserts 1000 <li> items into a <ul> with only a single layout pass?',
      },
      options: {
        uz: [
          'Har bir iteratsiyada ul.appendChild(li) chaqirish',
          'Barcha elementlarni DocumentFragment ga yig‘ib, oxirida ul.appendChild(fragment) qilish',
          'Har safar ul.innerHTML += "<li>...</li>" yozish',
        ],
        ru: [
          'Вызывать ul.appendChild(li) на каждой итерации',
          'Собрать узлы в DocumentFragment и вставить его в ul один раз',
          'Использовать ul.innerHTML += "<li>...</li>" в цикле',
        ],
        en: [
          'Calling ul.appendChild(li) inside every loop iteration',
          'Appending nodes to a DocumentFragment, then appending the fragment once',
          'Concatenating ul.innerHTML += "<li>...</li>" inside the loop',
        ],
      },
      correctIndex: 1,
      explanation: {
        uz: 'DocumentFragment xotirada yengil konteyner sifatida turadi va DOMga ulanganda ichidagi barcha tugunlarni bir yo‘la ko‘chiradi. innerHTML += esa har safar butun DOMni qaytadan parse qiladi.',
        ru: 'DocumentFragment работает в памяти вне живого DOM и переносит все узлы за одну операцию.',
        en: 'DocumentFragment lives off-DOM and transfers all its children in one atomic DOM mutation without re-parsing HTML.',
      },
    },
  },
  {
    id: 'dom-2',
    trackId: 'dom',
    number: '4.2',
    durationMinutes: 6,
    level: { uz: 'Amaliy daraja', ru: 'Практика', en: 'Intermediate' },
    title: {
      uz: 'Event Capture, Bubbling va Event Delegation',
      ru: 'Фазы Capture, Bubbling и Делегирование событий',
      en: 'Event Capture, Bubbling & Delegation',
    },
    summary: {
      uz: 'Hodisa DOM daraxtida qanday sayohat qilishi, target vs currentTarget farqi va 1 ta listener bilan minglab tugmalarni boshqarish.',
      ru: 'Путь события по дереву DOM, разница target и currentTarget, управление списками через один обработчик.',
      en: 'How events travel through capture, target, and bubble phases, and how delegation scales to thousands of items.',
    },
    mentalModel: {
      uz: 'Hodisa avval windowdan pastga (Capture), keyin nishonning o‘ziga (Target), so‘ngra yana tepaga (Bubble) ko‘tariladi. e.target — bosilgan tugma, e.currentTarget — listener osilgan ota element.',
      ru: 'Событие идёт сверху вниз (Capture), достигает цели (Target) и всплывает обратно (Bubble). e.target — где кликнули, e.currentTarget — где висит обработчик.',
      en: 'Events descend during Capture, fire on Target, then ascend during Bubble. e.target is the deepest origin node; e.currentTarget is the node owning the listener.',
    },
    rules: {
      uz: [
        'Ro‘yxatdagi har bir tugmaga alohida listener qo‘ymang; ota konteynerda event.target.closest("[data-action]") ishlating.',
        'Scroll va touchstart listenerlarda { passive: true } bering — brauzer skrollni bloklamasdan ishlaydi.',
        'stopPropagation() ni faqat zarur joyda ishlating, aks holda tashqi analytics yoki dropdown yopish tizimlari buziladi.',
      ],
      ru: [
        'Вешайте один слушатель на родителя и находите кнопку через event.target.closest("[data-id]").',
        'Добавляйте { passive: true } для scroll/wheel/touchstart, чтобы не тормозить скролл.',
        'Остерегайтесь stopPropagation() — оно ломает глобальное закрытие меню по клику вне элемента.',
      ],
      en: [
        'Attach one listener to the parent container and match targets safely with event.target.closest("[data-action]").',
        'Pass { passive: true } on scroll and touch listeners so the compositor can scroll immediately.',
        'Use stopPropagation() sparingly; overuse breaks global Escape/outside-click handlers.',
      ],
    },
    antiPatternLabel: {
      uz: 'Har bir qatorga alohida listener va target xatosi',
      ru: 'Сотни слушателей и проверка только по e.target',
      en: 'Per-row listeners & brittle e.target check',
    },
    antiPatternCode: `document.querySelectorAll('.del-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') deleteRow(); // <svg> bosilsa ishlamaydi!
  });
});`,
    productionLabel: {
      uz: 'closest() bilan xavfsiz Event Delegation',
      ru: 'Надёжное делегирование через closest()',
      en: 'Resilient delegation with closest()',
    },
    productionCode: `listEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-delete-id]');
  if (!btn || !listEl.contains(btn)) return;
  deleteRow(btn.dataset.deleteId);
});`,
    check: {
      question: {
        uz: 'Tugma ichida <svg> ikonkasi bo‘lsa va foydalanuvchi aynan ikonka ustiga bossa, event.target nimani ko‘rsatadi?',
        ru: 'Если внутри <button> лежит <svg> и пользователь кликнул прямо по иконке, чему равен event.target?',
        en: 'When a user clicks an <svg> icon nested inside a <button>, what is event.target?',
      },
      options: {
        uz: [
          'Doim <button> elementini',
          '<svg> (yoki ichidagi <path>) elementini; shuning uchun closest("button") kerak',
          'document.body ni',
        ],
        ru: [
          'Всегда <button>',
          'Элемент <svg> или <path>, поэтому надёжнее искать кнопку через closest("button")',
          'Всегда window',
        ],
        en: [
          'Always the <button> element',
          'The <svg> or <path> element, which is why closest("button") is required',
          'The parent list container',
        ],
      },
      correctIndex: 1,
      explanation: {
        uz: 'event.target doim eng ichki bosilgan tugunni qaytaradi, e.currentTarget esa listener osilgan tugunni.',
        ru: 'event.target всегда указывает на самый глубокий узел под курсором, а closest() поднимается до нужной кнопки.',
        en: 'event.target is always the deepest clicked node; closest("button") reliably walks up to the semantic button.',
      },
    },
  },
  {
    id: 'dom-3',
    trackId: 'dom',
    number: '4.3',
    durationMinutes: 6,
    level: { uz: 'Yuqori daraja', ru: 'Продвинутый', en: 'Senior' },
    title: {
      uz: 'IntersectionObserver va MutationObserver Quvvati',
      ru: 'IntersectionObserver и MutationObserver',
      en: 'IntersectionObserver & MutationObserver',
    },
    summary: {
      uz: 'Scroll listenerlarsiz cheksiz yuklash (infinite scroll), ko‘rinish kuzatuvi va DOM o‘zgarishlarini tutish.',
      ru: 'Отслеживание видимости без событий скролла и реакция на изменения DOM-узлов асинхронно.',
      en: 'Zero-jank viewport visibility tracking, lazy hydration, and asynchronous DOM tree mutation monitoring.',
    },
    mentalModel: {
      uz: 'window.onscroll har piksel siljiganda asosiy oqimni band qiladi. IntersectionObserver esa brauzerning ichki keshidan faqat element ekranga kirganda xabar beradi.',
      ru: 'Обработчик scroll срабатывает десятки раз в секунду. IntersectionObserver асинхронно уведомляет только в момент пересечения границы видимости.',
      en: 'Scroll listeners fire on the main thread every pixel; IntersectionObserver asynchronously notifies only when visibility thresholds cross.',
    },
    rules: {
      uz: [
        'Rasmlarni kech yuklash, cheksiz ro‘yxat va faol menyu bo‘limini aniqlashda doim IntersectionObserver ishlating.',
        'Element ko‘rinib bo‘lgach, observer.unobserve(entry.target) bilan resursni bo‘shating.',
        'Uchinchi tomon skriptlari DOMga element qo‘shganini bilish uchun MutationObserver dan foydalaning.',
      ],
      ru: [
        'Для бесконечной прокрутки и анимаций появления используйте IntersectionObserver вместо scroll.',
        'После однократной загрузки отключайте наблюдение через observer.unobserve(entry.target).',
        'Для отслеживания изменений атрибутов или дочерних узлов используйте MutationObserver.',
      ],
      en: [
        'Replace scroll + getBoundingClientRect() checks with IntersectionObserver + rootMargin.',
        'Call observer.unobserve(target) for one-shot triggers like lazy loading or reveal animations.',
        'Always call observer.disconnect() inside cleanup functions to avoid memory leaks.',
      ],
    },
    antiPatternLabel: {
      uz: 'Scroll hodisasi ichida qimmat geometriya o‘lchovi',
      ru: 'Тяжёлый getBoundingClientRect внутри события scroll',
      en: 'Polling getBoundingClientRect on every scroll event',
    },
    antiPatternCode: `window.addEventListener('scroll', () => {
  const rect = sentinel.getBoundingClientRect();
  if (rect.top < window.innerHeight) loadMore();
});`,
    productionLabel: {
      uz: 'Asosiy oqimni bo‘shatuvchi IntersectionObserver',
      ru: 'Лёгкий и асинхронный IntersectionObserver',
      en: 'Main-thread-free IntersectionObserver sentinel',
    },
    productionCode: `const io = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) loadMore();
  },
  { rootMargin: '200px' }
);
io.observe(sentinel);`,
    check: {
      question: {
        uz: 'IntersectionObserver sozlamasidagi rootMargin: "200px" nimani anglatadi?',
        ru: 'Что делает параметр rootMargin: "200px" в IntersectionObserver?',
        en: 'What does rootMargin: "200px" accomplish in IntersectionObserver?',
      },
      options: {
        uz: [
          'Element ekranga kirishidan 200px oldin oldindan yuklashni boshlaydi',
          'Elementga 200px tashqi margin qo‘shadi',
          'Kuzatuvni 200 millisekundga kechiktiradi',
        ],
        ru: [
          'Срабатывает заранее, когда элемент находится в 200px от видимой области',
          'Добавляет элементу CSS-отступ 200px',
          'Задерживает колбэк на 200 миллисекунд',
        ],
        en: [
          'Expands the intersection box by 200px so preloading triggers before the element enters the viewport',
          'Applies a 200px CSS margin to the target node',
          'Throttles observer callbacks to every 200ms',
        ],
      },
      correctIndex: 0,
      explanation: {
        uz: 'rootMargin ko‘rinish chegarasini 200px ga kengaytiradi, shu bois rasm yoki ma’lumot foydalanuvchi yetib kelmasidan oldin tayyor bo‘ladi.',
        ru: 'rootMargin расширяет виртуальную рамку области просмотра, позволяя подгрузить данные заранее.',
        en: 'rootMargin grows the viewport bounding box so data or images start fetching 200px before scrolling into view.',
      },
    },
  },

  // ================= TRACK 5: REACT =================
  {
    id: 'react-1',
    trackId: 'react',
    number: '5.1',
    durationMinutes: 8,
    level: { uz: 'Asosiy poydevor', ru: 'Фундамент', en: 'Foundation' },
    title: {
      uz: 'Reconciliation, Fiber Tugunlari va Key Qoidasi',
      ru: 'Reconciliation, узлы Fiber и роль атрибута key',
      en: 'Reconciliation, Fiber Identity & Keys',
    },
    summary: {
      uz: 'React Virtual DOM ni haqiqiy DOMga qanday solishtirishi va nima uchun massiv indeksi key sifatida xavfli ekanligi.',
      ru: 'Как React сравнивает деревья Fiber и почему индекс массива в качестве key ломает состояние элементов.',
      en: 'How React matches Fiber nodes by type and key across renders, and why array indices corrupt stateful lists.',
    },
    mentalModel: {
      uz: 'React komponentni uning daraxtdagi o‘rni (position) + turi (type) + key qiymati bilan taniydi. Agar key o‘zgarsa, React eski DOM va stateni yo‘q qilib, noldan yaratadi.',
      ru: 'React определяет идентичность компонента по позиции в дереве + типу + key. Смена key полностью уничтожает и пересоздаёт компонент и его state.',
      en: 'React identifies a Fiber by (position + element type + key). Changing key forces an unmount/remount, wiping local state and DOM nodes.',
    },
    rules: {
      uz: [
        'Ro‘yxat tartibi o‘zgarganda, qo‘shilganda yoki o‘chirilganda hech qachon key={index} bermang — barqaror ID ishlating.',
        'Komponent funksiyasi ichida boshqa komponent funksiyasini e’lon qilmang — har renderda yangi funksiya bo‘lib, state o‘chib ketadi.',
        'Ataylab formani tozalash uchun <Form key={userId} /> usulidan foydalanish — Reactning eng toza texnikasi.',
      ],
      ru: [
        'Никогда не используйте key={index} в изменяемых списках — только стабильный уникальный ID.',
        'Не объявляйте компоненты внутри других компонентов — они будут пересоздаваться при каждом рендере.',
        'Смена key (например, <Profile key={userId} />) — идеальный способ чистого сброса состояния без useEffect.',
      ],
      en: [
        'Never use array index as key when items can reorder, filter, or prepend — use a stable domain ID.',
        'Never define a child component function inside a parent component body; it remounts every render.',
        'Intentionally changing key (e.g. <EditForm key={itemId} />) is the cleanest way to reset component state without useEffect.',
      ],
    },
    antiPatternLabel: {
      uz: 'Indeksli key bilan aralashib ketuvchi input qiymatlari',
      ru: 'key={index} путает локальное состояние при вставке',
      en: 'Array index key corrupting input state on prepend',
    },
    antiPatternCode: `{items.map((item, index) => (
  <TodoRow key={index} item={item} />
))}`,
    productionLabel: {
      uz: 'Barqaror ID bilan aniq Fiber bog‘lanishi',
      ru: 'Стабильный ID для точного сопоставления Fiber',
      en: 'Stable domain ID preserving Fiber identity',
    },
    productionCode: `{items.map((item) => (
  <TodoRow key={item.id} item={item} />
))}`,
    check: {
      question: {
        uz: 'Agar 3 ta elementli ro‘yxatning boshiga yangi element qo‘shilsa va key={index} ishlatilgan bo‘lsa, nima sodir bo‘ladi?',
        ru: 'Что произойдёт, если добавить элемент в начало списка, где использован key={index}?',
        en: 'What breaks when prepending a new item to a stateful list keyed by array index?',
      },
      options: {
        uz: [
          'React xatolik berib to‘xtab qoladi',
          'Barcha eski elementlarning ichki state (masalan, input matni) bitta qatorga siljib aralashib ketadi',
          'React faqat bitta yangi tugun yaratadi va state to‘g‘ri qoladi',
        ],
        ru: [
          'React выбросит исключение',
          'Внутреннее состояние старых строк (например, введённый текст) сместится на чужие элементы',
          'Браузер заблокирует рендер',
        ],
        en: [
          'React throws a runtime error',
          'Existing DOM/state at index 0 stays attached to the new item, shifting local state onto wrong items',
          'React automatically detects the shift by text content',
        ],
      },
      correctIndex: 1,
      explanation: {
        uz: 'Chunki index 0 endi yangi elementga tegishli bo‘lib qoladi va React eski 0-Fiberning stateni yangi elementga bog‘lab qo‘yadi.',
        ru: 'Индекс 0 теперь соответствует новому объекту, но React сопоставляет старый Fiber с key=0 и оставляет его state на месте.',
        en: 'Fiber key=0 now pairs with the newly prepended data item, keeping the old DOM/state attached to the wrong row.',
      },
    },
  },
  {
    id: 'react-2',
    trackId: 'react',
    number: '5.2',
    durationMinutes: 8,
    level: { uz: 'Amaliy daraja', ru: 'Практика', en: 'Intermediate' },
    title: {
      uz: 'Stale Closures, useEffect Tozalash va useTransition',
      ru: 'Устаревшие замыкания, очистка useEffect и useTransition',
      en: 'Stale Closures, Effect Cleanup & Transitions',
    },
    summary: {
      uz: 'Eski state qiymatida qotib qolish (stale closure), poyga holatlari (race condition) va UI ni qotirmasdan yangilash.',
      ru: 'Проблема устаревших замыканий в эффектах, гонка сетевых запросов и неблокирующий useTransition.',
      en: 'Fixing stale closure captures, preventing async fetch race conditions, and keeping typing responsive with useTransition.',
    },
    mentalModel: {
      uz: 'Har bir render — o‘zining alohida props va state qiymatlariga ega surat (snapshot). Bo‘sh [] dependency bilan olingan effect faqat birinchi suratni ko‘radi.',
      ru: 'Каждый рендер — это независимый снимок props и state. Эффект с [] видит только значения самого первого снимка.',
      en: 'Each render has its own snapshot of props and state. An interval or listener closed over [] reads render #1 values forever unless using functional updates or refs.',
    },
    rules: {
      uz: [
        'Oldingi statega tayanib yangilashda doim funksional shakl ishlating: setCount(c => c + 1).',
        'useEffect ichidagi fetch so‘rovlarida AbortController bilan tozalash yozing — eski javob yangisining ustiga yozilmasin.',
        'Katta ro‘yxatni filtrlashda kiritish maydoni qotmasligi uchun startTransition() dan foydalaning.',
      ],
      ru: [
        'При обновлении на основе предыдущего значения используйте колбэк: setCount(c => c + 1).',
        'Отменяйте устаревшие fetch-запросы в функции очистки useEffect через AbortController.',
        'Оборачивайте тяжёлые обновления фильтрации в startTransition, чтобы ввод текста оставался мгновенным.',
      ],
      en: [
        'Use functional state updates setCount(prev => prev + 1) inside timers or async callbacks.',
        'Pass an AbortController signal into fetch inside useEffect and abort in the cleanup return.',
        'Wrap expensive secondary UI state updates in startTransition so high-priority typing never lags.',
      ],
    },
    antiPatternLabel: {
      uz: 'Race condition va eski qiymat tuzog‘i',
      ru: 'Гонка запросов без отмены и устаревшее замыкание',
      en: 'Fetch race condition without abort cleanup',
    },
    antiPatternCode: `useEffect(() => {
  fetch('/api/search?q=' + query)
    .then(r => r.json())
    .then(setResults); // Sekin eski so‘rov yangisini bosib ketishi mumkin!
}, [query]);`,
    productionLabel: {
      uz: 'AbortController bilan toza effect',
      ru: 'Защищённый эффект с AbortController',
      en: 'Race-free effect with AbortController cleanup',
    },
    productionCode: `useEffect(() => {
  const ac = new AbortController();
  fetch('/api/search?q=' + encodeURIComponent(query), { signal: ac.signal })
    .then(r => r.json())
    .then(setResults)
    .catch(err => { if (err.name !== 'AbortError') setError(err); });
  return () => ac.abort();
}, [query]);`,
    check: {
      question: {
        uz: 'Foydalanuvchi "re" deb yozganda birinchi so‘rov sekin kelib, "react" so‘rovi tezroq kelgan bo‘lsa, natija buzilmasligi uchun nima qilish kerak?',
        ru: 'Как защититься от ситуации, когда медленный ответ на запрос "re" приходит позже быстрого ответа на "react"?',
        en: 'How do you prevent a slower response for "re" from overwriting a faster response for "react"?',
      },
      options: {
        uz: [
          'useEffect tozalash funksiyasida AbortController.abort() (yoki ignore flag) ishlatish',
          'useLayoutEffect ga o‘tkazish',
          'State o‘rniga var ishlatish',
        ],
        ru: [
          'Отменять предыдущий запрос в cleanup-функции useEffect через AbortController',
          'Заменить useEffect на useLayoutEffect',
          'Использовать React.memo',
        ],
        en: [
          'Abort the superseded request (or set an ignore boolean) in the useEffect cleanup function',
          'Switch from useEffect to useLayoutEffect',
          'Wrap the component in React.memo',
        ],
      },
      correctIndex: 0,
      explanation: {
        uz: 'query o‘zgarganda React avval oldingi effectning cleanup funksiyasini chaqiradi va eski so‘rovni bekor qiladi.',
        ru: 'При изменении query React сначала вызывает функцию очистки старого эффекта, отменяя неактуальный запрос.',
        en: 'React runs the previous cleanup before firing the next effect, aborting or ignoring the stale response.',
      },
    },
  },
  {
    id: 'react-3',
    trackId: 'react',
    number: '5.3',
    durationMinutes: 7,
    level: { uz: 'Yuqori daraja', ru: 'Продвинутый', en: 'Senior' },
    title: {
      uz: 'State Joylashuvi (Colocation) va Memoizatsiya Chegaralari',
      ru: 'Локализация состояния и границы мемоизации',
      en: 'State Colocation & Memoization Boundaries',
    },
    summary: {
      uz: 'Hamma joyga useMemo yozmasdan turib React ilovasini qanday tezlashtirish (Composition va Colocation).',
      ru: 'Как ускорять React без тотального оборачивания в useMemo за счёт композиции и локализации state.',
      en: 'Accelerating React apps structurally via state colocation and children composition before reaching for React.memo.',
    },
    mentalModel: {
      uz: 'State qancha pastda (faqat o‘zi kerak bo‘lgan komponentda) tursa, ota va qo‘shni komponentlar umuman qayta chizilmaydi. Komponentga children sifatida berilgan JSX ham ota state o‘zgarganda qayta render bo‘lmaydi.',
      ru: 'Чем ближе state к месту его использования, тем меньше ветка перерисовки. Передача тяжёлых блоков через prop children полностью защищает их от лишних рендеров родителя.',
      en: 'Moving state down isolates re-renders to the leaf subtree. Passing expensive trees via `children` props lets the parent re-render without recreating child elements.',
    },
    rules: {
      uz: [
        'Hisoblab chiqiladigan qiymatlarni (masalan: filteredItems) hech qachon alohida state + useEffect qilmang — render ichida to‘g‘ridan-to‘g‘ri hisoblang.',
        'useMemo/useCallback ni faqat og‘ir hisoblash yoki React.memo bilan o‘ralgan farzandga uzatilganda ishlating.',
        'Modal ochilish holati kabi mahalliy stateni butun App komponentiga ko‘tarmang.',
      ],
      ru: [
        'Никогда не дублируйте вычисляемые данные в отдельном state + useEffect — считайте их прямо во время рендера.',
        'Применяйте useCallback только для стабильных ссылок в зависимостях эффектов или React.memo.',
        'Не поднимайте локальный UI-state (открытие тултипа или поля ввода) на уровень всего App.',
      ],
      en: [
        'Derive computed values directly during render instead of syncing redundant state with useEffect.',
        'Only reach for useCallback/useMemo when passing stable props to a React.memo child or heavy O(n log n) transforms.',
        'Isolate fast-changing UI state (hover, search input) inside dedicated leaf components.',
      ],
    },
    antiPatternLabel: {
      uz: 'Derived state uchun ortiqcha useEffect va App darajasidagi state',
      ru: 'Лишний useEffect для вычисляемого состояния',
      en: 'Redundant useEffect syncing derived state',
    },
    antiPatternCode: `const [items, setItems] = useState([]);
const [count, setCount] = useState(0);
useEffect(() => {
  setCount(items.length); // Ikki marta render!
}, [items]);`,
    productionLabel: {
      uz: 'Render vaqtida to‘g‘ridan-to‘g‘ri hisoblash va children kompozitsiyasi',
      ru: 'Прямое вычисление на рендере и композиция children',
      en: 'Direct render derivation & children composition',
    },
    productionCode: `function ScrollWrapper({ children }) {
  const [scrollY, setScrollY] = useState(0);
  // scrollY o‘zgarganda children qayta yaratilmaydi!
  return <div onScroll={e => setScrollY(e.currentTarget.scrollTop)}>{children}</div>;
}`,
    check: {
      question: {
        uz: 'Agar <Layout><HeavyChart /></Layout> ko‘rinishida children uzatilgan bo‘lsa va Layout ichidagi state o‘zgarsa, HeavyChart qayta render bo‘ladimi?',
        ru: 'Если HeavyChart передан как children внутрь <Layout>, перерисуется ли он при изменении state внутри Layout?',
        en: 'When <HeavyChart /> is passed as `children` into <Layout>, does updating state inside Layout re-render HeavyChart?',
      },
      options: {
        uz: [
          'Ha, har doim qayta chiziladi',
          'Yo‘q, chunki children obyekti yuqoridagi ota komponentda yaratilgan va o‘zgarmagan',
          'Faqat production rejimida qayta chiziladi',
        ],
        ru: [
          'Да, всегда перерисовывается',
          'Нет, потому что элемент children создан выше и сохранил ту же ссылку',
          'Перерисовывается только в StrictMode',
        ],
        en: [
          'Yes, all children always re-render',
          'No — the children prop reference was created by the outer owner and remains identical',
          'Only if HeavyChart uses hooks',
        ],
      },
      correctIndex: 1,
      explanation: {
        uz: 'children tashqarida yaratilgan React elementidir; Layout o‘z stateni yangilaganda props.children havolasi o‘zgarmaydi va React uni chetlab o‘tadi.',
        ru: 'Ссылка на объект props.children остаётся прежней, поэтому React пропускает сверку этой ветки.',
        en: 'Because `children` was evaluated by the parent above Layout, its element reference is unchanged, so React bails out automatically.',
      },
    },
  },

  // ================= TRACK 6: BACKEND ESSENTIALS =================
  {
    id: 'backend-1',
    trackId: 'backend',
    number: '6.1',
    durationMinutes: 7,
    level: { uz: 'Asosiy poydevor', ru: 'Фундамент', en: 'Foundation' },
    title: {
      uz: 'HTTP Cache-Control, ETag va CORS Preflight Mexanizmi',
      ru: 'HTTP Cache-Control, ETag и CORS Preflight',
      en: 'HTTP/2, Preflight CORS & Cache-Control',
    },
    summary: {
      uz: 'Nega brauzer POST so‘rovidan oldin OPTIONS yuborishi va statik fayllar qanday qilib 0ms da keshdan ochilishi.',
      ru: 'Почему браузер шлёт OPTIONS перед запросами с токеном и как ETag экономит трафик.',
      en: 'Why browsers send CORS OPTIONS preflights for JSON/Auth headers and how Cache-Control + ETag eliminate redundant downloads.',
    },
    mentalModel: {
      uz: 'CORS — bu server ruxsati bilan ishlaydigan brauzer himoyasi (server-to-serverda CORS yo‘q). Cache-Control va ETag esa bir xil ma’lumotni qayta yuklamaslik (304 Not Modified) uchun xizmat qiladi.',
      ru: 'CORS — это защитный механизм браузера (в Postman или curl его нет). ETag позволяет серверу ответить 304 Not Modified без повторной отправки JSON.',
      en: 'CORS is enforced by the browser, not curl/Node. Content-hashed assets use immutable Cache-Control, while API data uses ETag for 304 revalidation.',
    },
    rules: {
      uz: [
        'Content-Type: application/json yoki Authorization sarlavhasi bo‘lganda brauzer avval OPTIONS (Preflight) so‘rovini yuboradi.',
        'Hashlangan JS/CSS fayllar uchun Cache-Control: public, max-age=31536000, immutable bering; index.html ga esa no-cache qo‘ying.',
        'Cookie yuborish uchun frontendda credentials: "include", backendda esa aniq origin (wildcard * emas!) ko‘rsatilishi shart.',
      ],
      ru: [
        'Заголовки Authorization или application/json всегда вызывают предварительный OPTIONS-запрос.',
        'Ставьте max-age=31536000, immutable на бандлы с хэшем, но no-cache на index.html.',
        'Для передачи cookies нельзя указывать Access-Control-Allow-Origin: * — нужен конкретный домен.',
      ],
      en: [
        'Custom headers like Authorization or application/json trigger an OPTIONS preflight; cache it with Access-Control-Max-Age.',
        'Serve hashed assets with immutable 1-year caching, and index.html with Cache-Control: no-cache.',
        'Credentialed requests require an explicit Access-Control-Allow-Origin domain rather than wildcard *.',
      ],
    },
    antiPatternLabel: {
      uz: 'Credentials bilan wildcard CORS xatosi',
      ru: 'Ошибка CORS: wildcard * вместе с credentials',
      en: 'Invalid wildcard CORS combined with credentials',
    },
    antiPatternCode: `res.setHeader('Access-Control-Allow-Origin', '*');
res.setHeader('Access-Control-Allow-Credentials', 'true'); // Brauzer rad etadi!`,
    productionLabel: {
      uz: 'Aniq Origin va ETag/Cache sozlamasi',
      ru: 'Точный Origin и настройка Cache-Control',
      en: 'Explicit origin & optimal cache headers',
    },
    productionCode: `res.setHeader('Access-Control-Allow-Origin', 'https://app.example.uz');
res.setHeader('Access-Control-Allow-Credentials', 'true');
res.setHeader('Cache-Control', 'private, max-age=60, must-revalidate');`,
    check: {
      question: {
        uz: 'Agar siz index.html ga max-age=31536000 (1 yil kesh) qo‘ysangiz nima yuz beradi?',
        ru: 'Что случится, если задать для index.html заголовок Cache-Control: max-age=31536000?',
        en: 'What breaks if you serve index.html with Cache-Control: public, max-age=31536000, immutable?',
      },
      options: {
        uz: [
          'Saytingiz yangilanganidan keyin ham foydalanuvchilar eski versiyani ko‘rishda davom etadi',
          'JavaScript fayllari ishlamay qoladi',
          'CSS stillari o‘chib ketadi',
        ],
        ru: [
          'Пользователи не увидят новые релизы сайта до очистки кэша или истечения года',
          'Сервер перестанет принимать POST-запросы',
          'Браузер отключит CORS',
        ],
        en: [
          'Users remain stuck on stale builds pointing to old JS/CSS chunk URLs after deployments',
          'POST requests will fail CORS checks',
          'Cookies stop working automatically',
        ],
      },
      correctIndex: 0,
      explanation: {
        uz: 'index.html doim serverdan yangi chunk nomlarini tekshirishi uchun Cache-Control: no-cache bo‘lishi kerak.',
        ru: 'index.html должен перепроверяться (no-cache), чтобы подхватывать новые хэши скриптов после деплоя.',
        en: 'index.html is the entry manifest pointing to hashed bundles, so it must revalidate via no-cache on navigation.',
      },
    },
  },
  {
    id: 'backend-2',
    trackId: 'backend',
    number: '6.2',
    durationMinutes: 7,
    level: { uz: 'Amaliy daraja', ru: 'Практика', en: 'Intermediate' },
    title: {
      uz: 'Idempotent REST API va Optimistic UI Arxitekturasi',
      ru: 'Идемпотентность REST API и Optimistic UI',
      en: 'Idempotent REST APIs & Optimistic UI',
    },
    summary: {
      uz: 'Internet sekinlashganda foydalanuvchi tugmani 2 marta bossa, to‘lov ikki marta yechilmasligi uchun nima qilish kerak.',
      ru: 'Как защитить сервер от дублирования заказов при двойном клике и делать мгновенный интерфейс (Optimistic UI).',
      en: 'Preventing duplicate mutations on retries using Idempotency-Key and rolling back optimistic UI safely.',
    },
    mentalModel: {
      uz: 'GET, PUT va DELETE — idempotent (necha marta yuborilsa ham natija o‘zgarmaydi). POST esa yangi yozuv ochadi; uni xavfsiz qilish uchun noyob Idempotency-Key yuboriladi.',
      ru: 'GET, PUT и DELETE идемпотентны (повторный вызов даёт тот же результат). Для безопасного повтора POST нужен уникальный Idempotency-Key.',
      en: 'PUT and DELETE are inherently idempotent; POST is not. Attaching a client-generated UUID as Idempotency-Key lets the server deduplicate retries.',
    },
    rules: {
      uz: [
        'To‘lov yoki buyurtma yuborishda crypto.randomUUID() bilan Idempotency-Key sarlavhasini yuboring.',
        'Like bosish kabi tezkor amallarda UI ni darhol yangilang (Optimistic), xato chiqsa oldingi holatga qaytaring (Rollback).',
        'Xato javoblarida server aniq HTTP status (400 Validation, 401 Auth, 409 Conflict, 429 Rate Limit) qaytarsin.',
      ],
      ru: [
        'Передавайте заголовок Idempotency-Key с UUID при создании платежей и заказов.',
        'При Optimistic UI сохраняйте снимок старого состояния для отката в блоке catch.',
        'Разделяйте HTTP-коды ошибок: 401 (не авторизован), 403 (нет прав), 409 (конфликт), 429 (лимит).',
      ],
      en: [
        'Send a per-intent crypto.randomUUID() Idempotency-Key header on critical POST requests.',
        'Snapshot previous UI state before applying an optimistic update so catch() can cleanly roll back.',
        'Use accurate HTTP status codes (401 Unauthenticated, 403 Forbidden, 409 Conflict, 429 Too Many Requests).',
      ],
    },
    antiPatternLabel: {
      uz: 'Qayta urinishda ikki marta buyurtma yaratuvchi POST',
      ru: 'Дублирование заказа при сетевом сбое',
      en: 'Unsafe POST retry without idempotency or rollback',
    },
    antiPatternCode: `async function pay() {
  await fetch('/api/orders', { method: 'POST', body: JSON.stringify(cart) });
}`,
    productionLabel: {
      uz: 'Idempotency-Key va Rollback bilan himoyalangan so‘rov',
      ru: 'Запрос с Idempotency-Key и откатом ошибки',
      en: 'Idempotent request with optimistic snapshot rollback',
    },
    productionCode: `async function toggleLike(postId, prevLiked) {
  setLiked(!prevLiked); // Optimistic UI
  try {
    const res = await fetch('/api/likes', {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    });
    if (!res.ok) throw new Error('Failed');
  } catch {
    setLiked(prevLiked); // Rollback
  }
}`,
    check: {
      question: {
        uz: 'Qaysi HTTP metodlar tabiatiga ko‘ra idempotent (bir necha marta qaytarilsa ham tizim holatini qo‘shimcha o‘zgartirmaydigan) hisoblanadi?',
        ru: 'Какие HTTP-методы по стандарту являются идемпотентными?',
        en: 'Which group of HTTP methods is idempotent by specification?',
      },
      options: {
        uz: ['POST va PATCH', 'GET, PUT va DELETE', 'Faqat POST'],
        ru: ['POST и PATCH', 'GET, PUT и DELETE', 'Только POST'],
        en: ['POST and PATCH', 'GET, PUT, and DELETE', 'Only POST'],
      },
      correctIndex: 1,
      explanation: {
        uz: 'GET o‘qiydi, PUT to‘liq almashtiradi, DELETE esa o‘chiradi — bularni 5 marta takrorlash ham bir xil yakuniy holat beradi.',
        ru: 'Повторный PUT или DELETE приведёт ресурс к тому же итоговому состоянию, что и однократный вызов.',
        en: 'Repeating GET, PUT, or DELETE produces the same final server state as executing it once.',
      },
    },
  },
  {
    id: 'backend-3',
    trackId: 'backend',
    number: '6.3',
    durationMinutes: 8,
    level: { uz: 'Yuqori daraja', ru: 'Продвинутый', en: 'Senior' },
    title: {
      uz: 'JWT Access/Refresh Token Rotatsiyasi va XSS/CSRF Himoyasi',
      ru: 'JWT Access/Refresh ротация и защита от XSS/CSRF',
      en: 'JWT Rotation, HttpOnly Cookies & XSS/CSRF Defense',
    },
    summary: {
      uz: 'Tokenlarni qayerda saqlash xavfsiz (localStorage vs HttpOnly Cookie) va parallel so‘rovlarda token yangilash.',
      ru: 'Где безопасно хранить токены (localStorage против HttpOnly Cookie) и как обновлять Access-токен без гонок.',
      en: 'Choosing HttpOnly cookies vs in-memory tokens, silent refresh single-flight locks, and neutralizing XSS & CSRF.',
    },
    mentalModel: {
      uz: 'localStorage da turgan tokenni har qanday XSS skripti o‘qib olishi mumkin. Eng xavfsiz arxitektura: qisqa umrli Access token (xotirada) + Refresh token (HttpOnly, Secure, SameSite=Lax cookie).',
      ru: 'Всё, что лежит в localStorage, уязвимо для XSS. Безопасная связка: короткий Access-токен в памяти + Refresh-токен в HttpOnly Secure Cookie.',
      en: 'Anything in localStorage is readable by injected JS (XSS). Store short-lived Access tokens in memory and Refresh tokens inside HttpOnly, Secure, SameSite cookies.',
    },
    rules: {
      uz: [
        'Foydalanuvchi kiritgan matnni hech qachon innerHTML yoki dangerouslySetInnerHTML ga tozalashsiz (DOMPurify siz) bermang.',
        'Bir vaqtda 5 ta API so‘rov 401 qaytarsa, faqat BITTA /refresh so‘rovi yuborib, qolganlarini o‘sha Promise ga kutdiring.',
        'State o‘zgartiruvchi cookie-asosli API larda SameSite=Lax/Strict va CSRF token tekshiruvini yoqing.',
      ],
      ru: [
        'Никогда не передавайте пользовательский HTML в innerHTML без очистки через DOMPurify.',
        'Если 5 параллельных запросов получили 401, отправьте ровно один запрос на /refresh и переиспользуйте его Promise.',
        'Для защиты cookie-авторизации от CSRF включайте SameSite=Lax/Strict и проверку Origin.',
      ],
      en: [
        'Never pass untrusted HTML into innerHTML or dangerouslySetInnerHTML without strict sanitization.',
        'Deduplicate concurrent 401 refreshes with a shared in-flight `refreshPromise` mutex.',
        'Combine HttpOnly + Secure + SameSite=Lax/Strict cookies to block both XSS token theft and CSRF.',
      ],
    },
    antiPatternLabel: {
      uz: 'Uzoq muddatli tokenni localStorage da saqlash va xavfli HTML qo‘yish',
      ru: 'Долгий токен в localStorage и вставка сырого HTML',
      en: 'Long-lived token in localStorage + raw innerHTML',
    },
    antiPatternCode: `localStorage.setItem('authToken', jwt);
commentBox.innerHTML = userComment; // XSS hujumi tokenni o‘g‘irlaydi!`,
    productionLabel: {
      uz: 'Yagona Refresh qulfi (Single-Flight Mutex)',
      ru: 'Единый Promise обновления токена (Mutex)',
      en: 'Single-flight refresh lock with in-memory token',
    },
    productionCode: `let refreshPromise = null;
async function getFreshToken() {
  if (!refreshPromise) {
    refreshPromise = fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' })
      .then(r => r.json())
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}`,
    check: {
      question: {
        uz: 'Refresh tokenni JavaScript kodlari (XSS orqali ham) o‘qiy olmasligi uchun backend uni qanday yuborishi kerak?',
        ru: 'С каким флагом сервер должен установить cookie с Refresh-токеном, чтобы к нему не имел доступа document.cookie?',
        en: 'Which cookie flag prevents JavaScript (including XSS payloads) from reading a Refresh token via document.cookie?',
      },
      options: {
        uz: ['HttpOnly', 'Path=/', 'Max-Age=3600'],
        ru: ['HttpOnly', 'Path=/', 'Max-Age=3600'],
        en: ['HttpOnly', 'Path=/', 'Max-Age=3600'],
      },
      correctIndex: 0,
      explanation: {
        uz: 'HttpOnly bayrog‘i brauzerga bu cookieni faqat HTTP so‘rovlarida yuborishni va document.cookie ga mutlaqo bermaslikni buyuradi.',
        ru: 'Флаг HttpOnly полностью скрывает cookie от JavaScript и отправляет его только в сетевых HTTP-запросах.',
        en: 'HttpOnly makes the cookie invisible to document.cookie while still sending it automatically on same-site HTTPS requests.',
      },
    },
  },
];
