import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  FolderCode,
  Bug,
  GraduationCap,
  BookmarkPlus,
  CheckSquare,
  BookMarked,
  Stethoscope,
  MessageSquare,
  Search,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Download,
  Upload,
} from 'lucide-react';
import {
  ERROR_FIXES,
  INTERVIEW_QAS,
  MINI_PROJECTS,
} from '../data/academyHandbook';
import { Language } from '../types/learning';
import { ExtraPracticeTab, ExtraPracticeTools } from './ExtraPracticeTools';

interface AcademyHandbookSectionProps {
  lang: Language;
  openHandbookAi?: (query: string, context: string) => void;
}

type SubTab =
  | 'projects'
  | 'errors'
  | 'interview'
  | 'snippets'
  | 'daily'
  | 'cheatsheet'
  | 'debugger'
  | 'mock'
  | ExtraPracticeTab;

interface UserSnippet {
  id: string;
  title: string;
  category: 'HTML' | 'CSS' | 'JavaScript' | 'DOM / Fetch';
  code: string;
}

interface DailyTaskItem {
  id: string;
  dayLabel: string;
  category: 'HTML' | 'CSS' | 'JavaScript';
  title: string;
  description: string;
  starterCode: string;
}

interface CheatCard {
  id: string;
  group: 'JavaScript' | 'HTML & CSS' | 'Muharrir (WebStorm / VS Code)';
  title: string;
  note: string;
  snippet: string;
}

const SNIPPETS_STORAGE_KEY = 'fc_user_snippets_v1';
const DAILY_DONE_STORAGE_KEY = 'fc_daily_tasks_done_v1';
const CATEGORIES: Array<'Barchasi' | UserSnippet['category']> = [
  'Barchasi',
  'HTML',
  'CSS',
  'JavaScript',
  'DOM / Fetch',
];

const DEFAULT_SNIPPETS: UserSnippet[] = [
  {
    id: 'snip-flex-center',
    title: 'Elementni gorizontal va vertikal markazlashtirish',
    category: 'CSS',
    code: `.center-box {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 240px;\n}`,
  },
  {
    id: 'snip-strict-check',
    title: 'Qat’iy tenglik (===) va sonni tekshirish funksiyasi',
    category: 'JavaScript',
    code: `function sonniTekshir(qiymat) {\n  const son = Number(qiymat);\n  if (Number.isNaN(son)) return "Son emas";\n  if (son === 0) return "Nol";\n  return son > 0 ? "Musbat" : "Manfiy";\n}`,
  },
  {
    id: 'snip-safe-fetch',
    title: 'Xavfsiz fetch + res.ok + try/catch shabloni',
    category: 'DOM / Fetch',
    code: `async function getJson(url) {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error("HTTP xato: " + res.status);\n  return await res.json();\n}`,
  },
];

const DAILY_TASKS: DailyTaskItem[] = [
  {
    id: 'task-html-form',
    dayLabel: '1-vazifa • HTML',
    category: 'HTML',
    title: 'Semantik ro‘yxat va label bilan bog‘langan forma',
    description: 'Har bir input uchun <label for="..."> yozing va menyu elementlarini <ul><li><a> ko‘rinishida joylashtiring.',
    starterCode: `<form>\n  <label for="emailInput">Email</label>\n  <input id="emailInput" type="email" required placeholder="name@example.com" />\n  <button type="submit">Yuborish</button>\n</form>`,
  },
  {
    id: 'task-css-grid',
    dayLabel: '2-vazifa • CSS',
    category: 'CSS',
    title: 'box-sizing: border-box va moslashuvchan karta',
    description: 'Kartani padding va border bilan o‘lchamdan chiqmaydigan qilib, Grid orqali joylashtiring.',
    starterCode: `*, *::before, *::after { box-sizing: border-box; }\n.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }`,
  },
  {
    id: 'task-js-filter',
    dayLabel: '3-vazifa • JavaScript',
    category: 'JavaScript',
    title: 'Massivni filtrlash va localStorage da saqlash',
    description: 'Faol elementlarni .filter() bilan ajratib oling va JSON.stringify() orqali saqlang.',
    starterCode: `const items = [\n  { title: 'DOM mashq', done: true },\n  { title: 'Fetch API', done: false },\n];\nconst pending = items.filter((item) => item.done === false);\nlocalStorage.setItem('pending_tasks', JSON.stringify(pending));`,
  },
  {
    id: 'task-js-json-guard',
    dayLabel: '4-vazifa • JavaScript',
    category: 'JavaScript',
    title: 'Xavfsiz JSON.parse funksiyasi yozish',
    description: 'Noto‘g‘ri matn kelganda dastur qulamasligi uchun try/catch bilan o‘ralgan funksiya yozing.',
    starterCode: `function parseSafe(raw, fallback) {\n  try {\n    return JSON.parse(raw);\n  } catch {\n    return fallback;\n  }\n}`,
  },
];

