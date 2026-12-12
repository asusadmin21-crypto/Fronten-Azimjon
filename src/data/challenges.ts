import { CodeChallenge, ExamQuestion } from '../types/learning';

export const CODE_CHALLENGES: CodeChallenge[] = [
  {
    id: 'lab-dom-delegation',
    trackId: 'dom',
    number: 'Lab 01',
    title: {
      uz: 'Event Delegation bilan Dinamik Ro‘yxat',
      ru: 'Динамический список через Event Delegation',
      en: 'Dynamic Task List via Event Delegation',
    },
    objective: {
      uz: 'Har bir tugmaga alohida listener qo‘ymasdan, #task-list konteynerida bitta click listener yozing. data-action="toggle" tugmasi bosilganda ota <li> ga "done" klassini qo‘shing/oling.',
      ru: 'Повесьте один обработчик клика на #task-list вместо каждой кнопки. При клике на [data-action="toggle"] переключайте класс "done" у ближайшего <li>.',
      en: 'Attach a single delegated click listener on #task-list. Clicking any [data-action="toggle"] button (even its inner span) must toggle the "done" class on its parent <li>.',
    },
    hint: {
      uz: 'event.target.closest(\'[data-action="toggle"]\') va btn.closest(\'li\') metodlaridan foydalaning.',
      ru: 'Используйте event.target.closest(\'[data-action="toggle"]\') и btn.closest(\'li\').',
      en: 'Use event.target.closest(\'[data-action="toggle"]\') and then btn.closest(\'li\').classList.toggle(\'done\').',
    },
    starterHtml: `<ul id="task-list">
  <li><span>DOM Tree</span> <button data-action="toggle"><span>Toggle</span></button></li>
  <li><span>Event Loop</span> <button data-action="toggle"><span>Toggle</span></button></li>
</ul>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 16px; margin: 0; color: #0f172a; }
ul { list-style: none; padding: 0; display: grid; gap: 8px; }
li { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; }
li.done span:first-child { text-decoration: line-through; color: #059669; font-weight: 600; }
button { background: #0284c7; color: #fff; border: 0; padding: 6px 12px; border-radius: 6px; cursor: pointer; }`,
    starterJs: `const list = document.getElementById('task-list');
// TODO: Bitta listener bilan [data-action="toggle"] bosilishini boshqaring
`,
    solutionJs: `const list = document.getElementById('task-list');
list.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action="toggle"]');
  if (!btn || !list.contains(btn)) return;
  const item = btn.closest('li');
  if (item) item.classList.toggle('done');
});`,
    testScript: `
      const firstInnerSpan = document.querySelector('#task-list li button span');
      firstInnerSpan.click();
      const firstLi = document.querySelector('#task-list li');
      if (!firstLi.classList.contains('done')) {
        throw new Error('Clicking inner <span> inside button did not toggle .done on <li>');
      }
      firstInnerSpan.click();
      if (firstLi.classList.contains('done')) {
        throw new Error('Second click did not remove .done class');
      }
      return 'Delegation passed for nested target clicks';
    `,
    testSummary: {
      uz: 'Ichki <span> bosilganda ham ota <li> holati o‘zgarishini tekshiradi',
      ru: 'Проверяет переключение <li> даже при клике по вложенному <span>',
      en: 'Verifies toggling <li> even when clicking a nested <span> inside the button',
    },
  },
  {
    id: 'lab-debounce',
    trackId: 'javascript',
    number: 'Lab 02',
    title: {
      uz: 'Closure bilan Debounce Funksiyasi',
      ru: 'Функция Debounce на замыканиях',
      en: 'Closure-Based Debounce Utility',
    },
    objective: {
      uz: 'window.debounce(fn, delay) funksiyasini yozing: ketma-ket chaqirilganda faqat oxirgi chaqiruvdan delay ms o‘tgach fn(...args) ni ishga tushirsin.',
      ru: 'Реализуйте window.debounce(fn, delay), которая откладывает вызов fn(...args) до истечения delay мс после последнего вызова.',
      en: 'Implement window.debounce(fn, delay) so rapid repeated calls invoke fn(...args) only once after delay ms of silence.',
    },
    hint: {
      uz: 'let timerId; yopiq o‘zgaruvchisida clearTimeout(timerId) va setTimeout ishlating.',
      ru: 'Храните timerId в замыкании, сбрасывайте через clearTimeout и запускайте новый setTimeout.',
      en: 'Keep `let timerId` in closure, call clearTimeout(timerId), then schedule setTimeout(() => fn(...args), delay).',
    },
    starterHtml: `<div class="box">
  <input id="q" placeholder="Tez yozib ko‘ring..." />
  <p id="out">Kutilmoqda...</p>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 16px; margin: 0; }
input { width: 100%; max-width: 320px; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; }
p { margin-top: 10px; font-size: 14px; color: #334155; }`,
    starterJs: `window.debounce = function(fn, delay) {
  // TODO: Closure orqali timerId boshqaring
  return function(...args) {
    fn(...args);
  };
};

const out = document.getElementById('out');
const onInput = window.debounce((val) => {
  out.textContent = 'So‘rov yuborildi: ' + val;
}, 300);

document.getElementById('q').addEventListener('input', (e) => onInput(e.target.value));`,
    solutionJs: `window.debounce = function(fn, delay) {
  let timerId = null;
  return function(...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
};

const out = document.getElementById('out');
const onInput = window.debounce((val) => {
  out.textContent = 'So‘rov yuborildi: ' + val;
}, 300);

document.getElementById('q').addEventListener('input', (e) => onInput(e.target.value));`,
    testScript: `
      return new Promise((resolve, reject) => {
        let count = 0;
        let lastArg = null;
        const d = window.debounce((x) => { count++; lastArg = x; }, 40);
        d('a'); d('ab'); d('abc');
        if (count !== 0) return reject(new Error('Debounce fired synchronously instead of waiting'));
        setTimeout(() => {
          if (count !== 1 || lastArg !== 'abc') {
            return reject(new Error('Expected 1 call with "abc", got ' + count + ' calls with ' + lastArg));
          }
          resolve('Debounce collapsed 3 rapid calls into 1 execution');
        }, 70);
      });
    `,
    testSummary: {
      uz: '3 ta ketma-ket chaqiruvni 1 ta oxirgi qiymatga birlashtirishini tekshiradi',
      ru: 'Проверяет, что 3 быстрых вызова схлопываются в 1 финальный',
      en: 'Asserts 3 rapid invocations collapse into 1 delayed call with final args',
    },
  },
  {
    id: 'lab-css-grid',
    trackId: 'css',
    number: 'Lab 03',
    title: {
      uz: 'CSS Grid Holy Grail Moslashuvchan Maketi',
      ru: 'Адаптивный макет на CSS Grid',
      en: 'Responsive CSS Grid Dashboard Layout',
    },
    objective: {
      uz: '.board konteynerini CSS Grid ga o‘tkazing: 2 ta ustun (220px va 1fr), ustunlar orasida 16px bo‘shliq bo‘lsin.',
      ru: 'Настройте .board как CSS Grid с двумя колонками (220px и 1fr) и отступом 16px.',
      en: 'Configure .board as CSS Grid with two columns (220px and 1fr) and a 16px gap.',
    },
    hint: {
      uz: 'display: grid; grid-template-columns: 220px 1fr; gap: 16px;',
      ru: 'display: grid; grid-template-columns: 220px 1fr; gap: 16px;',
      en: 'Add display: grid; grid-template-columns: 220px 1fr; gap: 16px; inside .board.',
    },
    starterHtml: `<div class="board">
  <aside class="sidebar">Sidebar</aside>
  <main class="content">Main Content Area</main>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; }
.board {
  /* TODO: Grid va 220px 1fr ustunlar qo‘shing */
}
.sidebar { background: #e2e8f0; padding: 16px; border-radius: 8px; }
.content { background: #e0f2fe; padding: 16px; border-radius: 8px; }`,
    starterJs: `// Pure CSS challenge`,
    solutionJs: `// Pure CSS challenge — update .board in CSS:
// display: grid; grid-template-columns: 220px 1fr; gap: 16px;`,
    testScript: `
      const board = document.querySelector('.board');
      const style = getComputedStyle(board);
      if (style.display !== 'grid') throw new Error('Expected .board display to be grid, got ' + style.display);
      const cols = style.gridTemplateColumns.split(' ');
      if (cols.length !== 2 || Math.round(parseFloat(cols[0])) !== 220) {
        throw new Error('Expected first column 220px and 2 columns total, got: ' + style.gridTemplateColumns);
      }
      if (parseFloat(style.columnGap) < 15) {
        throw new Error('Expected gap of 16px');
      }
      return 'Grid 220px + 1fr with 16px gap verified';
    `,
    testSummary: {
      uz: 'Hisoblangan CSS uslubida display: grid va 220px ustunni tekshiradi',
      ru: 'Проверяет вычисленные стили display: grid и ширину 220px',
      en: 'Inspects computed styles for grid display, 220px track, and 16px gap',
    },
  },
  {
    id: 'lab-mini-react',
    trackId: 'react',
    number: 'Lab 04',
    title: {
      uz: 'Mini State-to-DOM Render Mexanizmi',
      ru: 'Мини-движок State-to-DOM рендера',
      en: 'Declarative State-to-DOM Render Engine',
    },
    objective: {
      uz: 'React g‘oyasini qo‘lda yozing: setState(nextCount) chaqirilganda state yangilanib, render() avtomatik ravishda #count matnini yangilasin.',
      ru: 'Реализуйте принцип React вручную: setState(next) должен обновить state и вызвать render() для обновления #count.',
      en: 'Implement React’s core loop: setState(nextCount) updates state and automatically invokes render() to sync #count.',
    },
    hint: {
      uz: 'setState ichida count = typeof next === "function" ? next(count) : next; keyin render(); chaqiring.',
      ru: 'Внутри setState обновите count и обязательно вызовите render().',
      en: 'Inside setState(next), compute the new count (supporting functional updater or value), then call render().',
    },
    starterHtml: `<div class="counter-card">
  <span id="count">0</span>
  <button id="inc">+1</button>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 16px; margin: 0; }
.counter-card { display: inline-flex; align-items: center; gap: 12px; padding: 12px 16px; border: 1px solid #cbd5e1; border-radius: 10px; }
#count { font-size: 20px; font-weight: 700; min-width: 24px; text-align: center; }
button { background: #0284c7; color: #fff; border: 0; padding: 6px 14px; border-radius: 6px; cursor: pointer; }`,
    starterJs: `let count = 0;
function render() {
  document.getElementById('count').textContent = String(count);
}
window.setState = function(next) {
  // TODO: count ni yangilang va render() chaqiring
};
document.getElementById('inc').addEventListener('click', () => {
  window.setState((prev) => prev + 1);
});
render();`,
    solutionJs: `let count = 0;
function render() {
  document.getElementById('count').textContent = String(count);
}
window.setState = function(next) {
  count = typeof next === 'function' ? next(count) : next;
  render();
};
document.getElementById('inc').addEventListener('click', () => {
  window.setState((prev) => prev + 1);
});
render();`,
    testScript: `
      const btn = document.getElementById('inc');
      const el = document.getElementById('count');
      btn.click();
      btn.click();
      if (el.textContent !== '2') throw new Error('Expected #count to be "2" after 2 clicks, got ' + el.textContent);
      window.setState(10);
      if (el.textContent !== '10') throw new Error('Expected #count to be "10" after setState(10)');
      return 'Functional and value state updates trigger deterministic re-render';
    `,
    testSummary: {
      uz: 'Funksional va oddiy setState chaqiruvlari DOMni yangilashini tekshiradi',
      ru: 'Проверяет функциональный и прямой setState с авто-рендером',
      en: 'Tests both functional updater and direct value setState calls',
    },
  },
  {
    id: 'lab-a11y-modal',
    trackId: 'html',
    number: 'Lab 05',
    title: {
      uz: 'Semantik Dialog va Escape Klaviatura Boshqaruvi',
      ru: 'Семантический Dialog и закрытие по Escape',
      en: 'Accessible Modal Dialog & Keyboard Escape',
    },
    objective: {
      uz: 'Tugma bosilganda #modal ni oching (hidden=false, aria-hidden="false"), Escape bosilganda yoki #close-btn bosilganda yoping.',
      ru: 'Открывайте #modal по клику на #open-btn и закрывайте по клику на #close-btn или клавише Escape.',
      en: 'Open #modal when #open-btn is clicked, and close it cleanly via #close-btn or pressing the Escape key.',
    },
    hint: {
      uz: 'modal.hidden = false; document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });',
      ru: 'Управляйте modal.hidden и слушайте keydown для e.key === "Escape".',
      en: 'Toggle modal.hidden and listen on document keydown for e.key === "Escape".',
    },
    starterHtml: `<button id="open-btn" type="button">Open Dialog</button>
<div id="modal" role="dialog" aria-modal="true" hidden>
  <p>Xavfsiz Dialog</p>
  <button id="close-btn" type="button">Close</button>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 16px; }
#modal { margin-top: 12px; padding: 16px; border: 1px solid #94a3b8; border-radius: 8px; background: #fff; }
button { background: #0f172a; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; cursor: pointer; }`,
    starterJs: `const modal = document.getElementById('modal');
const openBtn = document.getElementById('open-btn');
const closeBtn = document.getElementById('close-btn');
// TODO: openBtn, closeBtn va Escape boshqaruvini yozing
`,
    solutionJs: `const modal = document.getElementById('modal');
const openBtn = document.getElementById('open-btn');
const closeBtn = document.getElementById('close-btn');

function openModal() {
  modal.hidden = false;
  closeBtn.focus();
}
function closeModal() {
  modal.hidden = true;
  openBtn.focus();
}

openBtn.addEventListener('click', openModal);
closeBtn.addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) closeModal();
});`,
    testScript: `
      const modal = document.getElementById('modal');
      document.getElementById('open-btn').click();
      if (modal.hidden) throw new Error('Modal remained hidden after clicking open button');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (!modal.hidden) throw new Error('Modal did not close on Escape key');
      return 'Dialog opens and closes cleanly on Escape';
    `,
    testSummary: {
      uz: 'Ochilish va Escape tugmasi bilan yopilishni tekshiradi',
      ru: 'Проверяет открытие и закрытие по клавише Escape',
      en: 'Tests dialog open toggle and Escape key dismissal',
    },
  },
  {
    id: 'lab-backend-retry',
    trackId: 'backend',
    number: 'Lab 06',
    title: {
      uz: 'Idempotent Fetch va Qayta Urinish (Retry) Mijoz Funksiyasi',
      ru: 'Клиент Fetch с повторными попытками (Retry)',
      en: 'Resilient Fetch Wrapper with Exponential Retry',
    },
    objective: {
      uz: 'window.fetchWithRetry(fetcher, retries) funksiyasini yozing: fetcher rad etsa (reject), retries tugaguncha qayta urinsin, muvaffaqiyatli bo‘lsa natijani qaytarsin.',
      ru: 'Напишите window.fetchWithRetry(fetcher, retries): при ошибке повторяйте вызов fetcher до retries раз, затем верните результат или пробросьте ошибку.',
      en: 'Implement async window.fetchWithRetry(fetcher, retries): retry failing promises up to `retries` times before throwing.',
    },
    hint: {
      uz: 'for (let i = 0; i <= retries; i++) { try { return await fetcher(); } catch (e) { if (i === retries) throw e; } }',
      ru: 'Используйте цикл try/catch: при последней попытке пробросьте ошибку.',
      en: 'Loop from 0 to retries inside try/catch; rethrow only when attempt === retries.',
    },
    starterHtml: `<div id="status">Tayyor</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 16px; }`,
    starterJs: `window.fetchWithRetry = async function(fetcher, retries = 2) {
  // TODO: Qayta urinish mantiqini yozing
  return await fetcher();
};`,
    solutionJs: `window.fetchWithRetry = async function(fetcher, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetcher();
    } catch (err) {
      if (attempt === retries) throw err;
    }
  }
};`,
    testScript: `
      let calls = 0;
      const flaky = () => {
        calls++;
        if (calls < 3) return Promise.reject(new Error('503 Unavailable'));
        return Promise.resolve({ ok: true, attempt: calls });
      };
      return window.fetchWithRetry(flaky, 2).then((res) => {
        if (!res.ok || res.attempt !== 3) throw new Error('Expected success on 3rd attempt');
        return 'Recovered after 2 transient 503 failures';
      });
    `,
    testSummary: {
      uz: '2 marta 503 xato qaytargan API dan 3-urinishda muvaffaqiyatli javob olishni tekshiradi',
      ru: 'Проверяет восстановление после двух временных сбоев 503',
      en: 'Verifies recovery on attempt 3 after two transient 503 rejections',
    },
  },
];

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // HTML (3 unique topics: dialog/inert, script module defer, picture srcset)
  {
    id: 'ex-html-1',
    trackId: 'html',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: 'HTML atributi `inert` modal ochilganda orqa fondagi sahifaga qanday ta’sir qiladi?',
      ru: 'Что делает HTML-атрибут `inert`, применённый к фону при открытом модальном окне?',
      en: 'What does setting the HTML `inert` attribute on background content do while a modal is open?',
    },
    options: {
      uz: [
        'Orqa fonni yashirib qo‘yadi (display: none)',
        'Orqa fondagi barcha kliklar, Tab fokusi va ekran o‘quvchi kirishini bir zumda bloklaydi',
        'Orqa fondagi rasmlarni keshdan o‘chiradi',
        'Faqat sichqoncha kursorini o‘zgartiradi',
      ],
      ru: [
        'Полностью скрывает элемент через display: none',
        'Блокирует клики, фокус Tab и доступ для скринридеров во всём поддереве',
        'Отключает CSS-анимации',
        'Удаляет узел из DOM',
      ],
      en: [
        'Hides the element visually via display: none',
        'Prevents pointer clicks, Tab focus, and assistive technology access across the entire subtree',
        'Pauses CSS animations inside the subtree',
        'Removes event listeners permanently',
      ],
    },
    correctIndex: 1,
    explanation: {
      uz: '`inert` — zamonaviy native fokus-tuzoq (focus trap) vositasi: u foydalanuvchiga Tab bilan modal tashqarisiga chiqib ketishni taqiqlaydi.',
      ru: '`inert` — нативный способ удержания фокуса внутри модального окна без сложных JS-костылей.',
      en: '`inert` natively disables hit-testing, Tab focus, and accessibility tree exposure on background UI.',
    },
  },
  {
    id: 'ex-html-2',
    trackId: 'html',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'Nima uchun `<picture>` ichida `<source type="image/avif">` va fallback `<img>` ishlatiladi?',
      ru: 'Зачем внутри `<picture>` комбинируют `<source type="image/avif">` и обычный `<img>`?',
      en: 'Why pair `<source type="image/avif">` with a fallback `<img>` inside `<picture>`?',
    },
    options: {
      uz: [
        'Brauzer o‘zi qo‘llab-quvvatlaydigan eng ixcham formatni birinchi yuklaydi, `<img>` esa alt va o‘lchamni beradi',
        'Ikkala rasm ham parallel yuklanib ustma-ust chiziladi',
        'AVIF rasmlar faqat CSS backgroundda ishlaydi',
        'SEO botlar `<source>` ni o‘qimaydi',
      ],
      ru: [
        'Браузер скачивает только первый поддерживаемый формат, а `<img>` задаёт alt и fallback',
        'Оба файла скачиваются одновременно',
        'Тег `<img>` при этом не отображается',
        'Это нужно только для печати',
      ],
      en: [
        'The browser downloads only the first supported format while `<img>` supplies alt text and fallback rendering',
        'Both images download simultaneously for instant switching',
        'It automatically converts PNGs in the browser',
        'It disables layout shifts without width/height',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'Brauzer faqat bitta mos `<source>` ni tanlab yuklaydi (qo‘shaloq trafik ketmaydi), `<img>` esa yakuniy ko‘rinish va alt matn uchun javobgardir.',
      ru: 'Браузер выбирает и скачивает ровно один подходящий источник, экономя трафик.',
      en: 'The browser evaluates `<source>` elements top-down and fetches only a single matching asset.',
    },
  },
  {
    id: 'ex-html-3',
    trackId: 'html',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: '`<a href="/doc" target="_blank">` ishlatilganda xavfsizlik va unumdorlik uchun qaysi `rel` qiymati tavsiya etiladi?',
      ru: 'Какой атрибут `rel` защищает от доступа новой вкладки к `window.opener` при `target="_blank"`?',
      en: 'Which `rel` value prevents a newly opened `target="_blank"` tab from accessing `window.opener`?',
    },
    options: {
      uz: ['rel="canonical"', 'rel="noopener noreferrer"', 'rel="prefetch"', 'rel="alternate"'],
      ru: ['rel="canonical"', 'rel="noopener noreferrer"', 'rel="prefetch"', 'rel="alternate"'],
      en: ['rel="canonical"', 'rel="noopener noreferrer"', 'rel="prefetch"', 'rel="alternate"'],
    },
    correctIndex: 1,
    explanation: {
      uz: '`noopener` tashqi sahifaning sizning oynangizni `window.opener` orqali boshqarishini (tabnabbing) to‘xtatadi.',
      ru: '`noopener` отключает `window.opener`, защищая от tabnabbing и разделения процесса.',
      en: '`noopener` severs `window.opener` access so external pages cannot redirect or block your origin tab.',
    },
  },

  // CSS (3 unique topics: specificity, contain/content-visibility, CSS custom properties)
  {
    id: 'ex-css-1',
    trackId: 'css',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: 'CSS selektor spetsifikligi: `#nav .item a:hover` ning (ID, Class/Pseudo-class, Element) og‘irligi nechaga teng?',
      ru: 'Какова специфичность селектора `#nav .item a:hover` в формате (ID, Class/Pseudo-class, Tag)?',
      en: 'What is the CSS specificity tuple (ID, Class/Pseudo-class, Element) of `#nav .item a:hover`?',
    },
    options: {
      uz: ['(1, 2, 1)', '(1, 1, 2)', '(2, 1, 1)', '(0, 3, 1)'],
      ru: ['(1, 2, 1)', '(1, 1, 2)', '(2, 1, 1)', '(0, 3, 1)'],
      en: ['(1, 2, 1)', '(1, 1, 2)', '(2, 1, 1)', '(0, 3, 1)'],
    },
    correctIndex: 0,
    explanation: {
      uz: '`#nav` = 1 ID; `.item` va `:hover` = 2 ta Class/Pseudo-class; `a` = 1 Element. Jami: (1, 2, 1).',
      ru: '`#nav` (1 ID), `.item` + `:hover` (2 класса/псевдокласса), `a` (1 тег) → (1, 2, 1).',
      en: '1 ID (`#nav`), 2 class/pseudo-classes (`.item` + `:hover`), and 1 type selector (`a`) = (1, 2, 1).',
    },
  },
  {
    id: 'ex-css-2',
    trackId: 'css',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'Katta uzun sahifalarda ekran tashqarisidagi bo‘limlarni chizishni kechiktirib, dastlabki render tezligini oshiruvchi CSS xossasi qaysi?',
      ru: 'Какое CSS-свойство пропускает Layout и Paint для секций за пределами экрана до прокрутки к ним?',
      en: 'Which CSS property skips layout and painting for off-screen sections until the user scrolls near them?',
    },
    options: {
      uz: [
        'content-visibility: auto',
        'pointer-events: none',
        'backface-visibility: hidden',
        'overflow-anchor: none',
      ],
      ru: [
        'content-visibility: auto',
        'pointer-events: none',
        'backface-visibility: hidden',
        'overflow-anchor: none',
      ],
      en: [
        'content-visibility: auto',
        'pointer-events: none',
        'backface-visibility: hidden',
        'overflow-anchor: none',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: '`content-visibility: auto` (odatda `contain-intrinsic-size` bilan) ko‘rinmayotgan bo‘limlarni render qilishni chetlab o‘tadi.',
      ru: '`content-visibility: auto` в паре с `contain-intrinsic-size` кардинально ускоряет рендер длинных страниц.',
      en: '`content-visibility: auto` paired with `contain-intrinsic-size` skips off-screen rendering work.',
    },
  },
  {
    id: 'ex-css-3',
    trackId: 'css',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: 'CSS Custom Properties (`--accent`) bilan SASS o‘zgaruvchilari (`$accent`) ning asosiy farqi nimada?',
      ru: 'В чём принципиальное отличие CSS-переменных (`--accent`) от SASS-переменных (`$accent`)?',
      en: 'What is the fundamental capability CSS custom properties (`--accent`) have that Sass variables (`$accent`) lack?',
    },
    options: {
      uz: [
        'CSS o‘zgaruvchilari runtime (brauzerda) DOM kaskadi bo‘yicha ishlaydi va JS/media-query bilan jonli o‘zgaradi',
        'SASS o‘zgaruvchilari ranglarni saqlay olmaydi',
        'CSS o‘zgaruvchilari faqat `:root` da ishlaydi',
        'CSS o‘zgaruvchilari brauzerda statik matnga aylanadi',
      ],
      ru: [
        'CSS-переменные живут в рантайме, наследуются по DOM и мгновенно меняются при смене темы или media-query',
        'SASS-переменные работают медленнее в браузере',
        'CSS-переменные нельзя использовать внутри calc()',
        'SASS-переменные не поддерживают числа',
      ],
      en: [
        'CSS custom properties live at runtime, inherit through the DOM cascade, and update live via JS or dark-mode classes',
        'Sass variables cannot be used in media queries',
        'CSS custom properties are stripped during minification',
        'Sass variables run in the browser runtime',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'SASS o‘zgaruvchilari kompilatsiyada yo‘qoladi; CSS `--var` esa jonli DOM kaskadida yashaydi.',
      ru: 'SASS компилируется в статику, а CSS custom properties динамичны в самом браузере.',
      en: 'Sass variables vanish at build time; CSS custom properties cascade and react live in the browser.',
    },
  },

  // JAVASCRIPT (3 unique topics: this binding, structuredClone vs JSON, Map vs Object)
  {
    id: 'ex-js-1',
    trackId: 'javascript',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'Arrow funksiyaning (`() => {}`) oddiy funksiyadan `this` bo‘yicha asosiy farqi qanday?',
      ru: 'Как определяется значение `this` внутри стрелочной функции по сравнению с обычной?',
      en: 'How does `this` resolution differ inside an arrow function compared to a regular function?',
    },
    options: {
      uz: [
        'Arrow funksiya o‘zining `this` ga ega emas; u tashqi leksik muhitdan `this` ni meros oladi va `.bind()` bilan o‘zgarmaydi',
        'Arrow funksiya doim `window` ni ko‘rsatadi',
        '`.call()` yordamida arrow funksiyaning `this` ini almashtirish mumkin',
        'Arrow funksiya `new` operatori bilan konstruktor bo‘la oladi',
      ],
      ru: [
        'У стрелочной функции нет своего `this` — он берётся из лексического окружения и не меняется через `.bind()`',
        'Стрелочная функция всегда привязана к `globalThis`',
        'Метод `.apply()` меняет `this` стрелочной функции',
        'Стрелочную функцию можно вызывать через `new`',
      ],
      en: [
        'Arrow functions have no own `this`; they lexically inherit the enclosing scope’s `this` and ignore `.bind()/.call()`',
        'Arrow functions always bind `this` to `globalThis`',
        '`.call()` overrides `this` on an arrow function',
        'Arrow functions can act as constructors with `new`',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'Arrow funksiya yaratilgan joyidagi tashqi `this` ni qulflab oladi, shuning uchun `call/apply/bind` ham uni o‘zgartira olmaydi.',
      ru: 'Стрелочная функция захватывает `this` из внешней области видимости раз и навсегда.',
      en: 'Arrow functions resolve `this` lexically at definition time, ignoring dynamic call-site binding.',
    },
  },
  {
    id: 'ex-js-2',
    trackId: 'javascript',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: '`JSON.parse(JSON.stringify(obj))` o‘rniga `structuredClone(obj)` ishlatishning ustunligi nimada?',
      ru: 'Какое преимущество даёт `structuredClone(obj)` по сравнению с `JSON.parse(JSON.stringify(obj))`?',
      en: 'What does native `structuredClone(obj)` preserve that `JSON.parse(JSON.stringify(obj))` corrupts or drops?',
    },
    options: {
      uz: [
        'Date, Map, Set, RegExp va siklik havolalarni (circular references) buzmasdan nusxalaydi',
        'Funksiyalar va DOM tugunlarini ham nusxalaydi',
        'Obyektni avtomatik `Object.freeze` qiladi',
        'Faqat oddiy massivlar uchun ishlaydi',
      ],
      ru: [
        'Корректно клонирует Date, Map, Set, RegExp и циклические ссылки',
        'Клонирует функции и живые DOM-элементы',
        'Выполняется быстрее только на строках',
        'Удаляет все свойства со значением null',
      ],
      en: [
        'Preserves Date, Map, Set, RegExp, typed arrays, and handles circular references cleanly',
        'Clones class methods and live DOM elements',
        'Freezes the cloned object deeply',
        'Converts undefined fields into empty strings',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'JSON usuli Date ni satrga aylantiradi, Map/Set ni `{}` ga tashlab yuboradi va siklik havolada qulaydi. `structuredClone` esa bularning barchasini saqlaydi.',
      ru: 'JSON теряет Map/Set/undefined и падает на циклических ссылках; `structuredClone` решает это нативно.',
      en: 'JSON serialization destroys Dates, Maps, Sets, and crashes on circular links; `structuredClone` preserves them.',
    },
  },
  {
    id: 'ex-js-3',
    trackId: 'javascript',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: 'Tez-tez kalit qo‘shilib-o‘chiriladigan katta lug‘at (cache/dictionary) uchun oddiy `{}` dan ko‘ra `Map` qaysi jihatdan ustun?',
      ru: 'Почему для часто обновляемых словарей с произвольными ключами `Map` лучше обычного объекта `{}`?',
      en: 'Why is `Map` preferable over a plain object `{}` for high-churn key-value caches?',
    },
    options: {
      uz: [
        'Har qanday turdagi kalit (obyekt ham), O(1) `.size` xossasi va prototip to‘qnashuvi yo‘qligi',
        '`Map` avtomatik `localStorage` ga saqlanadi',
        '`Map` JSON.stringify ga to‘g‘ridan-to‘g‘ri aylanadi',
        'Oddiy obyekt maksimal 100 ta kalit sig‘diradi',
      ],
      ru: [
        'Любые типы ключей, свойство `.size` за O(1), гарантированный порядок вставки и отсутствие коллизий с Object.prototype',
        'Map автоматически сохраняется в IndexedDB',
        'Map напрямую сериализуется в JSON без преобразования',
        'Обычный объект не поддерживает строковые ключи',
      ],
      en: [
        'Supports non-string keys, O(1) `.size`, insertion order, and zero prototype-key collisions (like `__proto__`)',
        'Map automatically persists across browser reloads',
        'Map serializes directly via JSON.stringify',
        'Plain objects cannot delete keys dynamically',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: '`Map` kalitlari `toString` yoki `constructor` kabi Object.prototype nomlari bilan to‘qnashmaydi va tez-tez qo‘shish/o‘chirish uchun optimallashgan.',
      ru: '`Map` защищён от коллизий с прототипом (`constructor`, `toString`) и оптимизирован под частые вставки/удаления.',
      en: '`Map` avoids prototype collisions and is engine-optimized for frequent additions and deletions.',
    },
  },

  // DOM (3 unique topics: Shadow DOM encapsulation, textContent vs innerText, ResizeObserver)
  {
    id: 'ex-dom-1',
    trackId: 'dom',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'Elementga matn yozish/o‘qishda `textContent` nima uchun `innerText` dan tezroq va xavfsizroq?',
      ru: 'Почему для чтения и записи текста `textContent` быстрее, чем `innerText`?',
      en: 'Why is `textContent` faster and more predictable than `innerText`?',
    },
    options: {
      uz: [
        '`innerText` CSS ko‘rinishini hisoblash uchun majburiy Reflow chaqiradi; `textContent` esa to‘g‘ridan-to‘g‘ri DOM tugun matnini oladi',
        '`textContent` HTML teglarini ham render qiladi',
        '`innerText` XSS hujumiga chidamsiz',
        'Ikkalasi ham aynan bir xil ishlaydi',
      ],
      ru: [
        '`innerText` учитывает CSS (скрытые элементы) и вызывает дорогой Reflow, а `textContent` читает сырой текст DOM мгновенно',
        '`textContent` парсит HTML-теги как разметку',
        '`innerText` работает только внутри `<p>`',
        'Между ними нет никакой разницы',
      ],
      en: [
        '`innerText` is CSS-aware and triggers layout recalculation (Reflow), whereas `textContent` reads raw node text directly',
        '`textContent` executes embedded script tags',
        '`innerText` ignores newline characters',
        'They are identical aliases in modern browsers',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: '`innerText` qaysi matn ko‘rinishini (display: none emasligini) bilish uchun stillarni qayta hisoblaydi; `textContent` esa layoutga tegmaydi.',
      ru: '`innerText` вынужден учитывать стили отображения, вызывая перерасчёт макета, тогда как `textContent` работает напрямую с узлами.',
      en: '`innerText` computes styled visibility causing reflow; `textContent` directly reads/writes text nodes safely without HTML parsing.',
    },
  },
  {
    id: 'ex-dom-2',
    trackId: 'dom',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: 'Shadow DOM (`attachShadow({ mode: "open" })`) ning asosiy muhandislik vazifasi nima?',
      ru: 'Какую главную задачу решает Shadow DOM (`attachShadow`)?',
      en: 'What is the primary architectural purpose of Shadow DOM?',
    },
    options: {
      uz: [
        'Komponentning ichki DOM daraxti va CSS stillarini tashqi sahifadan to‘liq izolyatsiya (encapsulation) qilish',
        'React Virtual DOM ni almashtirish',
        'Brauzer keshini shifrlash',
        'Ma’lumotlar bazasiga ulanish',
      ],
      ru: [
        'Инкапсуляция внутреннего DOM и CSS-стилей компонента от стилей внешней страницы',
        'Ускорение сетевых fetch-запросов',
        'Замена Web Workers',
        'Автоматическая компиляция TypeScript',
      ],
      en: [
        'Encapsulating a component’s internal DOM subtree and scoped CSS away from outer page styles',
        'Replacing React’s reconciliation algorithm',
        'Caching HTTP responses automatically',
        'Running JavaScript off the main thread',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'Shadow DOM Web Componentlarga tashqi global CSS sizib kirmasligini va ichki stillar tashqariga chiqmasligini kafolatlaydi.',
      ru: 'Shadow DOM изолирует разметку и CSS виджета, чтобы глобальные стили страницы не сломали его.',
      en: 'Shadow DOM scopes styles and DOM queries inside the shadow boundary, preventing CSS leakage.',
    },
  },
  {
    id: 'ex-dom-3',
    trackId: 'dom',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: 'Yon panel (sidebar) ochilganda asosiy grafik konteynerining kengligi o‘zgarganini kuzatish uchun qaysi API to‘g‘ri?',
      ru: 'Какой браузерный API отслеживает изменение размеров конкретного DOM-элемента (например, при сворачивании сайдбара)?',
      en: 'Which browser API detects when a specific element’s dimensions change (e.g., when a collapsible sidebar shifts layout)?',
    },
    options: {
      uz: ['window.onresize', 'ResizeObserver', 'MutationObserver', 'PerformanceObserver'],
      ru: ['window.onresize', 'ResizeObserver', 'MutationObserver', 'PerformanceObserver'],
      en: ['window.onresize', 'ResizeObserver', 'MutationObserver', 'PerformanceObserver'],
    },
    correctIndex: 1,
    explanation: {
      uz: '`window.onresize` faqat oyna o‘lchami o‘zgarganda ishlaydi; konteyner ichki kengligi o‘zgarganda esa faqat `ResizeObserver` xabar beradi.',
      ru: '`window.onresize` не срабатывает при изменении ширины отдельного блока; для этого создан `ResizeObserver`.',
      en: '`window.onresize` only fires on viewport changes, whereas `ResizeObserver` observes layout size changes on any target element.',
    },
  },

  // REACT (3 unique topics: Error Boundaries, useSyncExternalStore, StrictMode double invoke)
  {
    id: 'ex-react-1',
    trackId: 'react',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'React 18/19 da `StrictMode` development rejimida nima uchun komponent va effectlarni ikki marta ishga tushiradi?',
      ru: 'Зачем в React `StrictMode` (в dev-режиме) намеренно вызывает рендер и useEffect дважды?',
      en: 'Why does React `StrictMode` intentionally double-invoke renders and effects in development?',
    },
    options: {
      uz: [
        'Sof bo‘lmagan renderlar va tozalash funksiyasi (cleanup) yozilmagan effect xatolarini erta aniqlash uchun',
        'Production tezligini oshirish uchun',
        'Har doim 2 ta API so‘rov yuborish majburiy bo‘lgani uchun',
        'TypeScript xatolarini tuzatish uchun',
      ],
      ru: [
        'Чтобы выявить нечистые рендеры и забытую функцию очистки (cleanup) в useEffect до выхода в продакшен',
        'Из-за бага в сборщике Vite',
        'Чтобы удвоить нагрузку на сервер',
        'Для поддержки устаревших классовых компонентов',
      ],
      en: [
        'To surface impure render side effects and missing useEffect cleanup logic early in development',
        'Because React 19 renders twice in production too',
        'To pre-warm the browser cache',
        'To force double network requests',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'Production da ikki marta chaqirilmaydi. Dev rejimda bu sizning effect cleanup (`return () => ...`) to‘g‘ri yozilganini tekshiradi.',
      ru: 'В продакшене этого нет; в разработке двойной цикл mount → unmount → mount проверяет корректность cleanup.',
      en: 'Production only runs once; dev-only mount → cleanup → remount exposes missing teardowns and impure state mutations.',
    },
  },
  {
    id: 'ex-react-2',
    trackId: 'react',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'React Error Boundary (`componentDidCatch` / `getDerivedStateFromError`) qaysi turdagi xatolarni USHLAY OLMAYDI?',
      ru: 'Какие ошибки React Error Boundary НЕ перехватывает автоматически?',
      en: 'Which category of errors does a React Error Boundary NOT catch?',
    },
    options: {
      uz: [
        'Event handlerlar (onClick) va asinxron setTimeout / Promise ichidagi xatolarni',
        'Render vaqtidagi JSX xatolarini',
        'Farzand komponent konstruktoridagi xatolarni',
        'Lifecycle metodlaridagi xatolarni',
      ],
      ru: [
        'Ошибки внутри обработчиков событий (onClick) и асинхронных колбэков (setTimeout, fetch)',
        'Ошибки во время рендера дочерних компонентов',
        'Ошибки в методах жизненного цикла',
        'Ошибки в пользовательских хуках при рендере',
      ],
      en: [
        'Errors inside event handlers (onClick) and asynchronous callbacks (setTimeout / Promises)',
        'Errors thrown during child component rendering',
        'Errors thrown inside lifecycle methods',
        'Errors thrown synchronously inside custom hooks during render',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'Error Boundary faqat React render fazasidagi xatolarni tutadi. Event handler va async kodlarda oddiy `try/catch` ishlatish shart.',
      ru: 'Error Boundary ловит только ошибки фазы рендера/коммита. В кликах и промисах нужен обычный `try/catch`.',
      en: 'Error Boundaries only catch errors during rendering and lifecycle phases; use `try/catch` inside event handlers and async tasks.',
    },
  },
  {
    id: 'ex-react-3',
    trackId: 'react',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'Brauzerning tashqi holatiga (masalan, `navigator.onLine` yoki Redux store) concurrent-xavfsiz obuna bo‘lish uchun React 18+ da qaysi hook ishlatiladi?',
      ru: 'Какой хук в React 18+ предназначен для безопасной подписки на внешние источники данных без эффекта tearing?',
      en: 'Which React 18+ hook safely subscribes components to external mutable stores without concurrent tearing?',
    },
    options: {
      uz: [
        'useSyncExternalStore',
        'useImperativeHandle',
        'useDebugValue',
        'useInsertionEffect',
      ],
      ru: [
        'useSyncExternalStore',
        'useImperativeHandle',
        'useDebugValue',
        'useInsertionEffect',
      ],
      en: [
        'useSyncExternalStore',
        'useImperativeHandle',
        'useDebugValue',
        'useInsertionEffect',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: '`useSyncExternalStore(subscribe, getSnapshot)` tashqi store va brauzer API larini Reactning concurrent renderi bilan sinxronlashtiradi.',
      ru: '`useSyncExternalStore` гарантирует консистентный снимок внешнего состояния во время конкурентного рендера.',
      en: '`useSyncExternalStore` guarantees tear-free snapshots from external stores and browser APIs during concurrent rendering.',
    },
  },

  // BACKEND (3 unique topics: HTTP 429 Retry-After, BFF/N+1 GraphQL vs REST, SSE vs WebSockets)
  {
    id: 'ex-backend-1',
    trackId: 'backend',
    difficulty: { uz: 'O‘rta', ru: 'Средний', en: 'Intermediate' },
    question: {
      uz: 'Serverdan `429 Too Many Requests` va `Retry-After: 30` javobi kelganda frontend qanday yo‘l tutishi kerak?',
      ru: 'Как должен реагировать фронтенд на статус `429 Too Many Requests` с заголовком `Retry-After: 30`?',
      en: 'How should a well-behaved frontend handle a `429 Too Many Requests` response with `Retry-After: 30`?',
    },
    options: {
      uz: [
        'Darhol cheksiz siklda qayta so‘rov yuborish',
        'Kamida 30 soniya kutish (yoki foydalanuvchiga aniq taymer ko‘rsatish) va avtomatik qayta urinishni to‘xtatish',
        'CORS sarlavhasini o‘chirish',
        'Foydalanuvchini tizimdan chiqarib yuborish (logout)',
      ],
      ru: [
        'Немедленно повторить запрос в цикле',
        'Выдержать паузу минимум 30 секунд перед повтором и показать пользователю понятный статус ожидания',
        'Сбросить локальный кэш браузера',
        'Разлогинить пользователя',
      ],
      en: [
        'Retry immediately in a tight loop',
        'Back off for at least 30 seconds before retrying and inform the user clearly',
        'Clear all HttpOnly cookies',
        'Force a page reload',
      ],
    },
    correctIndex: 1,
    explanation: {
      uz: 'Darhol qayta urinish serverdagi yuklamani yanada oshiradi. `Retry-After` qiymatiga hurmat bilan kutish shart.',
      ru: 'Мгновенные повторы усугубляют перегрузку (thundering herd); нужно уважать заголовок `Retry-After`.',
      en: 'Immediate retries amplify rate-limit storms; honoring `Retry-After` prevents cascading server overload.',
    },
  },
  {
    id: 'ex-backend-2',
    trackId: 'backend',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'Serverdan foydalanuvchiga faqat bir tomonlama jonli xabarlar (notifications, log stream) uzatish uchun WebSocket dan ko‘ra yengilroq texnologiya qaysi?',
      ru: 'Какая технология легче WebSocket для одностороннего потока событий с сервера на клиент (уведомления, стриминг)?',
      en: 'Which HTTP-native protocol is lighter than WebSockets when you only need server-to-client live updates?',
    },
    options: {
      uz: [
        'Server-Sent Events (EventSource)',
        'Har 100ms da short polling',
        'FTP protokoli',
        'LocalStorage event',
      ],
      ru: [
        'Server-Sent Events (EventSource)',
        'Частый short polling каждые 100мс',
        'WebRTC DataChannel',
        'IndexedDB',
      ],
      en: [
        'Server-Sent Events (EventSource)',
        '100ms short polling',
        'DNS TXT polling',
        'SMTP webhooks',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'SSE oddiy HTTP ustida ishlaydi, uzilganda avtomatik qayta ulanadi (`Last-Event-ID`) va alohida WebSocket server talab qilmaydi.',
      ru: 'SSE работает поверх обычного HTTP, сам переподключается при обрыве и идеален для односторонних стримов.',
      en: 'SSE runs over standard HTTP, auto-reconnects with `Last-Event-ID`, and avoids WebSocket upgrade complexity.',
    },
  },
  {
    id: 'ex-backend-3',
    trackId: 'backend',
    difficulty: { uz: 'Yuqori', ru: 'Сложный', en: 'Senior' },
    question: {
      uz: 'Frontend dasturchi sifatida BFF (Backend for Frontend) qatlamidan foydalanishning asosiy foydasi nimada?',
      ru: 'Зачем в архитектуре крупных приложений создают слой BFF (Backend for Frontend)?',
      en: 'What problem does a BFF (Backend for Frontend) layer solve for frontend engineering teams?',
    },
    options: {
      uz: [
        'Bir nechta mikroservis javoblarini birlashtirib, maxfiy API kalitlarni serverda saqlab, UI ga mos ixcham JSON berish',
        'Brauzerda CSS fayllarini o‘rnini bosish',
        'DOM daraxtini serverda saqlash',
        'HTTPS sertifikatini bekor qilish',
      ],
      ru: [
        'Агрегация нескольких микросервисов в один ответ, скрытие секретных ключей и форматирование данных строго под нужды UI',
        'Замена CSS-препроцессоров',
        'Отключение необходимости в React',
        'Хранение паролей в localStorage',
      ],
      en: [
        'Aggregating microservice calls, keeping API secrets server-side, and shaping payloads specifically for the UI',
        'Eliminating the need for HTML templates',
        'Compiling JavaScript inside SQL databases',
        'Bypassing browser TLS verification',
      ],
    },
    correctIndex: 0,
    explanation: {
      uz: 'BFF frontendda ortiqcha 5-6 ta API so‘rov (waterfall) qilishni kamaytiradi va maxfiy tokenlarni brauzerga chiqarmaydi.',
      ru: 'BFF убирает сетевые водопады на клиенте и надёжно прячет приватные ключи сторонних API.',
      en: 'A BFF eliminates client-side request waterfalls, trims over-fetched fields, and keeps private credentials off the browser.',
    },
  },
];
