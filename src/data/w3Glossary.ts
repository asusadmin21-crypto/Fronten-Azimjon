import { GlossaryItem } from '../types/learning';

export const W3_GLOSSARY: GlossaryItem[] = [
  // HTML Beginner -> Advanced
  {
    id: 'w3-html-1',
    trackId: 'html',
    stage: 'beginner',
    syntax: '<!DOCTYPE html> & <html>',
    purpose: {
      uz: 'Brauzerga hujjat HTML5 standartida ekanini bildiradi va sahifaning ildiz qobig‘ini ochadi.',
      ru: 'Сообщает браузеру стандарт HTML5 и открывает корневой элемент страницы.',
      en: 'Declares HTML5 standards mode and wraps the root document.',
    },
    example: '<!doctype html><html lang="uz"><head><meta charset="utf-8" /></head><body>...</body></html>',
  },
  {
    id: 'w3-html-2',
    trackId: 'html',
    stage: 'beginner',
    syntax: '<h1>–<h6>, <p>, <a>, <img>',
    purpose: {
      uz: 'Sarlavha iyerarxiyasi, oddiy matn abzatsi, giperhavola (href) va rasm (src + alt) joylash uchun asosiy teglar.',
      ru: 'Базовые теги для заголовков, абзацев, ссылок (href) и изображений (src + alt).',
      en: 'Core content tags for headings, paragraphs, hyperlinks (href), and accessible images (src + alt).',
    },
    example: '<a href="https://example.uz" target="_blank" rel="noopener">Sayt</a>\n<img src="/pic.webp" alt="Logo" width="120" height="40" />',
  },
  {
    id: 'w3-html-3',
    trackId: 'html',
    stage: 'beginner',
    syntax: '<ul>, <ol>, <li>, <table>',
    purpose: {
      uz: 'Tartibsiz/tartibli ro‘yxatlar va jadval ma’lumotlarini (<thead>, <tbody>, <tr>, <th>, <td>) tuzish.',
      ru: 'Маркированные/нумерованные списки и семантические таблицы данных.',
      en: 'Ordered/unordered lists and structured tabular data with <thead>, <tbody>, <th>, and <td>.',
    },
    example: '<table><thead><tr><th>Nom</th><th>Ball</th></tr></thead><tbody><tr><td>Ali</td><td>98</td></tr></tbody></table>',
  },
  {
    id: 'w3-html-4',
    trackId: 'html',
    stage: 'intermediate',
    syntax: '<form>, <label>, <input>, <select>',
    purpose: {
      uz: 'Foydalanuvchi ma’lumotlarini yig‘ish, brauzer validatsiyasi (required, pattern) va serverga yuborish.',
      ru: 'Сбор пользовательского ввода, встроенная валидация и отправка форм.',
      en: 'Collecting validated user input using bound labels, input types, and native constraints.',
    },
    example: '<label for="tel">Telefon</label>\n<input id="tel" type="tel" inputmode="numeric" required />',
  },
  {
    id: 'w3-html-5',
    trackId: 'html',
    stage: 'advanced',
    syntax: '<dialog>, <template>, <slot>, inert',
    purpose: {
      uz: 'JavaScriptsiz modal oyna ochish, qayta ishlatiladigan shablonlar va fonni fokusdan bloklash.',
      ru: 'Нативные модальные окна, переиспользуемые шаблоны и блокировка фонового фокуса.',
      en: 'Native modal dialogs, inert template fragments, and Web Component slot projection.',
    },
    example: '<dialog open aria-labelledby="dlg-t"><h2 id="dlg-t">Tasdiq</h2><button>OK</button></dialog>',
  },

  // CSS Beginner -> Advanced
  {
    id: 'w3-css-1',
    trackId: 'css',
    stage: 'beginner',
    syntax: 'Box Model: margin, border, padding',
    purpose: {
      uz: 'Har bir elementning ichki bo‘shlig‘i (padding), chegarasi (border) va tashqi masofasi (margin)ni boshqarish.',
      ru: 'Управление внутренним отступом, рамкой и внешним отступом каждого блока.',
      en: 'Controls content padding, border thickness, and outer margin; box-sizing: border-box keeps width exact.',
    },
    example: '*, *::before, *::after { box-sizing: border-box; }\n.card { padding: 16px; border: 1px solid #cbd5e1; }',
  },
  {
    id: 'w3-css-2',
    trackId: 'css',
    stage: 'beginner',
    syntax: 'Selectors: #id, .class, :hover, ::before',
    purpose: {
      uz: 'Elementlarni ID, klass, holat (pseudo-class) yoki virtual element (pseudo-element) bo‘yicha aniq tanlash.',
      ru: 'Точный выбор элементов по ID, классу, состоянию и псевдоэлементам.',
      en: 'Targets DOM nodes by specificity, interactive states (:focus-visible), and generated pseudo-elements.',
    },
    example: '.btn:focus-visible { outline: 2px solid #0284c7; outline-offset: 2px; }',
  },
  {
    id: 'w3-css-3',
    trackId: 'css',
    stage: 'intermediate',
    syntax: 'display: flex & display: grid',
    purpose: {
      uz: 'Bir o‘lchamli qator/ustun tekislash (Flexbox) va ikki o‘lchamli moslashuvchan panjara (Grid) qurish.',
      ru: 'Одномерное выравнивание (Flexbox) и двумерные адаптивные сетки (Grid).',
      en: 'One-dimensional alignment (Flexbox) and two-dimensional intrinsic responsive tracks (CSS Grid).',
    },
    example: '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 1rem; }',
  },
  {
    id: 'w3-css-4',
    trackId: 'css',
    stage: 'intermediate',
    syntax: '@media & @container & clamp()',
    purpose: {
      uz: 'Telefon, planshet va kompyuter ekranlariga moslashuvchan o‘lcham va shriftlarni avtomatik hisoblash.',
      ru: 'Адаптация макетов и плавное масштабирование шрифтов под телефон, планшет и ПК.',
      en: 'Responsive breakpoints, component-level @container queries, and fluid clamp() sizing.',
    },
    example: 'h1 { font-size: clamp(1.75rem, 3vw, 3rem); }\n@media (max-width: 768px) { .sidebar { display: none; } }',
  },
  {
    id: 'w3-css-5',
    trackId: 'css',
    stage: 'advanced',
    syntax: ':has(), CSS Variables, content-visibility',
    purpose: {
      uz: 'Ota elementni farzandiga qarab uslublash (:has), dinamik mavzular (--var) va offscreen render tezlatish.',
      ru: 'Выбор родителя по потомку (:has), рантайм-темы (--var) и пропуск скрытых секций.',
      en: 'Parent relational styling (:has), cascading custom properties, and offscreen paint skipping.',
    },
    example: '.field:has(input:invalid) { border-color: #dc2626; }',
  },

  // JavaScript Beginner -> Advanced
  {
    id: 'w3-js-1',
    trackId: 'javascript',
    stage: 'beginner',
    syntax: 'let, const, typeof, ===',
    purpose: {
      uz: 'O‘zgaruvchilarni blok doirasida e’lon qilish, ma’lumot turlarini tekshirish va qat’iy tenglik (===) solishtirish.',
      ru: 'Блочное объявление переменных, проверка типов и строгое сравнение без приведения типов.',
      en: 'Block-scoped variables, primitive types, and strict equality without implicit coercion.',
    },
    example: 'const maxScore = 30;\nif (typeof maxScore === "number" && maxScore === 30) console.log("OK");',
  },
  {
    id: 'w3-js-2',
    trackId: 'javascript',
    stage: 'beginner',
    syntax: 'Array: map, filter, reduce, find',
    purpose: {
      uz: 'Massiv elementlarini o‘zgartirmasdan (immutable) qayta ishlash, saralash va yig‘indini hisoblash.',
      ru: 'Иммутабельное преобразование, фильтрация и агрегация массивов.',
      en: 'Immutable array transformations for mapping, filtering, searching, and reducing collections.',
    },
    example: 'const passed = scores.filter(s => s >= 80).map(s => s + "%");',
  },
  {
    id: 'w3-js-3',
    trackId: 'javascript',
    stage: 'intermediate',
    syntax: 'Destructuring, Spread (...), Optional (?.)',
    purpose: {
      uz: 'Obyekt va massivdan qiymatlarni ixcham ajratib olish hamda null/undefined xatolaridan xavfsiz himoyalanish.',
      ru: 'Краткое извлечение полей, копирование структур и безопасное чтение вложенных свойств.',
      en: 'Concise unpacking, shallow cloning, and safe nested property access with optional chaining.',
    },
    example: 'const { name = "Mehmon" } = user ?? {};\nconst city = user?.address?.city ?? "Toshkent";',
  },
  {
    id: 'w3-js-4',
    trackId: 'javascript',
    stage: 'intermediate',
    syntax: 'Promise, async / await, fetch()',
    purpose: {
      uz: 'Serverdan ma’lumot yuklash, asinxron kutish va try/catch/finally orqali tarmoq xatolarini boshqarish.',
      ru: 'Загрузка данных по сети, асинхронный синтаксис и обработка ошибок try/catch.',
      en: 'Asynchronous HTTP fetching with readable async/await flow and structured error handling.',
    },
    example: 'try {\n  const res = await fetch("/api/data");\n  if (!res.ok) throw new Error(res.statusText);\n} catch (e) { console.error(e); }',
  },
  {
    id: 'w3-js-5',
    trackId: 'javascript',
    stage: 'advanced',
    syntax: 'Closure, WeakMap, AbortController, Proxy',
    purpose: {
      uz: 'Xotirani boshqarish, tarmoq so‘rovlarini bekor qilish va reaktiv kuzatuv tuzish.',
      ru: 'Управление памятью, отмена запросов и построение реактивных систем.',
      en: 'Lexical closures, garbage-collection-safe caches, request cancellation, and Proxy traps.',
    },
    example: 'const ac = new AbortController();\nfetch("/api/search", { signal: ac.signal });\nac.abort();',
  },

  // DOM Beginner -> Advanced
  {
    id: 'w3-dom-1',
    trackId: 'dom',
    stage: 'beginner',
    syntax: 'querySelector(), textContent, classList',
    purpose: {
      uz: 'CSS selektor bilan tugunni topish, xavfsiz matn yozish (XSS siz) va CSS klasslarni yoqib-o‘chirish.',
      ru: 'Поиск элементов по селектору, безопасная запись текста и переключение CSS-классов.',
      en: 'Selecting nodes, safely setting text without HTML parsing, and toggling CSS classes.',
    },
    example: 'const el = document.querySelector("#msg");\nel.textContent = "Saqlandi";\nel.classList.toggle("active");',
  },
  {
    id: 'w3-dom-2',
    trackId: 'dom',
    stage: 'intermediate',
    syntax: 'addEventListener & closest()',
    purpose: {
      uz: 'Foydalanuvchi harakatlariga javob berish va bitta ota listener bilan barcha tugmalarni boshqarish.',
      ru: 'Обработка событий и делегирование кликов от родительского контейнера.',
      en: 'Handling user events and scaling list interactions through parent event delegation.',
    },
    example: 'menu.addEventListener("click", (e) => {\n  const btn = e.target.closest("button[data-id]");\n  if (btn) openItem(btn.dataset.id);\n});',
  },
  {
    id: 'w3-dom-3',
    trackId: 'dom',
    stage: 'advanced',
    syntax: 'DocumentFragment, IntersectionObserver, ResizeObserver',
    purpose: {
      uz: 'Ommaviy DOM yangilashni tezlashtirish va skroll/o‘lcham o‘zgarishini asosiy oqimni qotirmasdan kuzatish.',
      ru: 'Пакетная вставка узлов и асинхронное отслеживание видимости и размеров.',
      en: 'Zero-thrashing batch DOM writes and non-blocking viewport/element observers.',
    },
    example: 'const io = new IntersectionObserver((entries) => {\n  if (entries[0].isIntersecting) loadNextPage();\n});',
  },

  // React Beginner -> Advanced
  {
    id: 'w3-react-1',
    trackId: 'react',
    stage: 'beginner',
    syntax: 'JSX, Props, Conditional Rendering',
    purpose: {
      uz: 'UI bo‘laklarini qayta ishlatiladigan funksional komponentlarga bo‘lish va yuqoridan pastga props uzatish.',
      ru: 'Разделение интерфейса на переиспользуемые компоненты и передача props сверху вниз.',
      en: 'Composing reusable UI components with declarative JSX and one-way prop data flow.',
    },
    example: 'function Badge({ title, count }: { title: string; count: number }) {\n  return <div>{title}: {count}</div>;\n}',
  },
  {
    id: 'w3-react-2',
    trackId: 'react',
    stage: 'intermediate',
    syntax: 'useState, useEffect, useRef',
    purpose: {
      uz: 'Komponent holatini saqlash, tashqi API/taymerlarni tozalash (cleanup) va DOM tuguniga bevosita murojaat qilish.',
      ru: 'Локальное состояние, синхронизация с внешними API (с очисткой) и прямые ссылки на DOM.',
      en: 'Managing component state, side-effect lifecycles with cleanup, and mutable DOM/instance refs.',
    },
    example: 'const inputRef = useRef<HTMLInputElement>(null);\nuseEffect(() => { inputRef.current?.focus(); }, []);',
  },
  {
    id: 'w3-react-3',
    trackId: 'react',
    stage: 'advanced',
    syntax: 'useMemo, useTransition, useSyncExternalStore',
    purpose: {
      uz: 'Og‘ir hisoblashlarni keshlash, UI qotmasdan filtr yangilash va tashqi store bilan xavfsiz sinxronlash.',
      ru: 'Мемоизация вычислений, неблокирующие переходы UI и подписка на внешние хранилища.',
      en: 'Expensive memoization, non-blocking concurrent transitions, and tear-free external store sync.',
    },
    example: 'const [isPending, startTransition] = useTransition();\nstartTransition(() => setFilter(query));',
  },

  // Backend Beginner -> Advanced
  {
    id: 'w3-back-1',
    trackId: 'backend',
    stage: 'beginner',
    syntax: 'HTTP Methods & Status Codes (200, 201, 400, 401, 404, 500)',
    purpose: {
      uz: 'Mijoz va server orasidagi so‘rov turlari (GET, POST, PUT, DELETE) hamda javob holat kodlarini tushunish.',
      ru: 'Методы HTTP-запросов и семантика статус-кодов ответа сервера.',
      en: 'Standard REST verbs and accurate HTTP response status semantics between client and server.',
    },
    example: 'app.post("/api/items", (req, res) => {\n  if (!req.body.name) return res.status(400).json({ error: "Name required" });\n  res.status(201).json({ ok: true });\n});',
  },
  {
    id: 'w3-back-2',
    trackId: 'backend',
    stage: 'intermediate',
    syntax: 'Express Middleware, CORS & Input Validation',
    purpose: {
      uz: 'So‘rovlarni tekshirish, JSON tahlil qilish, ruxsat etilgan domenlarni (CORS) sozlash va inyeksiya hujumlarini to‘sish.',
      ru: 'Промежуточные обработчики, настройка CORS и строгая валидация входящего JSON.',
      en: 'Request pipeline middleware, explicit CORS policies, and schema-level input sanitization.',
    },
    example: 'app.use(express.json({ limit: "64kb" }));\n// Kiruvchi maydonlarni har doim tip va uzunlik bo‘yicha tekshiring',
  },
  {
    id: 'w3-back-3',
    trackId: 'backend',
    stage: 'advanced',
    syntax: 'Auth Tokens, RBAC Rules, Cache-Control & Rate Limiting',
    purpose: {
      uz: 'Foydalanuvchi va Admin huquqlarini ajratish, tokenlarni serverda saqlash va ortiqcha so‘rovlarni cheklash.',
      ru: 'Разделение ролей (RBAC), защита секретов на сервере, кэширование и защита от перегрузки.',
      en: 'Role-based access control, server-only secret boundaries, HTTP caching, and 429 rate protection.',
    },
    example: 'res.setHeader("Cache-Control", "private, no-store");\n// Admin amallari har doim server/rules darajasida tekshiriladi',
  },
];