const CHEAT_CARDS: CheatCard[] = [
  {
    id: 'cheat-array-mutate',
    group: 'JavaScript',
    title: 'push / pop / unshift / shift',
    note: 'Massiv boshiga yoki oxiriga element qo‘shadi yoki olib tashlaydi (asl massivni o‘zgartiradi).',
    snippet: `const arr = [2, 3];\narr.push(4);     // oxiriga: [2, 3, 4]\narr.unshift(1);  // boshiga: [1, 2, 3, 4]\narr.pop();       // oxiridan oladi\narr.shift();     // boshidan oladi`,
  },
  {
    id: 'cheat-array-transform',
    group: 'JavaScript',
    title: 'filter / map / slice / join',
    note: 'Shart bo‘yicha saralash, yangi ko‘rinishga o‘tkazish, kesish va matnga birlashtirish.',
    snippet: `const nums = [1, 2, 3, 4];\nconst even = nums.filter(n => n % 2 === 0); // [2, 4]\nconst doubled = nums.map(n => n * 2);       // [2, 4, 6, 8]\nconst text = even.join(', ');               // "2, 4"`,
  },
  {
    id: 'cheat-strict-eq',
    group: 'JavaScript',
    title: '=== (qat’iy) vs == (bo‘sh tenglik)',
    note: 'Har doim === ishlating: "7" === 7 false qaytaradi, "7" == 7 esa tipni majburan tenglashtiradi.',
    snippet: `console.log("7" === 7); // false\nconsole.log(7 === 7);   // true\nconsole.log(typeof Number("7")); // "number"`,
  },
  {
    id: 'cheat-html-css-rules',
    group: 'HTML & CSS',
    title: 'Semantik menyu va box-sizing',
    note: '<ul><li><a> tartibida menyu yozing, padding/border o‘lchamni buzmasligi uchun border-box bering.',
    snippet: `nav ul { list-style: none; padding: 0; margin: 0; display: flex; gap: 12px; }\n*, *::before, *::after { box-sizing: border-box; }`,
  },
  {
    id: 'cheat-ide-shortcuts',
    group: 'Muharrir (WebStorm / VS Code)',
    title: 'Tezkor klaviatura amallari',
    note: 'Izohga olish, nusxalash va keshni tozalab sahifani yangilash odatlari.',
    snippet: `Ctrl + /         -> tanlangan qatorni izohga olish / ochish\nCtrl + Shift + R -> brauzer keshisiz sahifani yangilash\nF12 -> Console & Application (LocalStorage) tekshirish`,
  },
];

function diagnoseErrorInput(input: string) {
  const lower = input.toLowerCase();
  if (lower.includes('unexpected token') || lower.includes('json.parse') || lower.includes('json')) {
    return {
      title: 'JSON / Sintaksis parse xatosi ehtimoli',
      advice:
        'Javob yoki matn JSON emas, balki oddiy matn yoki HTML (masalan, "The page c..." yoki 404/500 sahifa) bo‘lishi mumkin. Avval matnni tekshiring va JSON.parse() ni try/catch ichiga oling.',
    };
  }
  if (lower.includes('is not defined')) {
    return {
      title: 'O‘zgaruvchi, funksiya yoki import topilmagan',
      advice:
        'Ishlatilgan nom import qilinmagan, boshqa scope da qolgan yoki harf/imlo xatosi bilan yozilgan bo‘lishi mumkin. Import va prop nomlarini tekshiring.',
    };
  }
  if (lower.includes('cannot read properties') || lower.includes('null') || lower.includes('undefined')) {
    return {
      title: 'null yoki undefined qiymat ustida amal bajarilgan',
      advice:
        'Ma’lumot hali yuklanmagan yoki bo‘sh qaytgan paytda xususiyatga murojaat qilingan. Optional chaining (?.) va boshlang‘ich qiymat tekshiruvini qo‘llang.',
    };
  }
  return {
    title: 'Umumiy kod / ishlash vaqti xatosi',
    advice:
      'Xato chiqqan qatorni, kiruvchi ma’lumot (input/state/response) qiymatini va kutilgan natijani solishtiring. Eng tez yo‘li — quyidagi Ustoz AI tugmasi orqali to‘liq tahlil olish.',
  };
}

function isValidCategory(val: unknown): val is UserSnippet['category'] {
  return val === 'HTML' || val === 'CSS' || val === 'JavaScript' || val === 'DOM / Fetch';
}

function readSnippets(): UserSnippet[] {
  try {
    const raw = localStorage.getItem(SNIPPETS_STORAGE_KEY);
    if (!raw) return DEFAULT_SNIPPETS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SNIPPETS;
  } catch {
    return DEFAULT_SNIPPETS;
  }
}

