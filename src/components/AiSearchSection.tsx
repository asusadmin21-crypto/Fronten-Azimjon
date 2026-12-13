import { useEffect, useMemo, useState } from 'react';
import { Search, Sparkles, Copy, Check, AlertCircle, BookOpen, Send, MessageSquare } from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import { W3_GLOSSARY } from '../data/w3Glossary';
import { UI_STRINGS } from '../data/translations';
import { Language } from '../types/learning';

interface AiSearchSectionProps {
  lang: Language;
  onOpenCurriculum?: () => void;
  initialQuery?: string;
  initialContext?: string;
}

interface AiSearchResult {
  title: string;
  summary: string;
  practicalPoints: string[];
  codeExample: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const QUICK_TOPICS = [
  'HTML semantik teglar va forma',
  'Flexbox vs CSS Grid farqi',
  'JavaScript Event Loop va Promise',
  'React useState va useEffect',
  'Xatolikni topish va tuzatish',
  'RBAC, CORS va XSS himoyasi',
];

export function AiSearchSection({
  lang,
  onOpenCurriculum,
  initialQuery,
  initialContext,
}: AiSearchSectionProps) {
  const t = UI_STRINGS[lang].search;
  const tc = UI_STRINGS[lang].curriculum;

  const [queryText, setQueryText] = useState(initialQuery || '');
  const [activeContext, setActiveContext] = useState(initialContext || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiSearchResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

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

  const runAiSearch = async (overrideQuery?: string, overrideContext?: string) => {
    const q = (overrideQuery ?? queryText).trim();
    const ctx = overrideContext !== undefined ? overrideContext.trim() : activeContext.trim();
    if (!q) return;

    if (overrideQuery !== undefined) setQueryText(overrideQuery);
    if (overrideContext !== undefined) setActiveContext(overrideContext);

    setLoading(true);
    setErrorMsg(null);
    setChatHistory([]);

    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, context: ctx, lang }),
      });
      const data = (await res.json()) as Partial<AiSearchResult> & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      if (!data.title || !data.summary) {
        throw new Error('Malformed AI response');
      }
      const parsed: AiSearchResult = {
        title: data.title,
        summary: data.summary,
        practicalPoints: Array.isArray(data.practicalPoints) ? data.practicalPoints : [],
        codeExample: typeof data.codeExample === 'string' ? data.codeExample : '',
      };
      setAiResult(parsed);
      setChatHistory([
        { role: 'user', text: q },
        {
          role: 'assistant',
          text: `${parsed.title}\n\n${parsed.summary}${
            parsed.practicalPoints.length
              ? `\n\n• ${parsed.practicalPoints.join('\n• ')}`
              : ''
          }`,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'uz'
          ? "AI so'rovida xatolik yuz berdi."
          : 'AI request failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      void runAiSearch(initialQuery, initialContext ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, initialContext]);

  const handleSendFollowUp = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    const followUp = chatInput.trim();
    if (!followUp || chatLoading) return;

    const nextHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: followUp }];
    setChatHistory(nextHistory);
    setChatInput('');
    setChatLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: followUp,
          context: activeContext || queryText,
          history: nextHistory,
          lang,
        }),
      });
      const data = (await res.json()) as Partial<AiSearchResult> & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      const replyParts = [
        data.title ? `**${data.title}**` : '',
        data.summary || '',
        Array.isArray(data.practicalPoints) && data.practicalPoints.length > 0
          ? data.practicalPoints.map((pt) => `• ${pt}`).join('\n')
          : '',
        data.codeExample ? `\n\`\`\`\n${data.codeExample}\n\`\`\`` : '',
      ].filter(Boolean);

      setChatHistory([
        ...nextHistory,
        {
          role: 'assistant',
          text: replyParts.join('\n\n') || 'Javob olindi.',
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Suhbatda xatolik yuz berdi.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4" />
              <span>Ustoz AI • {t.badge}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
              {t.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.subtitle}</p>
          </div>
          {onOpenCurriculum && (
            <button
              type="button"
              onClick={onOpenCurriculum}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t.backToCurriculum}</span>
            </button>
          )}
        </div>

        {activeContext && (
          <div className="p-3 rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30 text-xs text-indigo-950 dark:text-indigo-200 flex items-start justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="font-bold">Biriktirilgan bo'lim / kod muammosi:</div>
              <pre className="whitespace-pre-wrap break-words font-mono text-[11px] opacity-90 max-h-28 overflow-y-auto">
                {activeContext}
              </pre>
            </div>
            <button
              type="button"
              onClick={() => setActiveContext('')}
              className="text-[11px] font-semibold underline shrink-0 cursor-pointer"
            >
              Tozalash
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAiSearch();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={t.placeholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryText.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white text-sm font-semibold shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? t.asking : t.askAi}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">{t.quickLabel}:</span>
          {QUICK_TOPICS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => void runAiSearch(item)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
            >
              {item}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {aiResult && (
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/25 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{aiResult.title}</h3>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    `${aiResult.title}\n\n${aiResult.summary}\n\n${aiResult.codeExample}`,
                    'ai-answer'
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {copiedKey === 'ai-answer' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedKey === 'ai-answer' ? tc.copied : tc.copyCode}</span>
              </button>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {aiResult.summary}
            </p>

            {aiResult.practicalPoints.length > 0 && (
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                {aiResult.practicalPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-indigo-500 font-bold">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}

            {aiResult.codeExample && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.codeExample}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy(aiResult.codeExample, 'ai-code')}
                    className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    {copiedKey === 'ai-code' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === 'ai-code' ? tc.copied : tc.copyCode}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  <code>{aiResult.codeExample}</code>
                </pre>
              </div>
            )}

            {/* Davomiy savol-javob chati */}
            <div className="pt-3 border-t border-indigo-200/80 dark:border-indigo-800/60 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-200">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Ustoz AI bilan davomiy savol-javob</span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {chatHistory.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-xl text-xs sm:text-sm whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white ml-6'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 mr-4'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => void handleSendFollowUp(e)} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Shu mavzu yoki muammo boyicha yana savol bering..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{chatLoading ? '...' : 'Yuborish'}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {localLessonMatches.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">{t.matchedLessons}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {localLessonMatches.map((lesson) => (
              <div
                key={lesson.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1"
              >
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {lesson.title[lang]}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{lesson.summary[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">{t.glossaryMatches}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {localGlossaryMatches.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {item.syntax}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{item.purpose[lang]}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}