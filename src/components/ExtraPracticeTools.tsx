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

const DEFAULT_SANDBOX_HTML = `<div class="card">
  <h3>Salom, Frontend!</h3>
  <p id="status">Tugmani bosib matnni o'zgartiring.</p>
  <button id="btn">Sinab ko'rish</button>
</div>`;

const DEFAULT_SANDBOX_CSS = `body {
  font-family: system-ui, sans-serif;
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
}`;

const DEFAULT_SANDBOX_JS = `const btn = document.getElementById('btn');
const statusEl = document.getElementById('status');
let count = 0;
btn?.addEventListener('click', () => {
  count += 1;
  if (statusEl) {
    statusEl.textContent = "Bosildi: " + count + " marta";
  }
});`;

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

export function ExtraPracticeTools({
  activeExtraTab,
  snippetsCount,
  dailyCompletedCount,
  dailyTotalCount,
  onAskAi,
}: ExtraPracticeToolsProps) {
  const [htmlCode, setHtmlCode] = useState(DEFAULT_SANDBOX_HTML);
  const [cssCode, setCssCode] = useState(DEFAULT_SANDBOX_CSS);
  const [jsCode, setJsCode] = useState(DEFAULT_SANDBOX_JS);
  const [runVersion, setRunVersion] = useState(0);

  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnswer, setDrillAnswer] = useState('');
  const [showSolution, setShowSolution] = useState(false);

  const [checkedSteps, setCheckedSteps] = useState<string[]>(() => readCheckedSteps());

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedSteps));
    } catch {
      // Ignore storage errors
    }
  }, [checkedSteps]);

  const previewDoc = useMemo(() => {
    return `<!doctype html>
<html>
<head><meta charset="utf-8" /><style>${cssCode}</style></head>
<body>${htmlCode}<script>${jsCode}<\/script></body>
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

  if (activeExtraTab === 'sandbox') {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Jonli HTML + CSS + JS Sinov Laboratoriyasi
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Kodni o‘zgartirib, natijasini darhol o‘ng yoki pastki oynada sinab ko‘ring.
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
            {onAskAi && (
              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    'Jonli sinov oynasidagi HTML, CSS va JS kodimni tahlil qilib bering',
                    `HTML:\n${htmlCode}\n\nCSS:\n${cssCode}\n\nJS:\n${jsCode}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ustoz AI bilan tekshirish</span>
              </button>
            )}
          </div>
          <iframe
            key={runVersion}
            title="Live Frontend Sandbox"
            srcDoc={previewDoc}
            sandbox="allow-scripts"
            className="w-full h-60 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950"
          />
        </div>
      </div>
    );
  }

  if (activeExtraTab === 'drills') {
    return (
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

          {onAskAi && (
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Ushbu mini-mashq bo'yicha javobimni tekshirib, tushuntirib bering: ${currentDrill.prompt}`,
                  `Topshiriq: ${currentDrill.prompt}\n\nMening javobim:\n${drillAnswer || '(yozilmadi)'}`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ustoz AI bilan tekshirish</span>
            </button>
          )}
        </div>

        {showSolution && (
          <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
            <code>{currentDrill.sampleSolution}</code>
          </pre>
        )}
      </div>
    );
  }

  if (activeExtraTab === 'checklist') {
    return (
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
    );
  }

  return (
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
  );
}