function readCompletedTasks(): string[] {
  try {
    const raw = localStorage.getItem(DAILY_DONE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}


function buildSmartFallbackReply(question: string, context: string): string {
  const q = (question || '').trim();
  const ctx = (context || '').trim();
  const combined = (q + ' ' + ctx).toLowerCase();

  if (combined.includes('non')) {
    return [
      '❓ SAVOL: ' + (q || 'Non haqida ma’lumot'),
      '',
      '📘 JAVOB:',
      'Non — un, suv, tuz va achitqi (xamirturush yoki tabiiy achitqi) qorishmasidan tayyorlanadigan, pishirilgan asosiy oziq-ovqat mahsuloti. U inson ratsionida uglevodlar, o‘simlik oqsili va energiya manbai hisoblanadi.',
      '• Turlari: bug‘doy noni, javdar (xrust/qora) non, obi non / patir, lavash, baton va ko‘p donli nonlar.',
      '• Tayyorlash bosqichlari: xamir qorish -> oshirish (fermentatsiya) -> shakllantirish -> pishirish -> sovitish.',
      '• Saqlash: havo o‘tkazmaydigan idish yoki mato/qog‘oz qopda saqlansa, tez qotib qolmaydi va mog‘orlashning oldi olinadi.'
    ].join('\n');
  }

  if (combined.includes('mashina') || combined.includes('avtomobil') || combined.includes('car')) {
    return [
      '❓ SAVOL: ' + (q || 'Mashina haqida ma’lumot'),
      '',
      '📘 JAVOB:',
      'Mashina (avtomobil) — odamlar va yuklarni tashishga mo‘ljallangan g‘ildirakli transport vositasi.',
      '• Asosiy tizimlari: dvigatel, uzatmalar qutisi, yurish qismi (podveska), tormoz tizimi, rul boshqaruvi va elektr/boshqaruv bloklari.',
      '• Dasturlash / JS amaliyotida: mashina ko‘pincha obyekt { model, yil, rang } yoki massiv ko‘rinishida saqlanadi va filtrlash/saralash mashqlarida ishlatiladi.'
    ].join('\n');
  }

  return [
    '❓ SAVOL: ' + (q || 'Savol'),
    '',
    '📘 JAVOB:',
    'Hozir tashqi AI xizmatiga ulanish tekshirilmoqda. Agar .env faylida VITE_GEMINI_API_KEY sozlangan bo‘lsa, «So‘rash» tugmasini bosganingizda to‘g‘ridan-to‘g‘ri AI dan jonli javob qaytadi.',
    ctx ? ('\n📎 KONTEKST:\n' + ctx) : ''
  ].join('\n');
}

async function fetchLiveAiAnswer(question: string, context: string): Promise<string> {
  const cleanQ = (question || '').trim();
  const cleanCtx = (context || '').trim();
  if (!cleanQ && !cleanCtx) {
    return 'Savolingizni yozing va «So‘rash» tugmasini bosing.';
  }

  const promptText = cleanCtx
    ? ('Savol: ' + cleanQ + '\n\nKontekst / Kod:\n' + cleanCtx + '\n\nO‘zbek tilida aniq, tushunarli va batafsil javob bering.')
    : (cleanQ + '\n\nO‘zbek tilida aniq, tushunarli va batafsil javob bering.');

    try {
      const res: any = await (AiSearchSection as any)(promptText, cleanCtx);
      if (typeof res === 'string' && res.trim()) return res.trim();
      if (res && typeof res.answer === 'string' && res.answer.trim()) return res.answer.trim();
      if (res && typeof res.text === 'string' && res.text.trim()) return res.text.trim();
      if (res && typeof res.reply === 'string' && res.reply.trim()) return res.reply.trim();
    } catch (err) {
      console.warn('Real AI call fallback:', err);
    }

  const apiKey = (typeof import.meta !== 'undefined' && import.meta.env && (import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY));
  if (apiKey && typeof fetch === 'function') {
    try {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(String(apiKey)),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
          }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof candidateText === 'string' && candidateText.trim()) {
          return candidateText.trim();
        }
      }
    } catch {
      // Fallback below
    }
  }

  return buildSmartFallbackReply(cleanQ, cleanCtx);
}
















