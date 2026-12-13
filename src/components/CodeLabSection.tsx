import { useEffect, useRef, useState } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  EyeOff,
  Smartphone,
  Tablet,
  Monitor,
} from 'lucide-react';
import { CODE_CHALLENGES } from '../data/challenges';
import { UI_STRINGS } from '../data/translations';
import { Sparkles } from 'lucide-react';
import { Language } from '../types/learning';

export type DeviceMode = 'mobile' | 'tablet' | 'desktop';

interface CodeLabSectionProps {
  onAskAi?: (query: string, context: string) => void;
  lang: Language;
  solvedLabs: string[];
  onSolveLab: (labId: string) => void;
  deviceMode?: DeviceMode;
  onDeviceModeChange?: (mode: DeviceMode) => void;
}

type EditorTab = 'js' | 'html' | 'css';

export function CodeLabSection({
  onAskAi,
  lang,
  solvedLabs,
  onSolveLab,
  deviceMode: externalDeviceMode,
  onDeviceModeChange,
}: CodeLabSectionProps) {
  const t = UI_STRINGS[lang].codelab;
  const tw = UI_STRINGS[lang].workspace;
  const [localDeviceMode, setLocalDeviceMode] = useState<DeviceMode>('desktop');
  const deviceMode = externalDeviceMode ?? localDeviceMode;
  const setDeviceMode = (mode: DeviceMode) => {
    setLocalDeviceMode(mode);
    onDeviceModeChange?.(mode);
  };
  const [activeId, setActiveId] = useState(CODE_CHALLENGES[0].id);
  const challenge = CODE_CHALLENGES.find((c) => c.id === activeId) ?? CODE_CHALLENGES[0];

  const [htmlCode, setHtmlCode] = useState(challenge.starterHtml);
  const [cssCode, setCssCode] = useState(challenge.starterCss);
  const [jsCode, setJsCode] = useState(challenge.starterJs);
  const [editorTab, setEditorTab] = useState<EditorTab>('js');
  const [showSolution, setShowSolution] = useState(false);

  const [srcDoc, setSrcDoc] = useState('');
  const [testState, setTestState] = useState<'idle' | 'pass' | 'fail'>('idle');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const runCounterRef = useRef(0);

  const buildDocument = (
    html: string,
    css: string,
    js: string,
    withTests: boolean,
    runToken: number
  ) => {
    const runner = withTests
      ? `
        setTimeout(async () => {
          try {
            const msg = await (async () => { ${challenge.testScript} })();
            parent.postMessage({ type: 'lab-result', runToken: ${runToken}, ok: true, message: String(msg || 'Passed') }, '*');
          } catch (err) {
            parent.postMessage({ type: 'lab-result', runToken: ${runToken}, ok: false, message: err && err.message ? err.message : String(err) }, '*');
          }
        }, 30);
      `
      : '';

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>${css}</style>
</head>
<body>
${html}
<script>
  (function() {
    const _log = console.log;
    console.log = function(...args) {
      parent.postMessage({ type: 'lab-log', runToken: ${runToken}, message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
      _log.apply(console, args);
    };
    window.addEventListener('error', function(e) {
      parent.postMessage({ type: 'lab-result', runToken: ${runToken}, ok: false, message: e.message }, '*');
    });
    try {
      ${js}
      ${runner}
    } catch (err) {
      parent.postMessage({ type: 'lab-result', runToken: ${runToken}, ok: false, message: err.message }, '*');
    }
  })();
</script>
</body>
</html>`;
  };

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.runToken !== runCounterRef.current) return;
      if (data.type === 'lab-log') {
        setConsoleLogs((prev) => [...prev, data.message]);
      } else if (data.type === 'lab-result') {
        if (data.ok) {
          setTestState('pass');
          setConsoleLogs((prev) => [...prev, `PASS: ${data.message}`]);
          onSolveLab(challenge.id);
        } else {
          setTestState('fail');
          setConsoleLogs((prev) => [...prev, `FAIL: ${data.message}`]);
        }
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [challenge.id, onSolveLab]);

  const selectChallenge = (id: string) => {
    const next = CODE_CHALLENGES.find((c) => c.id === id) ?? CODE_CHALLENGES[0];
    setActiveId(next.id);
    setHtmlCode(next.starterHtml);
    setCssCode(next.starterCss);
    setJsCode(next.starterJs);
    setShowSolution(false);
    setTestState('idle');
    setConsoleLogs([]);
    runCounterRef.current += 1;
    setSrcDoc(
      buildDocument(next.starterHtml, next.starterCss, next.starterJs, false, runCounterRef.current)
    );
  };

  useEffect(() => {
    runCounterRef.current += 1;
    setSrcDoc(
      buildDocument(
        challenge.starterHtml,
        challenge.starterCss,
        challenge.starterJs,
        false,
        runCounterRef.current
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRun = (withTests: boolean) => {
    setConsoleLogs([]);
    if (!withTests) setTestState('idle');
    runCounterRef.current += 1;
    setSrcDoc(buildDocument(htmlCode, cssCode, jsCode, withTests, runCounterRef.current));
  };

  const handleReset = () => {
    setHtmlCode(challenge.starterHtml);
    setCssCode(challenge.starterCss);
    setJsCode(challenge.starterJs);
    setTestState('idle');
    setConsoleLogs([]);
    runCounterRef.current += 1;
    setSrcDoc(
      buildDocument(
        challenge.starterHtml,
        challenge.starterCss,
        challenge.starterJs,
        false,
        runCounterRef.current
      )
    );
  };

  const currentValue = editorTab === 'js' ? jsCode : editorTab === 'html' ? htmlCode : cssCode;
  const setCurrentValue = (val: string) => {
    if (editorTab === 'js') setJsCode(val);
    else if (editorTab === 'html') setHtmlCode(val);
    else setCssCode(val);
  };

  return (
    <section aria-labelledby="codelab-heading" className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h2
          id="codelab-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {t.sectionTitle}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.sectionDesc}
        </p>
      </div>

      {/* Challenge Selector Bar */}
      <div className="flex flex-wrap gap-2">
        {CODE_CHALLENGES.map((item) => {
          const isSolved = solvedLabs.includes(item.id);
          const isActive = item.id === challenge.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectChallenge(item.id)}
              className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2 ${
                isActive
                  ? 'bg-slate-900 dark:bg-sky-600 text-white border-transparent'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
              }`}
            >
              <span className="font-mono text-xs opacity-75">{item.number}</span>
              <span>{item.title[lang]}</span>
              {isSolved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          );
        })}
      </div>

      {/* Task Prompt */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {challenge.number}: {challenge.title[lang]}
          </h3>
          {solvedLabs.includes(challenge.id) && (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {t.solvedTag}
            </span>
          )}
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {challenge.objective[lang]}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {challenge.hint[lang]} · {challenge.testSummary[lang]}
        </p>
      </div>

      {/* Split Editor + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Editor */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
            <div className="inline-flex items-center gap-1">
              {(['js', 'html', 'css'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setEditorTab(tab)}
                  className={`px-3 py-1 rounded text-xs font-mono uppercase cursor-pointer ${
                    editorTab === tab
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showSolution ? t.hideSolution : t.showSolution}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetCode}</span>
              </button>
            </div>
          </div>

          <textarea
            aria-label={`${editorTab.toUpperCase()} editor`}
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
            spellCheck={false}
            className="w-full min-h-[280px] flex-1 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm p-4 leading-relaxed focus:outline-none resize-y"
          />

          {showSolution && (
            <div className="border-t border-slate-800 bg-slate-900/90 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-emerald-400 font-mono">
                <span>Reference Solution</span>
                <button
                  type="button"
                  onClick={() => {
                    setJsCode(challenge.solutionJs);
                    setEditorTab('js');
                  }}
                  className="underline cursor-pointer"
                >
                  Apply to JS Editor
                </button>
              </div>
              <pre className="text-xs font-mono text-slate-200 overflow-x-auto">
                <code>{challenge.solutionJs}</code>
              </pre>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 px-4 py-3 bg-slate-900 border-t border-slate-800">
            <button
              type="button"
              onClick={() => handleRun(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-800 text-slate-100 hover:bg-slate-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{t.runPreview}</span>
            </button>
            <button
              type="button"
              onClick={() => handleRun(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.runTests}</span>
            </button>
          </div>
        </div>

        {/* Right Live Preview & Console */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex-1 flex flex-col">
            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t.previewTitle}
              </span>
              <div
                role="group"
                aria-label={tw.deviceLabel}
                className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg"
              >
                {(
                  [
                    { id: 'mobile', label: tw.mobile, Icon: Smartphone },
                    { id: 'tablet', label: tw.tablet, Icon: Tablet },
                    { id: 'desktop', label: tw.desktop, Icon: Monitor },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDeviceMode(id)}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                      deviceMode === id
                        ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-2 sm:p-3 flex justify-center overflow-x-auto">
              <div
                className="bg-white rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-200 flex flex-col w-full"
                style={{
                  maxWidth:
                    deviceMode === 'mobile'
                      ? '375px'
                      : deviceMode === 'tablet'
                      ? '768px'
                      : '100%',
                }}
              >
                <iframe
                  title="Live Sandbox Preview"
                  sandbox="allow-scripts"
                  srcDoc={srcDoc}
                  className="w-full min-h-[220px] flex-1 bg-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400">{t.consoleTitle}</span>
              {testState === 'pass' && (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.passedLabel}</span>
                </span>
              )}
              {testState === 'fail' && (
                <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{t.failedLabel}</span>
                </span>
              )}
            </div>

            <div className="font-mono text-xs text-slate-200 space-y-1 min-h-[56px]">
              {consoleLogs.length === 0 ? (
                <span className="text-slate-500">&gt; ...</span>
              ) : (
                consoleLogs.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('PASS:')
                        ? 'text-emerald-400'
                        : line.startsWith('FAIL:')
                        ? 'text-rose-400'
                        : 'text-slate-200'
                    }
                  >
                    &gt; {line}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
            {onAskAi && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => onAskAi('Kod laboratoriyasidagi vazifa yoki xato boyicha yordam bering', activeChallenge.title[lang] + '\n\n' + jsCode)}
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
