import { useMemo, useState } from 'react';
import { Search, Sparkles, Copy, Check, AlertCircle, BookOpen } from 'lucide-react';
import { LESSONS, TRACKS } from '../data/curriculum';
import { W3_GLOSSARY } from '../data/w3Glossary';
import { UI_STRINGS } from '../data/translations';
import { Language } from '../types/learning';

interface AiSearchSectionProps {
  lang: Language;
  onOpenCurriculum?: () => void;
}

interface AiSearchResult {
  title: string;
  summary: string;
  practicalPoints: string[];
  codeExample: string;
}

const QUICK_TOPICS = [
  '<dialog>',
  'display: grid',
  'Event Loop',
  'closest()',
  'useEffect cleanup',
  'RBAC & CORS',
];

export function AiSearchSection({ lang, onOpenCurriculum }: AiSearchSectionProps) {
  const t = UI_STRINGS[lang].search;
  const tc = UI_STRINGS[lang].curriculum;

  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiSearchResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const normalizedQuery = queryText.trim().toLowerCase();

  const localGlossaryMatches = useMemo(() => {
    if (!normalizedQuery) return W3_GLOSSARY.slice(0, 4);
    return W3_GLOSSARY.filter(
      (item) =>
        item.syntax.toLowerCase().includes(normalizedQuery) ||
        item.purpose[lang].toLowerCase().includes(normalizedQuery) ||
        item.example.toLowerCase().includes(normalizedQuery) ||
        item.trackId.toLowerCase().includes(normalizedQuery)
    ).slice(0, 6);
  }, [normalizedQuery, lang]);

  const localLessonMatches = useMemo(() => {
    if (!normalizedQuery) return [];
    return LESSONS.filter(
      (lesson) =>
        lesson.title[lang].toLowerCase().includes(normalizedQuery) ||
        lesson.summary[lang].toLowerCase().includes(normalizedQuery) ||
        lesson.mentalModel[lang].toLowerCase().includes(normalizedQuery) ||
        lesson.productionCode.toLowerCase().includes(normalizedQuery)
    ).slice(0, 4);
  }, [normalizedQuery, lang]);

  const runAiSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? queryText).trim();
    if (!q) return;
    if (overrideQuery) {
      setQueryText(overrideQuery);
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, lang }),
      });
      const data = (await res.json()) as Partial<AiSearchResult> & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      if (!data.title || !data.summary) {
        throw new Error('Malformed AI response');
      }
      setAiResult({
        title: data.title,
        summary: data.summary,
        practicalPoints: Array.isArray(data.practicalPoints) ? data.practicalPoints : [],
        codeExample: typeof data.codeExample === 'string' ? data.codeExample : '',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section aria-labelledby="search-heading" className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h2
          id="search-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {t.sectionTitle}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.sectionDesc}
        </p>
      </div>

      {/* Search Bar & Quick Topic Suggestions */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAiSearch();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={t.placeholder}
              aria-label={t.sectionTitle}
              maxLength={300}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryText.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? t.askingBtn : t.askAiBtn}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            {t.suggestionsLabel}:
          </span>
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => void runAiSearch(topic)}
              className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/60 hover:text-sky-700 dark:hover:text-sky-300 font-mono transition-colors cursor-pointer"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <div>
            <span className="font-semibold">{t.errorPrefix}: </span>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Structured AI Response */}
      {aiResult && (
        <article className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900/70 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Sparkles className="w-4 h-4" />
            <span>{t.aiResultTitle}</span>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {aiResult.title}
            </h3>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {aiResult.summary}
            </p>
          </div>

          {aiResult.practicalPoints.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.takeawaysTitle}
              </h4>
              <ul className="space-y-2">
                {aiResult.practicalPoints.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 mt-0.5 tabular-nums">
                      {i + 1}.
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {aiResult.codeExample && (
            <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950 text-slate-100">
              <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs">
                <span className="font-medium text-slate-300">{t.codeExampleTitle}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(aiResult.codeExample, 'ai-code')}
                  className="inline-flex items-center gap-1 text-sky-400 hover:text-white cursor-pointer"
                >
                  {copiedKey === 'ai-code' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'ai-code' ? tc.copied : tc.copyCode}</span>
                </button>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">
                <code>{aiResult.codeExample}</code>
              </pre>
            </div>
          )}
        </article>
      )}

      {/* Local Curriculum & Glossary Matches */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
            <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-lg font-bold">{t.localMatchesTitle}</h3>
          </div>
          {onOpenCurriculum && (
            <button
              type="button"
              onClick={onOpenCurriculum}
              className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {UI_STRINGS[lang].nav.curriculum}
            </button>
          )}
        </div>

        {localGlossaryMatches.length === 0 && localLessonMatches.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            {t.noLocalMatches}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {localLessonMatches.map((lesson) => {
              const trackMeta = TRACKS.find((tr) => tr.id === lesson.trackId);
              return (
                <div
                  key={lesson.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {trackMeta?.focusArea[lang]} · {lesson.number} · {lesson.level[lang]}
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    {lesson.title[lang]}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lesson.summary[lang]}
                  </p>
                </div>
              );
            })}

            {localGlossaryMatches.map((item) => {
              const trackMeta = TRACKS.find((tr) => tr.id === item.trackId);
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{trackMeta?.focusArea[lang]}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.example, item.id)}
                      className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      {copiedKey === item.id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === item.id ? tc.copied : tc.copyCode}</span>
                    </button>
                  </div>
                  <h4 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-50">
                    {item.syntax}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.purpose[lang]}
                  </p>
                  <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                    <code>{item.example}</code>
                  </pre>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