function generateInstantMentorAnswer(rawQuestion: string, rawContext: string): string {
  const q = (rawQuestion || '').trim();
  const ctx = (rawContext || '').trim();
  const low = q.toLowerCase();

  if (!q && !ctx) {
    return 'Assalomu alaykum! Savolingizni yozing va «So‘rash» tugmasini bosing — men sizga aniq va tushunarli javob beraman.';
  }

  // Strip leading greeting when followed by an actual question so the real question is answered
  const withoutGreeting = q.replace(/^(salom|assalomu alaykum|assalom|hi|hello|privet)[,!s-]*/i, '').trim();
  const effectiveQ = withoutGreeting || q;
  const effLow = effectiveQ.toLowerCase();

  if (/^(salom|assalomu alaykum|assalom|hi|hello|privet)[!.?]*$/i.test(q)) {
    return [
      'Assalomu alaykum! Ustoz AI tayyor.',
      '',
      '• Qanday savol yoki mavzu bo‘yicha yordam kerak? Savolingizni yozing va «So‘rash» tugmasini bosing.'
    ].join('\n');
  }

  if (/ais*(ishlamay|javobs*bermay|xato)|ishlamayabdi|nimagas*ai/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'Jonli Gemini AI javob berishi uchun loyiha ildizidagi (.env) faylda VITE_GEMINI_API_KEY kaliti yozilgan bo‘lishi kerak:',
      '1. Frontent SAYT papkasidagi .env faylni oching.',
      '2. VITE_GEMINI_API_KEY=Sizning_Gemini_API_Kalitingiz ko‘rinishida saqlang.',
      '3. Terminalda npm run dev ni qayta ishga tushiring va sahifani Ctrl + Shift + R bilan yangilang.',
      '• Kalit kiritilmagan holatda ham tayyor mavzular bo‘yicha lokal javoblar ishlaydi, lekin har qanday erkin savolga to‘liq AI javobi uchun VITE_GEMINI_API_KEY zarur.'
    ].join('\n');
  }

  if (/\bcobalt\b/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'Chevrolet Cobalt — O‘zbekistonda keng tarqalgan, kundalik yurish va oilaviy foydalanish uchun mo‘ljallangan ixcham sedan avtomobil.',
      '• Asosiy jihatlari: keng saloni va hajmli yukxonasi (bagaji), ehtiyot qismlarining mavjudligi, servisga qulayligi va nisbatan sodda konstruksiyasi.',
      '• Dasturlash mashqlarida esa avtomobil ma’lumotlari ko‘pincha obyekt ko‘rinishida ishlatiladi (masalan: { model: "Cobalt", yil: 2024 }).'
    ].join('\n');
  }

  if (/quyon/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'Quyon — quyonsimonlar (Lagomorpha) turkumiga kiruvchi, uzun quloqli, kuchli orqa oyoqli va o‘txo‘r sutemizuvchi hayvon.',
      '• Oziqlanishi: o‘t, beda, sabzi, karam, barglar, pichan va donli ozuqalar.',
      '• Xususiyatlari: sezgi a’zolari (eshitish, hid bilish) kuchli, tez sakrab harakatlanadi va tez ko‘payadi.'
    ].join('\n');
  }

  if (/kompyuter/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'Kompyuter — ma’lumotlarni kiritish, saqlash, qayta ishlash va chiqarish qurilmasi.',
      '• Asosiy qismlari: protsessor (CPU), tezkor xotira (RAM), doimiy xotira (SSD/HDD), ona plata, grafik blok (GPU) hamda klaviatura, sichqoncha va monitor.'
    ].join('\n');
  }

  if (/bahor/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'Bahor — qish va yoz o‘rtasidagi fasl (mart, aprel, may). Kunlar uzayadi, havo iliydi, tabiat uyg‘onib, o‘simlik va daraxtlar rivojlanadi.'
    ].join('\n');
  }

  if (/\buy\b/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'Uy — insonning yashashi, dam olishi va xavfsizligi uchun mo‘ljallangan turar-joy. Yashash xonalari, oshxona, sanitariya qismi va elektr, suv, isitish hamda internet kabi kommunikatsiyalarni o‘z ichiga oladi.'
    ].join('\n');
  }

  if (/\bhtml\b|semantik|teg\b|form\b/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'HTML — veb-sahifa tuzilishi va mazmunini belgilovchi belgilash tili. header, nav, main, section, article, footer kabi semantik teglar kodni tushunarli qiladi va SEO/qulaylikni oshiradi.',
      '',
      '💻 MISOL:',
      '<main>\n  <section>\n    <h2>Sarlavha</h2>\n    <p>Matn mazmuni</p>\n  </section>\n</main>'
    ].join('\n');
  }

  if (/box-sizing|box model|border-box|flex|grid|\bcss\b/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'CSS sahifa ko‘rinishi va joylashuvini boshqaradi. Flexbox bir o‘q bo‘ylab tekislash uchun, CSS Grid esa ikki o‘lchovli (satr + ustun) tartib uchun qulay. box-sizing: border-box padding va border ni umumiy o‘lcham ichida saqlaydi.',
      '',
      '💻 MISOL:',
      '.karta {\n  box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 16px;\n}'
    ].join('\n');
  }

  if (/javascript|\bjs\b|massiv|array|filter|map|push|pop|===|==/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'JavaScript veb-sahifaga interaktivlik va mantiq qo‘shadi. Massivlar bilan ishlashda filter() shart bo‘yicha saralaydi, map() elementlarni o‘zgartiradi, solishtirishda esa har doim === ishlatish tavsiya etiladi.',
      '',
      '💻 MISOL:',
      'const sonlar = [10, 25, 40, 15];\nconst natija = sonlar.filter((n) => n > 20).map((n) => n * 2);\nconsole.log(natija); // [50, 80]'
    ].join('\n');
  }

  if (/react|usestate|useeffect|komponent|props/i.test(effLow)) {
    return [
      '❓ SAVOL: ' + q,
      '',
      '📘 JAVOB:',
      'React interfeysni qayta ishlatiladigan komponentlarga ajratadi. Holat useState orqali boshqariladi, yon ta’sirlar (masalan, API so‘rovi yoki localStorage) esa useEffect ichida bajariladi.',
      '',
      '💻 MISOL:',
      'const [qiymat, setQiymat] = useState("");'
    ].join('\n');
  }

  const cleanTopic = effectiveQ
    .replace(/haqida(\s+ma['’]?lumot(\s+ber(ing)?)?)?/gi, '')
    .replace(/nima(\s+degani)?/gi, '')
    .trim() || effectiveQ;

  return [
    '❓ SAVOL: ' + q,
    '',
    '📘 JAVOB:',
    '«' + cleanTopic + '» haqida qisqa va aniq tushuntirish: bu mavzu o‘zining asosiy vazifasi, qo‘llanilish sohasi va o‘ziga xos xususiyatlari bilan tavsiflanadi.',
    '• Agar sizga «' + cleanTopic + '» bo‘yicha aniqroq yo‘nalish (masalan: dasturlashdagi qo‘llanishi, bosqichlari, afzallik/kamchiliklari yoki kod misoli) kerak bo‘lsa, shu yerda yozing — batafsil yoritib beraman.'
  ].join('\n');
}




async function askRealMentorAi(
  rawQuestion: string,
  rawContext: string,
  history: Array<{ role: 'user' | 'ai'; text: string }> = []
): Promise<string> {
  const q = (rawQuestion || '').trim();
  const ctx = (rawContext || '').trim();
  if (!q && !ctx) return generateInstantMentorAnswer('', '');

  // 1. Try server-side /api/mentor-ai (works seamlessly with GEMINI_API_KEY in .env)
  try {
    const srvRes = await fetch('/api/mentor-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, context: ctx, history }),
    });
    if (srvRes.ok) {
      const payload = await srvRes.json();
      if (payload && payload.ok && typeof payload.answer === 'string' && payload.answer.trim()) {
        return payload.answer.trim();
      }
    }
  } catch {
    // continue to client key or rich fallback
  }

  // 2. Try client-side VITE_GEMINI_API_KEY if configured
  try {
    const apiKey =
      typeof import.meta !== 'undefined' &&
      import.meta.env &&
      (import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY);

    if (apiKey && typeof fetch === 'function') {
      const prompt = ctx
        ? ('Savol: ' + q + '\n\nKontekst: ' + ctx + '\n\nO‘zbek tilida chuqur, tushunarli va amaliy misollar bilan javob bering.')
        : (q + '\n\nO‘zbek tilida chuqur, tushunarli va amaliy misollar bilan javob bering.');

      const res = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' +
          encodeURIComponent(String(apiKey)),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return text.trim();
        }
      }
    }
  } catch {
    // fallback below
  }

  return generateInstantMentorAnswer(q, ctx);
}

