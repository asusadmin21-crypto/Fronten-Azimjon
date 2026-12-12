import { CodeChallenge, ExamQuestion } from '../types/learning';
import { EXAMS_HTML_CSS_JS } from './examsHtmlCssJs';
import { EXAMS_DOM_REACT_BACKEND } from './examsDomReactBackend';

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
  ...EXAMS_HTML_CSS_JS,
  ...EXAMS_DOM_REACT_BACKEND,
];
