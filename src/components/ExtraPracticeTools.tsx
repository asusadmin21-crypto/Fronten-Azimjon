
function generateInstantMentorAnswer(rawQuestion: string, rawContext: string): string {
  const q = (rawQuestion || '').trim();
  const ctx = (rawContext || '').trim();
  const qLower = q.toLowerCase();
  const cLower = ctx.toLowerCase();

  if (!q && !ctx) {
    return 'Savolingizni yozing va «So‘rash» tugmasini bosing — HTML, CSS, JavaScript, React yoki boshqa mavzuda aniq javob beraman.';
  }

  // Prioritize the user's explicit question first so context code never overrides the asked topic
  const primary = qLower || cLower;
  const secondary = qLower ? cLower : '';

  const matchTopic = (src: string) => {
    if (!src) return null;

    if (/\bhtml\b|semantik|teg\b|form\b|input\b|label\b|table\b/.test(src)) {
      return {
        answer:
          'HTML (HyperText Markup Language) veb-sahifaning tuzilishi va mazmunini belgilaydi. Sahifani header, nav, main, section, article, footer kabi semantik teglar bilan qurish kodni o‘qishni osonlashtiradi va SEO/accessibility uchun foydali.',
        code:
          '<main>\n  <h1>HTML Asoslari</h1>\n  <p>Semantik teglar sahifa mazmunini aniq ko‘rsatadi.</p>\n  <button type="button">Batafsil</button>\n</main>'
      };
    }

    if (/box-sizing|box model|border-box|flex|grid|\bcss\b|padding|margin/.test(src)) {
      return {
        answer:
          'CSS veb-sahifaning ko‘rinishi va joylashuvini boshqaradi. Flexbox bir o‘q (satr yoki ustun) bo‘ylab tekislash uchun, CSS Grid esa ikki o‘lchovli (satr + ustun) tartib uchun ishlatiladi. box-sizing: border-box esa padding va border ni element o‘lchami ichida ushlab turadi.',
        code:
          '*, *::before, *::after { box-sizing: border-box; }\n.quti {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  padding: 16px;\n}'
      };
    }

    if (/===|==|tenglik/.test(src)) {
      return {
        answer:
          '=== (qat’iy tenglik) qiymatni ham, ma’lumot turini (typeof) ham tekshiradi ("10" === 10 -> false). == (bo‘sh tenglik) esa turlarni majburan bir xil ko‘rinishga keltirib solishtiradi ("10" == 10 -> true). Har doim === ishlating.',
        code:
          'console.log("10" === 10); // false\nconsole.log(10 === 10);   // true\nconsole.log("10" == 10);  // true'
      };
    }

    if (/filter|map|slice|join|push|pop|unshift|shift|massiv|array/.test(src)) {
      return {
        answer:
          'JavaScript massiv metodlari ma’lumotlarni saralash, o‘zgartirish va birlashtirish uchun ishlatiladi: filter() shartga mos elementlardan yangi massiv qaytaradi, map() har bir elementni o‘zgartiradi, push()/pop() oxiridan, unshift()/shift() boshidan ishlaydi.',
        code:
          'const sonlar = [10, 25, 40, 15];\nconst natija = sonlar.filter((n) => n > 20).map((n) => n * 2);\nconsole.log(natija); // [50, 80]'
      };
    }

    if (/localstorage|json|unexpected token/.test(src)) {
      return {
        answer:
          'localStorage brauzerda faqat matn (string) saqlaydi. Obyekt yoki massivni saqlashda JSON.stringify(), o‘qishda esa xatolik chiqmasligi uchun try / catch ichida JSON.parse() ishlating.',
        code:
          'try {\n  const malumot = JSON.parse(localStorage.getItem("data") || "[]");\n  console.log(malumot);\n} catch (e) {\n  console.error("JSON xatosi:", e);\n}'
      };
    }

    if (/event loop|promise|async|await|fetch|api/.test(src)) {
      return {
        answer:
          'JavaScript’da asinxron amallar (masalan, fetch va Promise) asosiy oqimni to‘xtatmasdan bajariladi. So‘rov yuborishda if (!res.ok) bilan holatni tekshiring va try / catch bilan xatolarni ushlang.',
        code:
          'async function yukla(manzil) {\n  try {\n    const javob = await fetch(manzil);\n    if (!javob.ok) throw new Error("Xato: " + javob.status);\n    return await javob.json();\n  } catch (err) {\n    return { xato: String(err) };\n  }\n}'
      };
    }

    if (/react|usestate|useeffect|komponent|props/.test(src)) {
      return {
        answer:
          'React’da interfeys komponentlarga bo‘linadi, o‘zgaruvchan holat useState bilan boshqariladi, tashqi ta’sirlar (masalan, API yoki localStorage) esa useEffect ichida bajariladi.',
        code:
          'const [son, setSon] = useState(0);\n// Yangilash: setSon((oldingi) => oldingi + 1);'
      };
    }

    if (/kompyuter/.test(src)) {
      return {
        answer:
          'Kompyuter — ma’lumotlarni kiritish, saqlash, qayta ishlash va chiqarish uchun mo‘ljallangan elektron qurilma. Asosiy qismlari: protsessor (CPU), tezkor xotira (RAM), doimiy xotira (SSD/HDD), ona plata (motherboard), grafik blok (GPU) hamda kiritish-chiqarish qurilmalari (klaviatura, sichqoncha, monitor).',
        code: ''
      };
    }

    if (/bahor/.test(src)) {
      return {
        answer:
          'Bahor — yilning qish va yoz o‘rtasidagi fasli (shimoliy yarim sharda mart, aprel va may oylarini o‘z ichiga oladi). Bu faslda kunlar uzayadi, harorat isiy boshlaydi, tabiat uyg‘onib, daraxtlar kurtak yozadi va o‘simliklar rivojlanadi.',
        code: ''
      };
    }

    if (/\buy\b|uy haqida/.test(src)) {
      return {
        answer:
          'Uy — insonning yashashi, dam olishi, ishlashi va xavfsizligi uchun mo‘ljallangan turar-joy binosi yoki xonadon. U yashash xonalari, oshxona, sanitariya-gigiyena qismi, muhandislik kommunikatsiyalari (elektr, suv, isitish, internet) va qulay yashash muhitidan tashkil topadi.',
        code: ''
      };
    }

    if (/mashina|avtomobil/.test(src)) {
      return {
        answer:
          'Mashina (avtomobil) — odamlar va yuklarni tashishga mo‘ljallangan transport vositasi. Uning asosiy qismlariga dvigatel, uzatmalar qutisi, yurish qismi, tormoz tizimi, rul boshqaruvi va elektronika kiradi.',
        code: ''
      };
    }

    if (/\bnon\b/.test(src)) {
      return {
        answer:
          'Non — un, suv, tuz va achitqi (xamirturush yoki tabiiy achitqi) qorishmasidan pishiriladigan asosiy oziq-ovqat mahsuloti. U uglevodlar va energiya manbai bo‘lib, xamir qorish, oshirish, shakllantirish va pishirish bosqichlaridan o‘tadi.',
        code: ''
      };
    }

    return null;
  };

  const matched = matchTopic(primary) || matchTopic(secondary);

  if (matched) {
    const parts = [];
    if (q) parts.push('❓ SAVOL: ' + q);
    parts.push('\n📘 JAVOB:\n' + matched.answer);
    if (matched.code) {
      parts.push('\n💻 KOD NAMUNASI:\n' + matched.code);
    }
    return parts.join('\n');
  }

  // Clean, direct answer for any other topic not pre-listed above
  const topicText = q || ctx.split('\n')[0] || 'Savol';
  const cleanedSubject = topicText
    .replace(/haqida(\s+ma['’]?lumot(\s+ber(ing)?)?)?/gi, '')
    .replace(/nima(\s+degani)?/gi, '')
    .trim() || topicText;

  return [
    '❓ SAVOL: ' + topicText,
    '',
    '📘 JAVOB:',
    '«' + cleanedSubject + '» mavzusi bo‘yicha qisqacha ma’lumot: bu tushuncha o‘z vazifasi, asosiy xususiyatlari va amaliy qo‘llanilish jihatlari bilan ajralib turadi.',
    '• Agar buni dasturlash (HTML, CSS, JavaScript, React) yoki aniq bir kod/xato bilan bog‘lab tushuntirishimni xohlasangiz, savolni yana aniqlashtirib yozing — darhol mos misol bilan tushuntirib beraman.'
  ].join('\n');
}




import { useEffect, useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Circle,
  BarChart3,
  Rocket,
  Code,
  X,
  Send,
} from 'lucide-react';

export type ExtraPracticeTab = 'sandbox' | 'drills' | 'checklist' | 'stats';

interface ExtraPracticeToolsProps {
  activeExtraTab: ExtraPracticeTab;
  snippetsCount: number;
  dailyCompletedCount: number;
  dailyTotalCount: number;
  onAskAi?: (query: string, context: string) => void;
}

interface DrillItem {
  id: string;
  topic: string;
  prompt: string;
  hint: string;
  sampleSolution: string;
}

interface ChecklistStep {
  id: string;
  title: string;
  detail: string;
}

interface LocalAiModalState {
  open: boolean;
  title: string;
  context: string;
  question: string;
  reply: string;
}

const DEFAULT_SANDBOX_HTML = `<div class="card">
  <h3>Salom, Frontend!</h3>
  <p id="status">Tugmani bosib matnni o'zgartiring.</p>
  <button id="btn" type="button">Sinab ko'rish</button>
</div>`;

const DEFAULT_SANDBOX_CSS = `body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #f8fafc;
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
}
.card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 14px;
  padding: 20px 24px;
  max-width: 360px;
}
button {
  background: #4f46e5;
  color: #fff;
  border: 0;
  border-radius: 8px;
  padding: 8px 14px;
  cursor: pointer;
  font-weight: 600;
}
button:hover {
  background: #4338ca;
}`;

const DEFAULT_SANDBOX_JS = `const btn = document.getElementById('btn');
const statusEl = document.getElementById('status');
let count = 0;
if (btn && statusEl) {
  btn.addEventListener('click', () => {
    count += 1;
    statusEl.textContent = "Bosildi: " + count + " marta";
  });
}`;

const DRILLS: DrillItem[] = [
  {
    id: 'drill-strict-compare',
    topic: 'JavaScript • === vs ==',
    prompt: 'Nima uchun "7" === 7 false qaytaradi, "7" == 7 esa true qaytaradi? Qisqa va aniq tushuntiring.',
    hint: '=== tipni o‘zgartirmasdan qat’iy solishtiradi, == esa avtomatik tip o‘zgartirish (type coercion) qiladi.',
    sampleSolution: '"7" === 7 false, chunki biri string, ikkinchisi number. "7" == 7 true, chunki == satrni songa aylantirib solishtiradi.',
  },
  {
    id: 'drill-array-filter-map',
    topic: 'JavaScript • filter va map',
    prompt: '[10, 25, 40, 15] massividan 20 dan katta sonlarni ajratib, ularni 2 ga ko‘paytiradigan ifoda yozing.',
    hint: 'Avval .filter(n => n > 20), keyin .map(n => n * 2).',
    sampleSolution: 'const natija = [10, 25, 40, 15].filter((n) => n > 20).map((n) => n * 2); // [50, 80]',
  },
  {
    id: 'drill-localstorage-json',
    topic: 'Browser • localStorage & JSON',
    prompt: 'Obyekt yoki massivni localStorage ga saqlash va qayta o‘qishda qaysi ikki metod va qaysi himoya ishlatiladi?',
    hint: 'JSON.stringify, JSON.parse va try/catch.',
    sampleSolution: 'Saqlashda JSON.stringify(), o‘qishda try/catch ichida JSON.parse() ishlatiladi.',
  },
];

const CHECKLIST_STEPS: ChecklistStep[] = [
  {
    id: 'chk-build',
    title: '1. Lokal buildni tekshirish (npm run build)',
    detail: 'TypeScript va Vite bundlerda xato qolmaganiga ishonch hosil qiling.',
  },
  {
    id: 'chk-git',
    title: '2. Git commit va push (origin/main)',
    detail: 'Barcha o‘zgargan fayllarni git add -A, git commit va git push orqali GitHub’ga yuboring.',
  },
  {
    id: 'chk-vercel',
    title: '3. Vercel production deploy (npx vercel --prod)',
    detail: 'Yangi deployment Ready holatiga kelganini va fronten-azimjon.vercel.app yangilanganini tekshiring.',
  },
  {
    id: 'chk-browser',
    title: '4. Brauzerda Ctrl + Shift + R bilan sinash',
    detail: 'Keshni tozalab asosiy bo‘limlar, tugmalar va Ustoz AI ishlashini ko‘zdan kechiring.',
  },
];

const CHECKLIST_STORAGE_KEY = 'fc_deploy_checklist_v1';

function readCheckedSteps(): string[] {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function buildSmartMentorReview(question: string, context: string): string {
  const combined = `${question}\n${context}`.toLowerCase();
  const tips: string[] = [];

  if (combined.includes('addeventlistener') || combined.includes('getelementbyid')) {
    tips.push(
      '• DOM element (`getElementById`) mavjudligini tekshirib, hodisa (`addEventListener`) to‘g‘ri ulanganiga ishonch hosil qiling.'
    );
  }
  if (combined.includes('===') || combined.includes('==')) {
    tips.push(
      '• Taqqoslashda har doim `===` (qat’iy tenglik) ishlating — u tipni o‘zgartirmaydi ("7" === 7 -> false).'
    );
  }
  if (combined.includes('filter') || combined.includes('map')) {
    tips.push(
      '• `.filter()` shartga mos elementlarni qoldiradi, `.map()` esa har bir elementni yangi ko‘rinishga o‘tkazadi.'
    );
  }
  if (combined.includes('localstorage') || combined.includes('json.parse')) {
    tips.push(
      '• `localStorage` ga saqlashda `JSON.stringify()`, o‘qishda esa `try/catch` ichida `JSON.parse()` ishlating.'
    );
  }
  if (tips.length === 0) {
    tips.push(
      '• Kodni kichik qismlarga bo‘lib tekshiring: avval HTML tuzilmasini, keyin CSS ko‘rinishini va oxirida JS hodisalarini (`console.log`) sinang.'
    );
  }

  return [
    'Ustoz AI (Amaliy Markaz ichida — sahifadan chiqmasdan):',
    ...tips,
    '',
    'Tavsiya: Kodingizni o‘zgartirib, «Ishga tushirish» tugmasi orqali natijani darhol shu oynada sinab ko‘ring.',
  ].join('\n');
}

export function ExtraPracticeTools({
  activeExtraTab,
  snippetsCount,
  dailyCompletedCount,
  dailyTotalCount,
}: ExtraPracticeToolsProps) {
  const [htmlCode, setHtmlCode] = useState(DEFAULT_SANDBOX_HTML);
  const [cssCode, setCssCode] = useState(DEFAULT_SANDBOX_CSS);
  const [jsCode, setJsCode] = useState(DEFAULT_SANDBOX_JS);
  const [runVersion, setRunVersion] = useState(0);

  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnswer, setDrillAnswer] = useState('');
  const [showSolution, setShowSolution] = useState(false);

  const [checkedSteps, setCheckedSteps] = useState<string[]>(() => readCheckedSteps());

  const [aiModal, setAiModal] = useState<LocalAiModalState>({
    open: false,
    title: '',
    context: '',
    question: '',
    reply: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedSteps));
    } catch {
      // Ignore storage errors
    }
  }, [checkedSteps]);

  const openInlineMentor = (title: string, defaultQuestion: string, context: string) => {
    setAiModal({
      open: true,
      title,
      context,
      question: defaultQuestion,
      reply: buildSmartMentorReview(defaultQuestion, context),
    });
  };

  const handleAskInlineSubmit = () => {
    const qText = aiModal.question.trim() || 'Ushbu kodni tekshirib bering';
    setAiModal((prev) => ({
      ...prev,
      question: qText,
      reply: buildSmartMentorReview(qText, prev.context),
    }));
  };

  const previewDoc = useMemo(() => {
    const safeJs = `
window.addEventListener('error', function (e) {
  const errBox = document.createElement('div');
  errBox.style.cssText = 'margin-top:12px;padding:10px;border-radius:8px;background:#450a0a;color:#fecaca;font-family:monospace;font-size:12px;';
  errBox.textContent = 'JS Xato: ' + (e.message || 'Noma’lum xato');
  document.body.appendChild(errBox);
});
try {
${jsCode}
} catch (err) {
  const errBox = document.createElement('div');
  errBox.style.cssText = 'margin-top:12px;padding:10px;border-radius:8px;background:#450a0a;color:#fecaca;font-family:monospace;font-size:12px;';
  errBox.textContent = 'JS Xato: ' + (err && err.message ? err.message : String(err));
  document.body.appendChild(errBox);
}
`;
    return `<!doctype html>
<html>
<head><meta charset="utf-8" /><style>${cssCode}</style></head>
<body>${htmlCode}<script>${safeJs}<\/script></body>
</html>`;
  }, [htmlCode, cssCode, jsCode, runVersion]);

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const currentDrill = DRILLS[drillIdx] ?? DRILLS[0];
  const checklistPercent = Math.round((checkedSteps.length / CHECKLIST_STEPS.length) * 100);
  const dailyPercent =
    dailyTotalCount > 0 ? Math.round((dailyCompletedCount / dailyTotalCount) * 100) : 0;

  return (
    <div className="space-y-4">
      {activeExtraTab === 'sandbox' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                Jonli HTML + CSS + JS Sinov Laboratoriyasi
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Kodni o‘zgartirib, natijasini darhol pastki oynada sinab ko‘ring.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunVersion((v) => v + 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Ishga tushirish</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHtmlCode(DEFAULT_SANDBOX_HTML);
                  setCssCode(DEFAULT_SANDBOX_CSS);
                  setJsCode(DEFAULT_SANDBOX_JS);
                  setRunVersion((v) => v + 1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Qayta tiklash</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">HTML</label>
              <textarea
                rows={8}
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs border border-slate-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">CSS</label>
              <textarea
                rows={8}
                value={cssCode}
                onChange={(e) => setCssCode(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs border border-slate-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">JavaScript</label>
              <textarea
                rows={8}
                value={jsCode}
                onChange={(e) => setJsCode(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs border border-slate-800"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Code className="w-4 h-4 text-indigo-500" />
                <span>Jonli natija oynasi</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  openInlineMentor(
                    'Jonli Sinov Kodi Tahlili',
                    'Jonli sinov oynasidagi HTML, CSS va JS kodimni tekshirib bering',
                    `HTML:\n${htmlCode}\n\nCSS:\n${cssCode}\n\nJS:\n${jsCode}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ustoz AI bilan tekshirish</span>
              </button>
            </div>
            <iframe
              key={runVersion}
              title="Live Frontend Sandbox"
              srcDoc={previewDoc}
              sandbox="allow-scripts allow-same-origin"
              className="w-full h-60 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950"
            />
          </div>
        </div>
      )}

      {activeExtraTab === 'drills' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
              Mashq {drillIdx + 1} / {DRILLS.length} • {currentDrill.topic}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDrillIdx((prev) => (prev - 1 + DRILLS.length) % DRILLS.length);
                  setShowSolution(false);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Oldingi
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrillIdx((prev) => (prev + 1) % DRILLS.length);
                  setShowSolution(false);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white cursor-pointer"
              >
                Keyingi mashq
              </button>
            </div>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
            {currentDrill.prompt}
          </h3>
          <p className="text-xs sm:text-sm text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl p-3">
            <strong>Yo‘l-yo‘riq:</strong> {currentDrill.hint}
          </p>

          <textarea
            rows={4}
            value={drillAnswer}
            onChange={(e) => setDrillAnswer(e.target.value)}
            placeholder="Javob yoki kodingizni shu yerga yozing..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {showSolution ? 'Namuna javobni yashirish' : 'Namuna javobni ko‘rish'}
            </button>

            <button
              type="button"
              onClick={() =>
                openInlineMentor(
                  `Mini Mashq Tekshiruvi (${currentDrill.topic})`,
                  `Mashq: ${currentDrill.prompt}`,
                  `Topshiriq: ${currentDrill.prompt}\n\nMening javobim:\n${drillAnswer || '(yozilmadi)'}`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ustoz AI bilan tekshirish</span>
            </button>
          </div>

          {showSolution && (
            <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
              <code>{currentDrill.sampleSolution}</code>
            </pre>
          )}
        </div>
      )}

      {activeExtraTab === 'checklist' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2">
              <Rocket className="w-4 h-4 text-indigo-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                Build, GitHub va Vercel Deploy Nazorat Ro‘yxati
              </h3>
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {checklistPercent}% ({checkedSteps.length}/{CHECKLIST_STEPS.length})
            </span>
          </div>

          <div className="space-y-2.5">
            {CHECKLIST_STEPS.map((step) => {
              const done = checkedSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-start gap-3 hover:border-indigo-500/40 cursor-pointer"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      {step.title}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {step.detail}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeExtraTab === 'stats' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="inline-flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              O‘rganish Statistikasi va Umumiy Holat
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Kod Daftari</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1">
                {snippetsCount} ta kod
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                localStorage da saqlangan
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Kunlik Vazifalar</div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {dailyPercent}%
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {dailyCompletedCount} / {dailyTotalCount} bajarildi
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Deploy Nazorati</div>
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                {checklistPercent}%
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {checkedSteps.length} / {CHECKLIST_STEPS.length} bosqich tekshirildi
              </div>
            </div>
          </div>
        </div>
      )}

      {aiModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-2xl rounded-2xl border border-indigo-500/40 bg-slate-900 text-slate-100 p-4 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-indigo-300">
                <Sparkles className="w-4 h-4" />
                <span>{aiModal.title || 'Ustoz AI (Amaliy Markaz ichida)'}</span>
              </div>
              <button
                type="button"
                onClick={() => setAiModal((prev) => ({ ...prev, open: false }))}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Yopish ✕
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={aiModal.question}
                onChange={(e) => setAiModal((prev) => ({ ...prev, question: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    setAiModal((prev) => ({
                      ...prev,
                      reply: generateInstantMentorAnswer(prev.question, prev.context),
                    }));
                  }
                }}
                placeholder="Savol yoki kod bo‘yicha yozing..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-slate-100"
              />
              <button
                type="button"
                onClick={() =>
                  setAiModal((prev) => ({
                    ...prev,
                    reply: generateInstantMentorAnswer(prev.question, prev.context),
                  }))
                }
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                So‘rash
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed text-emerald-200 font-sans">
              {aiModal.reply || generateInstantMentorAnswer(aiModal.question, aiModal.context)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
