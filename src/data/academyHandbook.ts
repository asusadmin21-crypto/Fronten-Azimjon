export interface MiniProjectItem {
  id: string;
  level: 'Boshlangich' | 'Orta' | 'Amaliy';
  title: string;
  goal: string;
  steps: string[];
  code: string;
}

export interface ErrorFixItem {
  id: string;
  codeName: string;
  area: 'HTML' | 'CSS' | 'JavaScript' | 'React / Tarmoq';
  symptom: string;
  cause: string;
  fixCode: string;
}

export interface InterviewQaItem {
  id: string;
  topic: 'HTML & CSS' | 'JavaScript' | 'React & Brauzer';
  question: string;
  keyPoints: string[];
  example: string;
}

export const MINI_PROJECTS: MiniProjectItem[] = [
  {
    id: 'todo-list',
    level: 'Boshlangich',
    title: 'Interaktiv Vazifalar Ro\'yxati (Todo + LocalStorage)',
    goal: 'DOM element yaratish, hodisa (submit/click) boshqarish va sahifa yangilanganda ma\'lumotni saqlash.',
    steps: [
      'Input bo\'sh emasligini tekshirib (trim()), yangi vazifa obyektini massivga qo\'shing.',
      'JSON.stringify() bilan localStorage ga saqlang va sahifa ochilganda JSON.parse() bilan o\'qing.',
      'Bajarilgan vazifani classList.toggle("done") orqali belgilang va o\'chirish tugmasini qo\'shing.'
    ],
    code: `const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');

let todos = JSON.parse(localStorage.getItem('todos_v1') || '[]');

function render() {
  list.innerHTML = '';
  todos.forEach((item, idx) => {
    const li = document.createElement('li');
    li.textContent = item.text;
    if (item.done) li.classList.add('line-through', 'opacity-60');
    li.addEventListener('click', () => {
      todos[idx].done = !todos[idx].done;
      localStorage.setItem('todos_v1', JSON.stringify(todos));
      render();
    });
    list.appendChild(li);
  });
}

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  localStorage.setItem('todos_v1', JSON.stringify(todos));
  input.value = '';
  render();
});

render();`
  },
  {
    id: 'smart-calculator',
    level: 'Boshlangich',
    title: 'Xavfsiz Kalkulyator (Number & Nolga bo\'lish nazorati)',
    goal: 'Input matnini raqamga aylantirish, NaN tekshiruvi va noldan bo\'lish xatosining oldini olish.',
    steps: [
      'Ikki sonni Number() bilan o\'qing va Number.isNaN() orqali bo\'sh yoki noto\'g\'ri kirituvni tuting.',
      'Bo\'lish amalida ikkinchi son 0 ga teng bo\'lsa, ogohlantirish qaytaring.',
      'Natijani alohida natija maydoniga chiqaring.'
    ],
    code: `function calculate(aRaw, bRaw, op) {
  const a = Number(aRaw);
  const b = Number(bRaw);
  if (Number.isNaN(a) || Number.isNaN(b)) {
    return "Iltimos, ikkala maydonga ham to'g'ri son kiriting.";
  }
  if (op === '+') return String(a + b);
  if (op === '-') return String(a - b);
  if (op === '*') return String(a * b);
  if (op === '/') {
    if (b === 0) return "0 ga bo'lish mumkin emas!";
    return String(a / b);
  }
  return "Noma'lum amal.";
}`
  },
  {
    id: 'fetch-cards',
    level: 'Orta',
    title: 'API dan Ma\'lumot Yuklash va Xatoni Boshqarish (fetch + try/catch)',
    goal: 'Asinxron so\'rov yuborish, res.ok ni tekshirish, yuklanish holatini ko\'rsatish va xatolarni tutish.',
    steps: [
      'So\'rov boshlanishida loading = true qiling, tugagach finally blokida false ga qaytaring.',
      'Agar !res.ok bo\'lsa, status kodi bilan Error tashlang.',
      'Kelgan massivni .map() orqali kartalarga aylantiring.'
    ],
    code: `async function loadUsers(container) {
  container.innerHTML = '<p>Yuklanmoqda...</p>';
  try {
    const res = await fetch('https://jsonplaceholder.typicode.com/users?_limit=4');
    if (!res.ok) {
      throw new Error('Server javobi xato: ' + res.status);
    }
    const users = await res.json();
    container.innerHTML = users
      .map((u) => \`<div class="card"><h4>\${u.name}</h4><p>\${u.email}</p></div>\`)
      .join('');
  } catch (err) {
    container.innerHTML = \`<p class="error">Xatolik: \${err.message}</p>\`;
  }
}`
  },
  {
    id: 'responsive-grid-hero',
    level: 'Amaliy',
    title: 'Moslashuvchan Kartalar To\'ri (CSS Grid + clamp + box-sizing)',
    goal: 'Media-so\'rovsiz ham telefon, planshet va kompyuterda chiroyli moslashadigan karta tizimi.',
    steps: [
      'box-sizing: border-box ni barcha elementlarga qo\'llang.',
      'grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)) ishlatib ustunlarni avtomatik moslang.',
      'Shrift o\'lchamida clamp() qo\'llang.'
    ],
    code: `*, *::before, *::after {
  box-sizing: border-box;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.card-title {
  font-size: clamp(1.05rem, 2vw, 1.35rem);
  line-height: 1.35;
}`
  }
];