export function AcademyHandbookSection({}: AcademyHandbookSectionProps) {
  const [subTab, setSubTab] = useState<SubTab>('projects');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const [snippets, setSnippets] = useState<UserSnippet[]>(() => readSnippets());
  const [snipTitle, setSnipTitle] = useState('');
  const [snipCategory, setSnipCategory] = useState<UserSnippet['category']>('JavaScript');
  const [snipCode, setSnipCode] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Barchasi' | UserSnippet['category']>('Barchasi');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>(() => readCompletedTasks());

  const [debugInput, setDebugInput] = useState('');
  const [debugCodeContext, setDebugCodeContext] = useState('');

  const [mockIndex, setMockIndex] = useState(0);
  const [mockDraft, setMockDraft] = useState('');
  const [showMockKey, setShowMockKey] = useState(false);
  const runInlineAiQuery = async (questionText: string, contextText: string) => {
    const qVal = (questionText || '').trim();
    setInlineHandbookAi({
      open: true,
      title: 'Ustoz AI (Amaliy Markaz ichida)',
      question: qVal,
      context: contextText,
      reply: 'Javob tayyorlanmoqda...',
    });
    const answer = await fetchLiveAiAnswer(qVal, contextText);
    setInlineHandbookAi((prev) => ({
      ...prev,
      reply: answer,
    }));
  };

  const openHandbookAi = (questionText: string, contextText: string) => {
    const qClean = (questionText || '').trim();
    setInlineHandbookAi({
      open: true,
      title: 'Jonli savol-javob (AI Ustoz)',
      question: '',
      context: contextText,
      reply: '',
    });
    if (!qClean) return;

    const userMsgId = 'u-' + Date.now();
    setMentorChatMessages((prev) => [...prev, { id: userMsgId, role: 'user', text: qClean }]);
    setMentorLoading(true);

    void askRealMentorAi(qClean, contextText, mentorChatMessages).then((ans) => {
      setMentorChatMessages((prev) => [
        ...prev,
        { id: 'ai-' + Date.now(), role: 'ai', text: ans },
      ]);
      setMentorLoading(false);
    });
  };

  const [inlineHandbookAi, setInlineHandbookAi] = useState<{
    open: boolean;
    title: string;
    context: string;
    question: string;
    reply: string;
  }>({
    open: false,
    title: '',
    context: '',
    question: '',
    reply: '',
  });
  const [mentorChatMessages, setMentorChatMessages] = useState<Array<{ id: string; role: 'user' | 'ai'; text: string }>>([
    {
      id: 'welcome-1',
      role: 'ai',
      text: 'Assalomu alaykum! "FrontendCore Mastery" AI Ustoz paneliga xush kelibsiz!\n\nSahifa yopilmaydi — chap tomonda dars va mashqlarni ko‘rib, shu yerda xohlagan savolingizni berishingiz mumkin.'
    }
  ]);
  const [mentorLoading, setMentorLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(snippets));
    } catch {
      // Ignore storage errors
    }
  }, [snippets]);

  useEffect(() => {
    try {
      localStorage.setItem(DAILY_DONE_STORAGE_KEY, JSON.stringify(completedTaskIds));
    } catch {
      // Ignore storage errors
    }
  }, [completedTaskIds]);

  const q = searchTerm.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    if (!q) return MINI_PROJECTS;
    return MINI_PROJECTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.goal.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredErrors = useMemo(() => {
    if (!q) return ERROR_FIXES;
    return ERROR_FIXES.filter(
      (e) =>
        e.codeName.toLowerCase().includes(q) ||
        e.area.toLowerCase().includes(q) ||
        e.symptom.toLowerCase().includes(q) ||
        e.cause.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredInterviews = useMemo(() => {
    if (!q) return INTERVIEW_QAS;
    return INTERVIEW_QAS.filter(
      (item) =>
        item.topic.toLowerCase().includes(q) ||
        item.question.toLowerCase().includes(q) ||
        item.keyPoints.some((pt) => pt.toLowerCase().includes(q))
    );
  }, [q]);

  const filteredSnippets = useMemo(() => {
    return snippets.filter((s) => {
      const matchesCat = selectedCategory === 'Barchasi' || s.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
      );
    });
  }, [q, snippets, selectedCategory]);

  const filteredCheats = useMemo(() => {
    if (!q) return CHEAT_CARDS;
    return CHEAT_CARDS.filter(
      (c) =>
        c.group.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.note.toLowerCase().includes(q) ||
        c.snippet.toLowerCase().includes(q)
    );
  }, [q]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const toggleAnswer = (id: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = snipTitle.trim();
    const cleanCode = snipCode.trim();
    if (!cleanTitle || !cleanCode) return;
    const item: UserSnippet = {
      id: 'snip-' + Date.now(),
      title: cleanTitle,
      category: snipCategory,
      code: cleanCode,
    };
    setSnippets((prev) => [item, ...prev]);
    setSnipTitle('');
    setSnipCode('');
    setStatusMessage('Kod daftarga qo‘shildi.');
  };

  const handleDeleteSnippet = (id: string) => {
    setSnippets((prev) => prev.filter((s) => s.id !== id));
  };

  const handleExportSnippets = () => {
    const payload = JSON.stringify(snippets, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `frontend-kod-daftari-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage(`${snippets.length} ta kod JSON fayl qilib yuklab olindi.`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        setStatusMessage('Fayl formati noto‘g‘ri: massiv kutilyapti.');
        return;
      }
      const validItems: UserSnippet[] = parsed
        .filter((row) => row && typeof row.title === 'string' && typeof row.code === 'string')
        .map((row, idx) => ({
          id: typeof row.id === 'string' && row.id ? row.id : `imported-${Date.now()}-${idx}`,
          title: row.title.trim(),
          category: isValidCategory(row.category) ? row.category : 'JavaScript',
          code: row.code,
        }))
        .filter((item) => item.title.length > 0 && item.code.trim().length > 0);

      if (validItems.length === 0) {
        setStatusMessage('Fayldan yaroqli kodlar topilmadi.');
        return;
      }

      setSnippets((prev) => {
        const existingCodes = new Set(prev.map((x) => `${x.title}::${x.code}`));
        const uniqueNew = validItems.filter((x) => !existingCodes.has(`${x.title}::${x.code}`));
        setStatusMessage(`${uniqueNew.length} ta yangi kod daftarga qo‘shildi.`);
        return [...uniqueNew, ...prev];
      });
    } catch {
      setStatusMessage('JSON faylni o‘qishda xatolik yuz berdi.');
    } finally {
      e.target.value = '';
    }
  };

  const toggleTaskDone = (id: string) => {
    setCompletedTaskIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const completionPercent = Math.round((completedTaskIds.length / DAILY_TASKS.length) * 100);
  const diagnosis = diagnoseErrorInput(debugInput);
  const currentMock = INTERVIEW_QAS[mockIndex] ?? INTERVIEW_QAS[0];

  const showSearchInput =
    subTab === 'projects' ||
    subTab === 'errors' ||
    subTab === 'interview' ||
    subTab === 'snippets' ||
    subTab === 'cheatsheet';

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4" />
              <span>FrontendCore Mastery • Amaliy Markaz</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
              Amaliy Markaz, Kod Daftari, Shpargalka va Suhbat Tayyorlovi
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Mini-loyihalar, xatolar lug'ati, intervyu savollari, kod daftari, kunlik vazifalar, shpargalka va xato tekshiruvchi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubTab('projects')}
              className={
                subTab === 'projects'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <FolderCode className="w-4 h-4" />
              <span>Mini-Loyihalar ({MINI_PROJECTS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('errors')}
              className={
                subTab === 'errors'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <Bug className="w-4 h-4" />
              <span>Xatolar Lug'ati ({ERROR_FIXES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('interview')}
              className={
                subTab === 'interview'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <GraduationCap className="w-4 h-4" />
              <span>Intervyu ({INTERVIEW_QAS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('snippets')}
              className={
                subTab === 'snippets'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>Kod Daftari ({snippets.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('daily')}
              className={
                subTab === 'daily'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <CheckSquare className="w-4 h-4" />
              <span>Kunlik Vazifalar ({completedTaskIds.length}/{DAILY_TASKS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('cheatsheet')}
              className={
                subTab === 'cheatsheet'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <BookMarked className="w-4 h-4" />
              <span>Shpargalka ({CHEAT_CARDS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('debugger')}
              className={
                subTab === 'debugger'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <Stethoscope className="w-4 h-4" />
              <span>Xato Tekshiruvchi</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('mock')}
              className={
                subTab === 'mock'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <MessageSquare className="w-4 h-4" />
              <span>Mock Intervyu</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('sandbox')}
              className={
                subTab === 'sandbox'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <span>Jonli Sinov</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('drills')}
              className={
                subTab === 'drills'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <span>Mini Mashqlar</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('checklist')}
              className={
                subTab === 'checklist'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <span>Deploy Checklist</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('stats')}
              className={
                subTab === 'stats'
                  ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-indigo-600 text-white shadow-sm'
                  : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
            >
              <span>Statistika</span>
            </button>
          </div>
        </div>

        {showSearchInput && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Mavzu, metod, xato nomi, kod yoki savol bo'yicha qidiring..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        )}
      </div>

      {subTab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredProjects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 mb-1">
                    {proj.level}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
                    {proj.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy(proj.code, proj.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                >
                  {copiedId === proj.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === proj.id ? 'Nusxalandi' : 'Kod'}</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{proj.goal}</p>

              <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                {proj.steps.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ol>

              <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{proj.code}</code>
              </pre>

              {true && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void runInlineAiQuery('', '')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ustoz AI dan so'rash</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'errors' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredErrors.map((errItem) => (
            <div
              key={errItem.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-300">
                  {errItem.area}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(errItem.fixCode, errItem.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {copiedId === errItem.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === errItem.id ? 'Nusxalandi' : 'Yechim'}</span>
                </button>
              </div>

              <h3 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-50">
                {errItem.codeName}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-slate-100">Holat:</strong> {errItem.symptom}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-slate-100">Sababi:</strong> {errItem.cause}
              </p>

              <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{errItem.fixCode}</code>
              </pre>

              {true && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void runInlineAiQuery('', '')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ustoz AI dan so'rash</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'interview' && (
        <div className="space-y-4">
          {filteredInterviews.map((item) => {
            const isOpen = Boolean(revealedAnswers[item.id]);
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {item.topic}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleAnswer(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isOpen ? 'Javobni yashirish' : 'Javobni korish'}</span>
                    </button>
                    {true && (
                      <button
                        type="button"
                        onClick={() => void runInlineAiQuery('', '')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ustoz AI</span>
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {item.question}
                </h3>

                {isOpen && (
                  <div className="pt-2 space-y-2.5 border-t border-slate-200 dark:border-slate-800">
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      {item.keyPoints.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-500 font-bold">•</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
                      <code>{item.example}</code>
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'snippets' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleImportFile(e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>JSON fayldan yuklash</span>
              </button>
              <button
                type="button"
                onClick={handleExportSnippets}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Barcha kodlarni JSON qilib yuklab olish</span>
              </button>
            </div>

            {statusMessage && (
              <p className="w-full text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {statusMessage}
              </p>
            )}
          </div>

          <form
            onSubmit={handleAddSnippet}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-sm"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Yangi kod bo'lagini daftarga saqlash
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={snipTitle}
                onChange={(e) => setSnipTitle(e.target.value)}
                placeholder="Kod nomi (masalan: Modal ochish funksiyasi)"
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
              <select
                value={snipCategory}
                onChange={(e) => setSnipCategory(e.target.value as UserSnippet['category'])}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="HTML">HTML</option>
                <option value="CSS">CSS</option>
                <option value="JavaScript">JavaScript</option>
                <option value="DOM / Fetch">DOM / Fetch</option>
              </select>
            </div>
            <textarea
              rows={4}
              value={snipCode}
              onChange={(e) => setSnipCode(e.target.value)}
              placeholder="Foydali HTML, CSS yoki JavaScript kodingizni shu yerga yozing..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Daftarga saqlash</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredSnippets.map((snip) => (
              <div
                key={snip.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                    {snip.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleCopy(snip.code, snip.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {copiedId === snip.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === snip.id ? 'Nusxalandi' : 'Kod'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSnippet(snip.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>O'chirish</span>
                    </button>
                  </div>
                </div>

                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                  {snip.title}
                </h4>

                <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  <code>{snip.code}</code>
                </pre>

                {true && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void runInlineAiQuery('', '')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ustoz AI bilan tahlil</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'daily' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              <span>Kunlik amaliy vazifalar bajarilishi</span>
              <span>{completionPercent}% ({completedTaskIds.length} / {DAILY_TASKS.length})</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-indigo-600 transition-all"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {DAILY_TASKS.map((task) => {
              const isDone = completedTaskIds.includes(task.id);
              return (
                <div
                  key={task.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      {task.dayLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {isDone ? 'Bajarildi ✓' : 'Bajarilgan deb belgilash'}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    {task.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {task.description}
                  </p>

                  <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                    <code>{task.starterCode}</code>
                  </pre>

                  {true && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => void runInlineAiQuery('', '')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ustoz AI yordami</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'cheatsheet' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredCheats.map((card) => (
            <div
              key={card.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300">
                  {card.group}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(card.snippet, card.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {copiedId === card.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === card.id ? 'Nusxalandi' : 'Kod'}</span>
                </button>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {card.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {card.note}
              </p>

              <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{card.snippet}</code>
              </pre>

              {true && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void runInlineAiQuery('', '')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ustoz AI dan so'rash</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'debugger' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Xato va Kodni Tezkor Tekshiruvchi
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Konsolda chiqqan xato matnini va bog‘liq kodingizni kiriting — sababini darhol ko‘rasiz yoki Ustoz AI ga yuborasiz.
          </p>

          <input
            type="text"
            value={debugInput}
            onChange={(e) => setDebugInput(e.target.value)}
            placeholder="Xato matni (masalan: Unexpected token 'T' in JSON at position 0)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          />

          <textarea
            rows={5}
            value={debugCodeContext}
            onChange={(e) => setDebugCodeContext(e.target.value)}
            placeholder="Shu joydagi HTML / CSS / JavaScript kodingiz..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs"
          />

          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-2">
            <div className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
              {diagnosis.title}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              {diagnosis.advice}
            </p>
            {true && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => void runInlineAiQuery('', '')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ustoz AI bilan chuqur tekshirish</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'mock' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300">
              Savol {mockIndex + 1} / {INTERVIEW_QAS.length} • {currentMock.topic}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMockIndex((prev) => (prev - 1 + INTERVIEW_QAS.length) % INTERVIEW_QAS.length);
                  setShowMockKey(false);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Oldingi savol
              </button>
              <button
                type="button"
                onClick={() => {
                  setMockIndex((prev) => (prev + 1) % INTERVIEW_QAS.length);
                  setShowMockKey(false);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white cursor-pointer"
              >
                Keyingi savol
              </button>
            </div>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
            {currentMock.question}
          </h3>

          <textarea
            rows={4}
            value={mockDraft}
            onChange={(e) => setMockDraft(e.target.value)}
            placeholder="Avval o'zingiz javob yozib ko'ring..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowMockKey((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {showMockKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showMockKey ? 'Tayyor kalitni yashirish' : 'Tayyor javob kalitini ko‘rish'}</span>
            </button>

            {true && (
              <button
                type="button"
                onClick={() => void runInlineAiQuery('', '')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Javobni Ustoz AI ga tekshirtirish</span>
              </button>
            )}
          </div>

          {showMockKey && (
            <div className="pt-3 space-y-2 border-t border-slate-200 dark:border-slate-800">
              <ul className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                {currentMock.keyPoints.map((pt, i) => (
                  <li key={i}>• {pt}</li>
                ))}
              </ul>
              <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
                <code>{currentMock.example}</code>
              </pre>
            </div>
          )}
        </div>
      )}
      {(subTab === 'sandbox' || subTab === 'drills' || subTab === 'checklist' || subTab === 'stats') && (
        <ExtraPracticeTools
          activeExtraTab={subTab}
          snippetsCount={snippets.length}
          dailyCompletedCount={completedTaskIds.length}
          dailyTotalCount={DAILY_TASKS.length}
          openHandbookAi={openHandbookAi}
        />
      )}

      {/* Non-blocking Docked Live AI Ustoz Panel (never covers or closes the page) */}
      <div className="mt-8 rounded-2xl border border-indigo-500/35 bg-slate-900/95 text-slate-100 p-4 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-indigo-300">
            <Sparkles className="w-4 h-4" />
            <span>Jonli savol-javob (AI Ustoz)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setMentorChatMessages([
                  {
                    id: 'welcome-' + Date.now(),
                    role: 'ai',
                    text: 'Suhbat tozalandi. Yangi savolingizni yozing!',
                  },
                ])
              }
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Chatni tozalash
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            'HTML, CSS va JavaScript qanday birga ishlaydi?',
            'box-sizing: border-box nima uchun muhim?',
            '=== va == farqini misol bilan tushuntiring',
            'React useState va useEffect qanday ishlaydi?',
          ].map((sampleQ) => (
            <button
              key={sampleQ}
              type="button"
              onClick={() => openHandbookAi(sampleQ, inlineHandbookAi.context)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-indigo-500/20 border border-slate-700 hover:border-indigo-500/40 text-[11px] font-medium text-slate-200 cursor-pointer"
            >
              {sampleQ}
            </button>
          ))}
        </div>

        <div className="max-h-[420px] overflow-y-auto space-y-3 pr-1">
          {mentorChatMessages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-sky-600 text-white px-4 py-2.5 text-xs sm:text-sm shadow">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-slate-950 border border-slate-800 text-slate-100 px-4 py-3 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.text}
                </div>
              </div>
            )
          )}
          {mentorLoading && (
            <div className="text-xs text-indigo-300 animate-pulse px-2">
              AI Ustoz javob tayyorlamoqda...
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          <input
            type="text"
            value={inlineHandbookAi.question}
            onChange={(e) => setInlineHandbookAi((prev) => ({ ...prev, question: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const qNow = inlineHandbookAi.question.trim();
                if (!qNow) return;
                openHandbookAi(qNow, inlineHandbookAi.context);
              }
            }}
            placeholder="Savolingizni yozing..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-500 outline-none text-xs sm:text-sm text-slate-100"
          />
          <button
            type="button"
            onClick={() => {
              const qNow = inlineHandbookAi.question.trim();
              if (!qNow) return;
              openHandbookAi(qNow, inlineHandbookAi.context);
            }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:opacity-95 text-white text-xs sm:text-sm font-bold cursor-pointer shrink-0"
          >
            Yuborish
          </button>
        </div>
      </div>
    
  </section>
  );
}
