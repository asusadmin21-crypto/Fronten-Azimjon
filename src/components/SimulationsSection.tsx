import { useEffect, useState } from 'react';
import { Play, Pause, SkipForward, RotateCcw } from 'lucide-react';
import { UI_STRINGS } from '../data/translations';
import { Sparkles } from 'lucide-react';
import { Language } from '../types/learning';

interface SimulationsSectionProps {
  onAskAi?: (query: string, context: string) => void;
  lang: Language;
}

type SimTab = 'dom' | 'eventloop' | 'react';

interface DomStep {
  node: 'document' | 'section' | 'article' | 'button';
  phase: 'Capture' | 'Target' | 'Bubble';
  stopped?: boolean;
}

interface LoopScenario {
  id: 'race' | 'nested' | 'raf';
  title: Record<Language, string>;
  steps: {
    stack: string[];
    micro: string[];
    macro: string[];
    raf: string[];
    output: string[];
    note: Record<Language, string>;
  }[];
}

const LOOP_SCENARIOS: LoopScenario[] = [
  {
    id: 'race',
    title: {
      uz: 'Promise vs setTimeout Poygasi',
      ru: 'Гонка Promise и setTimeout',
      en: 'Promise vs setTimeout Ordering',
    },
    steps: [
      {
        stack: ['main()', 'console.log("Start")'],
        micro: [],
        macro: [],
        raf: [],
        output: ['Start'],
        note: {
          uz: '1-qadam: Sinxron kod darhol Call Stack ichida bajariladi.',
          ru: 'Шаг 1: Синхронный код мгновенно выполняется в Call Stack.',
          en: 'Step 1: Synchronous statements execute immediately on the Call Stack.',
        },
      },
      {
        stack: ['main()', 'setTimeout(cb, 0)'],
        micro: [],
        macro: ['Timer cb()'],
        raf: [],
        output: ['Start'],
        note: {
          uz: '2-qadam: setTimeout Web API ga topshirilib, taymeri tugagach Macrotask navbatiga tushadi.',
          ru: 'Шаг 2: Колбэк setTimeout уходит в очередь макрозадач (Macrotask Queue).',
          en: 'Step 2: setTimeout delegates to timer API and queues callback into Macrotasks.',
        },
      },
      {
        stack: ['main()', 'Promise.resolve().then(cb)'],
        micro: ['Promise.then()'],
        macro: ['Timer cb()'],
        raf: [],
        output: ['Start'],
        note: {
          uz: '3-qadam: Promise.then esa yuqori ustuvorlikdagi Microtask navbatiga tushadi.',
          ru: 'Шаг 3: Promise.then попадает в приоритетную очередь микрозадач.',
          en: 'Step 3: Promise.then registers into the high-priority Microtask Queue.',
        },
      },
      {
        stack: ['main()', 'console.log("End")'],
        micro: ['Promise.then()'],
        macro: ['Timer cb()'],
        raf: [],
        output: ['Start', 'End'],
        note: {
          uz: '4-qadam: Oxirgi sinxron qator bajarilib, Call Stack bo‘shaydi.',
          ru: 'Шаг 4: Завершается синхронный код, Call Stack очищается.',
          en: 'Step 4: Final synchronous log completes and Call Stack empties.',
        },
      },
      {
        stack: ['Promise.then()'],
        micro: [],
        macro: ['Timer cb()'],
        raf: [],
        output: ['Start', 'End', 'Microtask: Promise'],
        note: {
          uz: '5-qadam: Event Loop Macrotaskdan OLDIN butun Microtask navbatini bo‘shatadi!',
          ru: 'Шаг 5: Event Loop полностью очищает микрозадачи ДО следующей макрозадачи!',
          en: 'Step 5: Event Loop drains the entire Microtask Queue BEFORE any Macrotask!',
        },
      },
      {
        stack: ['Timer cb()'],
        micro: [],
        macro: [],
        raf: [],
        output: ['Start', 'End', 'Microtask: Promise', 'Macrotask: Timeout'],
        note: {
          uz: '6-qadam: Nihoyat navbatdagi Macrotask (setTimeout) bajariladi.',
          ru: 'Шаг 6: Наконец выполняется следующая макрозадача (setTimeout).',
          en: 'Step 6: Only now is the queued Macrotask popped and executed.',
        },
      },
    ],
  },
  {
    id: 'nested',
    title: {
      uz: 'Ichma-ich Microtask (Navbat Ochligi)',
      ru: 'Вложенные микрозадачи (Блокировка кадра)',
      en: 'Nested Microtasks Drain Rule',
    },
    steps: [
      {
        stack: ['clickHandler()'],
        micro: ['Microtask #1'],
        macro: ['Paint Frame', 'setTimeout()'],
        raf: [],
        output: ['Click handled'],
        note: {
          uz: '1-qadam: Klik hodisasi tugagach Microtask #1 navbatga tushadi.',
          ru: 'Шаг 1: Обработчик клика ставит в очередь Microtask #1.',
          en: 'Step 1: Click handler finishes after queuing Microtask #1.',
        },
      },
      {
        stack: ['Microtask #1'],
        micro: ['Microtask #2 (nested)'],
        macro: ['Paint Frame', 'setTimeout()'],
        raf: [],
        output: ['Click handled', 'Run Micro #1'],
        note: {
          uz: '2-qadam: Microtask #1 ishlab turib o‘z ichidan Microtask #2 ni qo‘shdi.',
          ru: 'Шаг 2: Microtask #1 порождает внутри себя новую Microtask #2.',
          en: 'Step 2: While running, Microtask #1 schedules another Microtask #2.',
        },
      },
      {
        stack: ['Microtask #2'],
        micro: [],
        macro: ['Paint Frame', 'setTimeout()'],
        raf: [],
        output: ['Click handled', 'Run Micro #1', 'Run Micro #2'],
        note: {
          uz: '3-qadam: Brauzer rasm chizmasdan turib yangi qo‘shilgan Microtask #2 ni ham darhol bajaradi!',
          ru: 'Шаг 3: Браузер не рисует экран, пока не выполнит и новую Microtask #2!',
          en: 'Step 3: The engine drains newly appended microtasks in the same turn before rendering!',
        },
      },
      {
        stack: ['Paint Frame'],
        micro: [],
        macro: ['setTimeout()'],
        raf: [],
        output: ['Click handled', 'Run Micro #1', 'Run Micro #2', 'Screen Painted'],
        note: {
          uz: '4-qadam: Endi Microtask bo‘sh — brauzer kadrni chizadi.',
          ru: 'Шаг 4: Очередь микрозадач пуста — браузер отрисовывает кадр.',
          en: 'Step 4: Microtask queue is empty, allowing the browser to paint.',
        },
      },
    ],
  },
  {
    id: 'raf',
    title: {
      uz: 'requestAnimationFrame va Render Bosqichi',
      ru: 'requestAnimationFrame и цикл рендера',
      en: 'requestAnimationFrame vs Timers',
    },
    steps: [
      {
        stack: ['scheduleWork()'],
        micro: ['Promise.then()'],
        macro: ['setTimeout(0)'],
        raf: ['rAF callback'],
        output: ['Scheduled'],
        note: {
          uz: '1-qadam: Bir vaqtda Promise, rAF va setTimeout navbatga qo‘yildi.',
          ru: 'Шаг 1: Одновременно запланированы Promise, rAF и setTimeout.',
          en: 'Step 1: Promise, requestAnimationFrame, and setTimeout are queued together.',
        },
      },
      {
        stack: ['Promise.then()'],
        micro: [],
        macro: ['setTimeout(0)'],
        raf: ['rAF callback'],
        output: ['Scheduled', '1. Microtask'],
        note: {
          uz: '2-qadam: Har doim birinchi Microtask bo‘shaydi.',
          ru: 'Шаг 2: Всегда первой очищается очередь микрозадач.',
          en: 'Step 2: Microtasks always drain first.',
        },
      },
      {
        stack: ['rAF callback'],
        micro: [],
        macro: ['setTimeout(0)'],
        raf: [],
        output: ['Scheduled', '1. Microtask', '2. rAF (Before Paint)'],
        note: {
          uz: '3-qadam: Kadr chizish vaqti yetganda rAF ishlaydi va keyin GPU ekran yangilanadi.',
          ru: 'Шаг 3: Перед самой отрисовкой кадра срабатывает requestAnimationFrame.',
          en: 'Step 3: Prior to browser Paint, requestAnimationFrame updates visual frame state.',
        },
      },
      {
        stack: ['setTimeout(0)'],
        micro: [],
        macro: [],
        raf: [],
        output: ['Scheduled', '1. Microtask', '2. rAF (Before Paint)', '3. Macrotask'],
        note: {
          uz: '4-qadam: Keyingi siklda setTimeout bajariladi.',
          ru: 'Шаг 4: В следующем цикле выполняется setTimeout.',
          en: 'Step 4: On the subsequent task turn, setTimeout runs.',
        },
      },
    ],
  },
];