export const ERROR_FIXES: ErrorFixItem[] = [
  {
    id: 'json-unexpected-token',
    codeName: 'SyntaxError: Unexpected token ... in JSON at position 0',
    area: 'JavaScript',
    symptom: 'JSON.parse() chaqirilganda server HTML sahifa (masalan "The page c..." yoki 404 HTML) qaytargani sababli xato chiqadi.',
    cause: 'Javob JSON emas, balki matn yoki HTML formatida kelgan yoki avval JSON.stringify() qilinmagan.',
    fixCode: `function safeParseJson(raw, fallback = null) {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}`
  },
  {
    id: 'strict-equality-bug',
    codeName: '0 == "" yoki "5" + 2 = "52" kutilmagan natija',
    area: 'JavaScript',
    symptom: 'Taqqoslash yoki qo\'shishda son o\'rniga matn birikib ketadi yoki kutilmagan true/false qaytadi.',
    cause: '== (noqat\'iy tenglik) tipni o\'zgartiradi, + esa bitta tomoni string bo\'lsa birlashtirish (concat) qiladi.',
    fixCode: `// Yaxshi usul:
const price = Number(inputPrice.value); // "15000" -> 15000
const isMatch = userRole === 'admin'; // qat'iy tenglik (===)`
  },
  {
    id: 'css-overflow-padding',
    codeName: 'Element kengligi oshib ketishi va gorizontal scroll',
    area: 'CSS',
    symptom: 'width: 100% berilgan blokga padding yoki border qo\'shilganda ota konteynerdan chiqib ketadi.',
    cause: 'Standart content-box rejimida padding va border umumiy kenglikka qo\'shiladi.',
    fixCode: `*, *::before, *::after {
  box-sizing: border-box;
}
html, body {
  overflow-x: hidden;
}`
  },
  {
    id: 'react-infinite-effect',
    codeName: 'React useEffect cheksiz qayta ishlashi yoki stale state',
    area: 'React / Tarmoq',
    symptom: 'Komponent tinimsiz qayta render bo\'ladi yoki eski state qiymatini o\'qiydi.',
    cause: 'Dependency massivi noto\'g\'ri ko\'rsatilgan yoki effect ichida o\'zgaruvchi state to\'g\'ridan-to\'g\'ri yangilanmoqda.',
    fixCode: `useEffect(() => {
  let active = true;
  loadData().then((data) => {
    if (active) setItems(data);
  });
  return () => {
    active = false;
  };
}, []);`
  }
];

export const INTERVIEW_QAS: InterviewQaItem[] = [
  {
    id: 'q-box-model',
    topic: 'HTML & CSS',
    question: 'CSS Box Model nima va box-sizing: border-box nima uchun muhim?',
    keyPoints: [
      'Har bir element 4 qatlamdan iborat: content -> padding -> border -> margin.',
      'border-box da padding va border berilgan width/height ichida hisoblanadi, sahifa layouti buzilmaydi.'
    ],
    example: `*, *::before, *::after { box-sizing: border-box; }`
  },
  {
    id: 'q-flex-grid',
    topic: 'HTML & CSS',
    question: 'Flexbox va CSS Grid ni qaysi holatlarda tanlash kerak?',
    keyPoints: [
      'Flexbox — bir o\'qli joylashuv (menyu, tugmalar qatori, bitta satr/ustun) uchun.',
      'CSS Grid — ikki o\'qli (satr va ustunli) sahifa tuzilmasi va kartalar to\'ri uchun.'
    ],
    example: `.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }`
  },
  {
    id: 'q-eqeq-vs-eqeqeq',
    topic: 'JavaScript',
    question: '== va === o\'rtasidagi farq nimada va nima uchun === ishlatiladi?',
    keyPoints: [
      '=== (Strict equality) qiymatni ham, ma\'lumot turini (typeof) ham tekshiradi.',
      '== (Loose equality) avval turlarni keltirib chiqaradi (type coercion), bu esa yashirin xatolarga olib kelishi mumkin.'
    ],
    example: `'10' === 10 // false\nNumber('10') === 10 // true`
  },
  {
    id: 'q-event-loop',
    topic: 'JavaScript',
    question: 'JavaScript Event Loop qanday ishlaydi: Call Stack, Microtask va Macrotask tartibi?',
    keyPoints: [
      'Avval Call Stack dagi sinxron kod to\'liq bajariladi.',
      'Keyin Microtask queue (Promise.then, queueMicrotask) tozalanadi, undan so\'ng Macrotask (setTimeout, setInterval) navbati keladi.'
    ],
    example: `console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\n// Natija: 1 -> 3 -> 2`
  }
];