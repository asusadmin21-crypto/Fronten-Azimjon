import { useState } from 'react';
import { Check, Copy, ArrowRight, CheckCircle2, AlertTriangle, BookOpen, Sparkles } from 'lucide-react';
import { LESSONS, TRACKS } from '../data/curriculum';
import { W3_GLOSSARY } from '../data/w3Glossary';
import { UI_STRINGS } from '../data/translations';
import { CurriculumUpdateDoc } from '../lib/firebase';
import { Language, TrackId } from '../types/learning';

interface CurriculumSectionProps {
  onAskAi?: (query: string, context: string) => void;
  lang: Language;
  completedLessons: string[];
  onToggleMastered: (lessonId: string) => void;
  updates?: CurriculumUpdateDoc[];
}

export function CurriculumSection({
  onAskAi,
  lang,
  completedLessons,
  onToggleMastered,
  updates = [],
}: CurriculumSectionProps) {
  const t = UI_STRINGS[lang].curriculum;
  const [selectedTrack, setSelectedTrack] = useState<'all' | TrackId>('all');
  const [activeLessonId, setActiveLessonId] = useState<string>(LESSONS[0].id);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkSubmitted, setCheckSubmitted] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [glossaryStageFilter, setGlossaryStageFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  const filteredLessons =
    selectedTrack === 'all'
      ? LESSONS
      : LESSONS.filter((lesson) => lesson.trackId === selectedTrack);

  const filteredGlossary = W3_GLOSSARY.filter((item) => {
    const trackMatch = selectedTrack === 'all' || item.trackId === selectedTrack;
    const stageMatch = glossaryStageFilter === 'all' || item.stage === glossaryStageFilter;
    return trackMatch && stageMatch;
  });

  const filteredUpdates =
    selectedTrack === 'all'
      ? updates
      : updates.filter((u) => u.trackId === selectedTrack);

  const activeLesson =
    filteredLessons.find((l) => l.id === activeLessonId) ?? filteredLessons[0];

  const activeTrack = TRACKS.find((tr) => tr.id === activeLesson.trackId);
  const isMastered = completedLessons.includes(activeLesson.id);

  const handleSelectLesson = (id: string) => {
    setActiveLessonId(id);
    setSelectedOption(null);
    setCheckSubmitted(false);
    setCopiedId(null);
  };

  const handleSelectTrack = (track: 'all' | TrackId) => {
    setSelectedTrack(track);
    const nextList = track === 'all' ? LESSONS : LESSONS.filter((l) => l.trackId === track);
    if (nextList.length > 0 && !nextList.some((l) => l.id === activeLessonId)) {
      handleSelectLesson(nextList[0].id);
    }
  };

  const handleVerifyCheck = () => {
    if (selectedOption === null) return;
    setCheckSubmitted(true);
    if (selectedOption === activeLesson.check.correctIndex && !isMastered) {
      onToggleMastered(activeLesson.id);
    }
  };

  const handleCopy = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const currentIdx = filteredLessons.findIndex((l) => l.id === activeLesson.id);
  const nextLesson =
    currentIdx >= 0 && currentIdx < filteredLessons.length - 1
      ? filteredLessons[currentIdx + 1]
      : null;

  return (
    <section aria-labelledby="curriculum-heading" className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h2
          id="curriculum-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {t.sectionTitle}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.sectionDesc}
        </p>
      </div>

      {/* Track Filter Buttons */}
      <div
        role="tablist"
        aria-label={t.allTracks}
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/70"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedTrack === 'all'}
          onClick={() => handleSelectTrack('all')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedTrack === 'all'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t.allTracks} ({LESSONS.length})
        </button>
        {TRACKS.map((track) => {
          const count = LESSONS.filter((l) => l.trackId === track.id).length;
          return (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={selectedTrack === track.id}
              onClick={() => handleSelectTrack(track.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTrack === track.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {track.order}. {track.focusArea[lang]} ({count})
            </button>
          );
        })}
      </div>

      {/* Master-Detail Curriculum Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Lesson List */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[680px] overflow-y-auto">
            {filteredLessons.map((lesson) => {
              const active = lesson.id === activeLesson.id;
              const done = completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    active
                      ? 'bg-sky-50/80 dark:bg-sky-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono font-medium text-sky-700 dark:text-sky-400">
                        {lesson.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.level[lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.durationMinutes} min</span>
                    </div>
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        active
                          ? 'text-sky-900 dark:text-sky-100'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {lesson.title[lang]}
                    </p>
                  </div>
                  {done && (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1"
                      aria-label={t.completedTag}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Lesson Reader */}
        <article className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-8">
          {/* Header Metadata (Unboxed inline text) */}
          <div className="space-y-3 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                <span>{activeTrack?.title[lang]}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{activeLesson.number}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLesson.level[lang]}</span>
                {isMastered && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      {t.completedTag}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => onToggleMastered(activeLesson.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isMastered
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-900 dark:bg-sky-600 border-transparent text-white hover:bg-slate-800 dark:hover:bg-sky-500'
                }`}
              >
                {isMastered ? t.masteredBtn : t.markMastered}
              </button>
            </div>

            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
              {activeLesson.title[lang]}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
              {activeLesson.summary[lang]}
            </p>
          </div>

          {/* Core Mental Model */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-sky-700 dark:text-sky-400">
              {t.mentalModelTitle}
            </h4>
            <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/60">
              {activeLesson.mentalModel[lang]}
            </p>
          </div>

          {/* Three Engineering Rules */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.rulesTitle}
            </h4>
            <ol className="space-y-3">
              {activeLesson.rules[lang].map((rule, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/80 rounded-md w-6 h-6 flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Trap vs Production Comparison */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.comparisonTitle}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Trap */}
              <div className="border border-rose-200 dark:border-rose-900/60 rounded-lg overflow-hidden bg-slate-950 text-slate-100">
                <div className="flex items-center justify-between px-3.5 py-2 bg-rose-950/70 border-b border-rose-900/60 text-xs">
                  <span className="font-medium text-rose-200 truncate">
                    {t.trapTitle}: {activeLesson.antiPatternLabel[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeLesson.antiPatternCode, 'trap')}
                    className="text-rose-200 hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedId === 'trap' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'trap' ? t.copied : t.copyCode}</span>
                  </button>
                </div>
                <pre className="p-3.5 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">
                  <code>{activeLesson.antiPatternCode}</code>
                </pre>
              </div>

              {/* Production */}
              <div className="border border-emerald-200 dark:border-emerald-900/60 rounded-lg overflow-hidden bg-slate-950 text-slate-100">
                <div className="flex items-center justify-between px-3.5 py-2 bg-emerald-950/70 border-b border-emerald-900/60 text-xs">
                  <span className="font-medium text-emerald-200 truncate">
                    {t.prodTitle}: {activeLesson.productionLabel[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeLesson.productionCode, 'prod')}
                    className="text-emerald-200 hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedId === 'prod' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'prod' ? t.copied : t.copyCode}</span>
                  </button>
                </div>
                <pre className="p-3.5 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">
                  <code>{activeLesson.productionCode}</code>
                </pre>
              </div>
            </div>
          </div>

          {/* Instant Concept Check */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.checkTitle}
            </h4>
            <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200">
              {activeLesson.check.question[lang]}
            </p>
            <div className="space-y-2">
              {activeLesson.check.options[lang].map((opt, idx) => {
                const chosen = selectedOption === idx;
                const isCorrect = idx === activeLesson.check.correctIndex;
                let borderStyle =
                  'border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-500';
                if (checkSubmitted) {
                  if (isCorrect) {
                    borderStyle =
                      'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                  } else if (chosen && !isCorrect) {
                    borderStyle =
                      'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                  }
                } else if (chosen) {
                  borderStyle = 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      setCheckSubmitted(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer flex items-center gap-3 ${borderStyle}`}
                  >
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={handleVerifyCheck}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.verifyAnswer}
              </button>

              {nextLesson && (
                <button
                  type="button"
                  onClick={() => handleSelectLesson(nextLesson.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {t.nextLesson}: {nextLesson.number}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {checkSubmitted && (
              <div
                className={`p-3.5 rounded-lg border text-sm flex items-start gap-2.5 ${
                  selectedOption === activeLesson.check.correctIndex
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                }`}
              >
                {selectedOption === activeLesson.check.correctIndex ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                )}
                <div className="space-y-1">
                  <p className="font-semibold">
                    {selectedOption === activeLesson.check.correctIndex
                      ? t.correctMsg
                      : t.wrongMsg}
                  </p>
                  <p className="opacity-90">{activeLesson.check.explanation[lang]}</p>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>

      {/* Admin Published Updates (shown when Admin has added topics) */}
      {filteredUpdates.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {t.updatesTitle}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUpdates.map((upd) => {
              const trackMeta = TRACKS.find((tr) => tr.id === upd.trackId);
              return (
                <div
                  key={upd.id}
                  className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900/70 rounded-xl p-5 space-y-3"
                >
                  <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                    {trackMeta?.focusArea[lang] ?? upd.trackId}
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    {upd.title}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {upd.summary}
                  </p>
                  {upd.codeExample && (
                    <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                      <code>{upd.codeExample}</code>
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sequential W3Schools-Style Tag & API Glossary */}
      <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
              <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-xl font-bold">{t.glossaryTitle}</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.glossaryDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700/70">
            {(
              [
                { id: 'all', label: t.allTracks },
                { id: 'beginner', label: t.stageBeginner },
                { id: 'intermediate', label: t.stageIntermediate },
                { id: 'advanced', label: t.stageAdvanced },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setGlossaryStageFilter(st.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  glossaryStageFilter === st.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGlossary.map((item) => {
            const trackMeta = TRACKS.find((tr) => tr.id === item.trackId);
            const stageLabel =
              item.stage === 'beginner'
                ? t.stageBeginner
                : item.stage === 'intermediate'
                ? t.stageIntermediate
                : t.stageAdvanced;
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {trackMeta?.focusArea[lang]} · {stageLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.example, item.id)}
                      className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline cursor-pointer shrink-0"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === item.id ? t.copied : t.copyCode}</span>
                    </button>
                  </div>
                  <h4 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-50">
                    {item.syntax}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.purpose[lang]}
                  </p>
                </div>

                <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  <code>{item.example}</code>
                </pre>
              </div>
            );
          })}
        </div>
      </div>
            {onAskAi && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => onAskAi('Shu dars mavzusini sodda tushuntirib bering', 'Dars mavzusi va kodi boyicha yordam kerak')}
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
