import { useMemo, useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  FolderCode,
  Bug,
  GraduationCap,
  Search,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  ERROR_FIXES,
  INTERVIEW_QAS,
  MINI_PROJECTS,
} from '../data/academyHandbook';
import { Language } from '../types/learning';

interface AcademyHandbookSectionProps {
  lang: Language;
  onAskAi?: (query: string, context: string) => void;
}

type SubTab = 'projects' | 'errors' | 'interview';

export function AcademyHandbookSection({ lang, onAskAi }: AcademyHandbookSectionProps) {
  const [subTab, setSubTab] = useState<SubTab>('projects');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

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
              Amaliy Mini-Loyihalar, Xatolar Lug'ati va Intervyu
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              HTML, CSS va JavaScript bo'yicha tayyor amaliy loyihalar, xatolarni tuzatish yo'llari va suhbat savollari.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubTab('projects')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                subTab === 'projects'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <FolderCode className="w-4 h-4" />
              <span>Mini-Loyihalar ({MINI_PROJECTS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('errors')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                subTab === 'errors'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Bug className="w-4 h-4" />
              <span>Xatolar Lug'ati ({ERROR_FIXES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('interview')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                subTab === 'interview'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Intervyu ({INTERVIEW_QAS.length})</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Mavzu, xato nomi (masalan: JSON.parse, flex, ===, fetch) yoki savol bo'yicha qidiring..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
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

              {onAskAi && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `"${proj.title}" loyihasini qadam-baqadam tushuntirib bering`,
                        `${proj.title}\nMaqsad: ${proj.goal}\n\n${proj.code}`
                      )
                    }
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

              {onAskAi && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `"${errItem.codeName}" xatosini batafsil tushuntirib bering`,
                        `Holat: ${errItem.symptom}\nSabab: ${errItem.cause}\n\n${errItem.fixCode}`
                      )
                    }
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
                    {onAskAi && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskAi(
                            `Suhbat savoliga chuqurroq javob bering: ${item.question}`,
                            `${item.question}\n\n${item.keyPoints.join('\n')}`
                          )
                        }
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
    </section>
  );
}