export function SimulationsSection({ lang,
  onAskAi, }: SimulationsSectionProps) {
  const t = UI_STRINGS[lang].simulations;
  const [activeTab, setActiveTab] = useState<SimTab>('dom');

  // ---------- SIM 1: DOM EVENT FLOW ----------
  const [useCapture, setUseCapture] = useState(true);
  const [stopAtArticle, setStopAtArticle] = useState(false);
  const [domSteps, setDomSteps] = useState<DomStep[]>([]);
  const [domStepIdx, setDomStepIdx] = useState(-1);
  const [domPlaying, setDomPlaying] = useState(false);

  const buildDomTrace = (target: 'section' | 'article' | 'button') => {
    const chain: ('document' | 'section' | 'article' | 'button')[] =
      target === 'section'
        ? ['document', 'section']
        : target === 'article'
        ? ['document', 'section', 'article']
        : ['document', 'section', 'article', 'button'];

    const trace: DomStep[] = [];
    if (useCapture) {
      for (let i = 0; i < chain.length - 1; i++) {
        trace.push({ node: chain[i], phase: 'Capture' });
        if (stopAtArticle && chain[i] === 'article') {
          trace[trace.length - 1].stopped = true;
          return trace;
        }
      }
    }
    trace.push({ node: target, phase: 'Target' });
    if (stopAtArticle && target === 'article') {
      trace[trace.length - 1].stopped = true;
      return trace;
    }
    for (let i = chain.length - 2; i >= 0; i--) {
      trace.push({ node: chain[i], phase: 'Bubble' });
      if (stopAtArticle && chain[i] === 'article') {
        trace[trace.length - 1].stopped = true;
        return trace;
      }
    }
    return trace;
  };

  const triggerDomClick = (target: 'section' | 'article' | 'button') => {
    const trace = buildDomTrace(target);
    setDomSteps(trace);
    setDomStepIdx(0);
    setDomPlaying(true);
  };

  useEffect(() => {
    if (!domPlaying || domSteps.length === 0) return;
    if (domStepIdx >= domSteps.length - 1) {
      setDomPlaying(false);
      return;
    }
    const timer = setTimeout(() => setDomStepIdx((i) => i + 1), 650);
    return () => clearTimeout(timer);
  }, [domPlaying, domStepIdx, domSteps]);

  const currentDomStep = domStepIdx >= 0 ? domSteps[domStepIdx] : null;

  // ---------- SIM 2: JS EVENT LOOP ----------
  const [scenarioId, setScenarioId] = useState<'race' | 'nested' | 'raf'>('race');
  const [loopStepIdx, setLoopStepIdx] = useState(0);
  const [loopPlaying, setLoopPlaying] = useState(false);
  const [loopSpeedMs, setLoopSpeedMs] = useState(900);

  const scenario = LOOP_SCENARIOS.find((s) => s.id === scenarioId) ?? LOOP_SCENARIOS[0];
  const currentLoopFrame = scenario.steps[loopStepIdx] ?? scenario.steps[0];

  useEffect(() => {
    if (!loopPlaying) return;
    if (loopStepIdx >= scenario.steps.length - 1) {
      setLoopPlaying(false);
      return;
    }
    const timer = setTimeout(() => setLoopStepIdx((i) => i + 1), loopSpeedMs);
    return () => clearTimeout(timer);
  }, [loopPlaying, loopStepIdx, scenario.steps.length, loopSpeedMs]);

  // ---------- SIM 3: REACT FIBER TREE ----------
  const [colocateSearch, setColocateSearch] = useState(false);
  const [memoProductList, setMemoProductList] = useState(false);
  const [keyStrategy, setKeyStrategy] = useState<'id' | 'index'>('id');
  const [items, setItems] = useState([
    { id: 'sku-101', name: 'Fiber Router', note: 'Draft A' },
    { id: 'sku-102', name: 'DOM Inspector', note: 'Draft B' },
    { id: 'sku-103', name: 'Cache Layer', note: 'Draft C' },
  ]);
  const [renderCounts, setRenderCounts] = useState({
    App: 1,
    Header: 1,
    SearchBar: 1,
    ProductList: 1,
    Rows: 3,
  });
  const [lastUpdatedNodes, setLastUpdatedNodes] = useState<string[]>([]);

  const simulateSearchKeystroke = () => {
    const updated: string[] = [];
    setRenderCounts((prev) => {
      if (colocateSearch) {
        updated.push('SearchBar');
        return { ...prev, SearchBar: prev.SearchBar + 1 };
      }
      updated.push('App', 'Header', 'SearchBar');
      const listRenders = memoProductList ? 0 : 1;
      if (!memoProductList) updated.push('ProductList', 'Rows');
      return {
        App: prev.App + 1,
        Header: prev.Header + 1,
        SearchBar: prev.SearchBar + 1,
        ProductList: prev.ProductList + listRenders,
        Rows: prev.Rows + (memoProductList ? 0 : items.length),
      };
    });
    setLastUpdatedNodes(updated);
  };

  const simulatePrependItem = () => {
    const newId = `sku-${100 + items.length + 1}`;
    setItems((prev) => [
      { id: newId, name: `New Module #${prev.length + 1}`, note: '' },
      ...prev,
    ]);
    setRenderCounts((prev) => ({
      ...prev,
      App: prev.App + 1,
      ProductList: prev.ProductList + 1,
      Rows: prev.Rows + (keyStrategy === 'index' ? items.length + 1 : 1),
    }));
    setLastUpdatedNodes(['App', 'ProductList', 'Rows']);
  };

  const resetFiberSim = () => {
    setItems([
      { id: 'sku-101', name: 'Fiber Router', note: 'Draft A' },
      { id: 'sku-102', name: 'DOM Inspector', note: 'Draft B' },
      { id: 'sku-103', name: 'Cache Layer', note: 'Draft C' },
    ]);
    setRenderCounts({ App: 1, Header: 1, SearchBar: 1, ProductList: 1, Rows: 3 });
    setLastUpdatedNodes([]);
  };

  return (
    <section aria-labelledby="sim-heading" className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h2
          id="sim-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {t.sectionTitle}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.sectionDesc}
        </p>
      </div>

      {/* Simulator Mode Selector */}
      <div
        role="tablist"
        className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/70"
      >
        {(
          [
            { id: 'dom', label: t.tabDom },
            { id: 'eventloop', label: t.tabEventLoop },
            { id: 'react', label: t.tabReactFiber },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================= SIM 1: DOM PROPAGATION ================= */}
      {activeTab === 'dom' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Stage (Left ~65%) */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {lang === 'uz'
                  ? 'Istalgan ichki elementni bosing va hodisa oqimini kuzating'
                  : lang === 'ru'
                  ? 'Нажмите на любой узел дерева, чтобы запустить событие'
                  : 'Click any DOM node below to trace live event propagation'}
              </span>
              {currentDomStep && (
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                  Phase: {currentDomStep.phase} · currentTarget: &lt;{currentDomStep.node}&gt;
                  {currentDomStep.stopped ? ' [STOPPED]' : ''}
                </span>
              )}
            </div>

            {/* Interactive Nested DOM Boxes */}
            <div
              className={`p-5 rounded-xl border transition-colors ${
                currentDomStep?.node === 'document'
                  ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/50'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40'
              }`}
            >
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-3">
                document
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerDomClick('section');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.stopPropagation();
                    triggerDomClick('section');
                  }
                }}
                className={`p-5 rounded-xl border transition-colors cursor-pointer ${
                  currentDomStep?.node === 'section'
                    ? 'border-sky-500 bg-sky-100/70 dark:bg-sky-900/50'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="text-xs font-mono text-slate-600 dark:text-slate-300 mb-3">
                  &lt;section class="catalog"&gt;
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerDomClick('article');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.stopPropagation();
                      triggerDomClick('article');
                    }
                  }}
                  className={`p-5 rounded-xl border transition-colors cursor-pointer ${
                    currentDomStep?.node === 'article'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50'
                      : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/60'
                  }`}
                >
                  <div className="text-xs font-mono text-slate-600 dark:text-slate-300 mb-4">
                    &lt;article class="card"&gt;
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerDomClick('button');
                    }}
                    className={`px-5 py-2.5 rounded-lg font-mono text-sm font-semibold border transition-colors cursor-pointer ${
                      currentDomStep?.node === 'button'
                        ? 'bg-emerald-600 border-emerald-700 text-white'
                        : 'bg-sky-600 border-sky-700 text-white hover:bg-sky-700'
                    }`}
                  >
                    &lt;button&gt; Click Target &lt;/button&gt;
                  </button>
                </div>
              </div>
            </div>

            {/* Trace Timeline */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'uz'
                  ? 'Hodisa bosqichlari ketma-ketligi:'
                  : lang === 'ru'
                  ? 'Последовательность фаз:'
                  : 'Propagation Sequence:'}
              </div>
              <div className="flex flex-wrap gap-2">
                {domSteps.length === 0 ? (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'uz'
                      ? 'Boshlash uchun yuqoridagi tugmani bosing.'
                      : lang === 'ru'
                      ? 'Нажмите на <button> выше для старта.'
                      : 'Click <button> above to generate an event trace.'}
                  </span>
                ) : (
                  domSteps.map((step, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setDomPlaying(false);
                        setDomStepIdx(i);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer tabular-nums ${
                        i === domStepIdx
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {i + 1}. {step.phase}: {step.node}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Controls Deck (Right ~35%) */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              {t.controlsTitle}
            </h3>

            <div className="space-y-3">
              <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>addEventListener(..., &#123; capture: true &#125;)</span>
                <input
                  type="checkbox"
                  checked={useCapture}
                  onChange={(e) => setUseCapture(e.target.checked)}
                  className="w-4 h-4 accent-sky-600"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>&lt;article&gt; stopPropagation()</span>
                <input
                  type="checkbox"
                  checked={stopAtArticle}
                  onChange={(e) => setStopAtArticle(e.target.checked)}
                  className="w-4 h-4 accent-sky-600"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => triggerDomClick('button')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{t.play}</span>
              </button>
              <button
                type="button"
                disabled={domSteps.length === 0}
                onClick={() => {
                  setDomPlaying(false);
                  setDomStepIdx((i) => Math.min(i + 1, domSteps.length - 1));
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>{t.stepForward}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDomPlaying(false);
                  setDomSteps([]);
                  setDomStepIdx(-1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.reset}</span>
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
              {lang === 'uz'
                ? 'Capture yoqilgan bo‘lsa va article da stopPropagation() tursa, hodisa pastdagi button ga ham yetib bormaydi — shuning uchun delegation ehtiyotkorlik bilan ishlatiladi.'
                : lang === 'ru'
                ? 'Если stopPropagation() вызван в фазе Capture на родителе, событие даже не дойдёт до целевой кнопки.'
                : 'Calling stopPropagation() during Capture prevents the event from ever reaching the target button below.'}
            </p>
          </div>
        </div>
      )}

      {/* ================= SIM 2: JS EVENT LOOP ================= */}
      {activeTab === 'eventloop' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Call Stack */}
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Call Stack (LIFO)
                </div>
                <div className="min-h-[84px] flex flex-col-reverse gap-1.5">
                  {currentLoopFrame.stack.map((item, idx) => (
                    <div
                      key={idx}
                      className="px-2.5 py-1.5 text-xs font-mono bg-sky-600 text-white rounded"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Microtask Queue */}
              <div className="border border-emerald-200 dark:border-emerald-800/70 rounded-lg p-4 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2">
                <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  Microtask Queue (Priority 1)
                </div>
                <div className="min-h-[84px] flex flex-col gap-1.5">
                  {currentLoopFrame.micro.map((item, idx) => (
                    <div
                      key={idx}
                      className="px-2.5 py-1.5 text-xs font-mono bg-emerald-600 text-white rounded"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* rAF Queue */}
              <div className="border border-amber-200 dark:border-amber-800/70 rounded-lg p-4 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  Render / requestAnimationFrame
                </div>
                <div className="min-h-[60px] flex flex-col gap-1.5">
                  {currentLoopFrame.raf.map((item, idx) => (
                    <div
                      key={idx}
                      className="px-2.5 py-1.5 text-xs font-mono bg-amber-600 text-white rounded"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Macrotask Queue */}
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Macrotask / Task Queue
                </div>
                <div className="min-h-[60px] flex flex-col gap-1.5">
                  {currentLoopFrame.macro.map((item, idx) => (
                    <div
                      key={idx}
                      className="px-2.5 py-1.5 text-xs font-mono bg-slate-700 text-white rounded"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Console Output + Live Annotation */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-slate-950 text-slate-100 space-y-2">
              <div className="text-xs font-mono text-slate-400">Console Output</div>
              <div className="flex flex-wrap gap-2 font-mono text-xs">
                {currentLoopFrame.output.map((line, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 rounded bg-slate-800 text-sky-300 tabular-nums"
                  >
                    &gt; {line}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {currentLoopFrame.note[lang]}
            </p>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              {t.controlsTitle}
            </h3>

            <div className="space-y-2">
              {LOOP_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setLoopPlaying(false);
                    setScenarioId(sc.id);
                    setLoopStepIdx(0);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                    scenarioId === sc.id
                      ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {sc.title[lang]}
                </button>
              ))}
            </div>

            {/* Labeled Speed Slider */}
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                <label htmlFor="loop-speed">
                  {lang === 'uz' ? 'Qadam tezligi' : lang === 'ru' ? 'Скорость шага' : 'Step Interval'}
                </label>
                <span className="font-mono">{loopSpeedMs} ms</span>
              </div>
              <input
                id="loop-speed"
                type="range"
                min={350}
                max={1600}
                step={150}
                value={loopSpeedMs}
                onChange={(e) => setLoopSpeedMs(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  if (loopStepIdx >= scenario.steps.length - 1) setLoopStepIdx(0);
                  setLoopPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                {loopPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{loopPlaying ? t.pause : t.play}</span>
              </button>
              <button
                type="button"
                disabled={loopStepIdx >= scenario.steps.length - 1}
                onClick={() => {
                  setLoopPlaying(false);
                  setLoopStepIdx((i) => Math.min(i + 1, scenario.steps.length - 1));
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>{t.stepForward}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoopPlaying(false);
                  setLoopStepIdx(0);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.reset}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SIM 3: REACT FIBER TREE ================= */}
      {activeTab === 'react' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(
                [
                  { name: 'App', count: renderCounts.App, role: 'Root Container' },
                  { name: 'Header', count: renderCounts.Header, role: 'Static Nav' },
                  { name: 'SearchBar', count: renderCounts.SearchBar, role: 'Input Leaf' },
                  { name: 'ProductList', count: renderCounts.ProductList, role: `${items.length} Rows (${renderCounts.Rows} row renders)` },
                ] as const
              ).map((node) => {
                const highlighted = lastUpdatedNodes.includes(node.name);
                return (
                  <div
                    key={node.name}
                    className={`p-4 rounded-xl border transition-colors ${
                      highlighted
                        ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-50">
                        &lt;{node.name} /&gt;
                      </span>
                      <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 tabular-nums">
                        Renders: {node.count}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{node.role}</p>
                  </div>
                );
              })}
            </div>

            {/* Keyed List Preview */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Fiber List Identity (key=&#123;{keyStrategy === 'id' ? 'item.id' : 'index'}&#125;)</span>
                <span className="font-mono tabular-nums">{items.length} items</span>
              </div>
              <div className="space-y-1.5">
                {items.map((item, idx) => (
                  <div
                    key={keyStrategy === 'id' ? item.id : idx}
                    className="flex items-center justify-between px-3 py-2 rounded bg-slate-50 dark:bg-slate-800/60 text-xs font-mono"
                  >
                    <span className="text-slate-800 dark:text-slate-200">
                      key="{keyStrategy === 'id' ? item.id : idx}" → {item.name}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {keyStrategy === 'index' && items.length > 3
                        ? 'State shifted!'
                        : item.note || 'Fresh mount'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              {t.controlsTitle}
            </h3>

            <div className="space-y-3">
              <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>
                  {lang === 'uz'
                    ? 'Search state ni SearchBar ga tushirish (Colocation)'
                    : lang === 'ru'
                    ? 'Перенести state в SearchBar (Colocation)'
                    : 'Colocate state in SearchBar'}
                </span>
                <input
                  type="checkbox"
                  checked={colocateSearch}
                  onChange={(e) => setColocateSearch(e.target.checked)}
                  className="w-4 h-4 accent-sky-600"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>React.memo(ProductList)</span>
                <input
                  type="checkbox"
                  checked={memoProductList}
                  onChange={(e) => setMemoProductList(e.target.checked)}
                  className="w-4 h-4 accent-sky-600"
                />
              </label>

              <div className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300">
                <span>Key Strategy</span>
                <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setKeyStrategy('id')}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                      keyStrategy === 'id'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    item.id
                  </button>
                  <button
                    type="button"
                    onClick={() => setKeyStrategy('index')}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                      keyStrategy === 'index'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    index
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={simulateSearchKeystroke}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                {lang === 'uz'
                  ? 'Qidiruv maydoniga harf yozish (Trigger Input)'
                  : lang === 'ru'
                  ? 'Ввести символ в поиск (Trigger Input)'
                  : 'Simulate Search Keystroke'}
              </button>
              <button
                type="button"
                onClick={simulatePrependItem}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                {lang === 'uz'
                  ? 'Ro‘yxat boshiga yangi element qo‘shish (Prepend)'
                  : lang === 'ru'
                  ? 'Добавить элемент в начало списка (Prepend)'
                  : 'Prepend New Row to List'}
              </button>
              <button
                type="button"
                onClick={resetFiberSim}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.reset}</span>
              </button>
            </div>
          </div>
        </div>
      )}
            {onAskAi && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => onAskAi('Ushbu simulyatsiya qanday ishlayotganini tushuntirib bering', 'Simulyatsiya (DOM / Event Loop / React Fiber) boyicha tushuntirish kerak')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ustoz AI dan so'rash</span>
            </button>
          </div>
        )}
    </section>
  );
}
