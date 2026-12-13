import { useState } from 'react';
import { CheckCircle2, XCircle, Lock, Download } from 'lucide-react';
import { EXAM_QUESTIONS } from '../data/challenges';
import { TRACKS } from '../data/curriculum';
import { UI_STRINGS } from '../data/translations';
import { exportLearnerReport, ReportFormat } from '../lib/exportBundle';
import { Sparkles } from 'lucide-react';
import { Language, TrackId } from '../types/learning';

interface MasteryTrainerSectionProps {
  onAskAi?: (query: string, context: string) => void;
  lang: Language;
  examAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIdx: number) => void;
  learnerName: string;
  learnerEmail: string;
  isSignedIn: boolean;
  studySeconds: number;
  completedLessons: string[];
  solvedLabs: string[];
}

export function MasteryTrainerSection({
  onAskAi,
  lang,
  examAnswers,
  onSelectAnswer,
  learnerName,
  learnerEmail,
  isSignedIn,
  studySeconds,
  completedLessons,
  solvedLabs,
}: MasteryTrainerSectionProps) {
  const t = UI_STRINGS[lang].trainer;
  const [filterTrack, setFilterTrack] = useState<'all' | TrackId>('all');

  const filteredQuestions =
    filterTrack === 'all'
      ? EXAM_QUESTIONS
      : EXAM_QUESTIONS.filter((q) => q.trackId === filterTrack);

  const answeredCount = Object.keys(examAnswers).length;
  const correctCount = EXAM_QUESTIONS.reduce(
    (sum, q) => (examAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handleExport = (format: ReportFormat) => {
    exportLearnerReport(format, {
      lang,
      learnerName,
      learnerEmail,
      studySeconds,
      completedLessons,
      solvedLabs,
      examAnswers,
    });
  };

  return (
    <section aria-labelledby="trainer-heading" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <h2
            id="trainer-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
          >
            {t.sectionTitle}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.sectionDesc}
          </p>
        </div>

        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
          {t.scoreLabel}: {correctCount} / {EXAM_QUESTIONS.length} ({answeredCount}{' '}
          {t.questionCount.toLowerCase()})
        </div>
      </div>

      {/* Integrity Lock Notice */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <div className="flex items-center gap-2 font-medium">
          <Lock className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <span>{t.lockedNotice}</span>
        </div>
        {!isSignedIn && (
          <span className="text-xs opacity-90">{t.signInToSave}</span>
        )}
      </div>

      {/* Track Readiness Strip (30 Questions Per Track) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {t.readinessTitle}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {TRACKS.map((track) => {
            const qs = EXAM_QUESTIONS.filter((q) => q.trackId === track.id);
            const right = qs.filter((q) => examAnswers[q.id] === q.correctIndex).length;
            const pct = qs.length ? Math.round((right / qs.length) * 100) : 0;
            return (
              <div key={track.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                    {track.focusArea[lang]}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {right}/{qs.length}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Multi-Format Results Export Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
          <Download className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>{t.downloadsTitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { fmt: 'json', label: t.downloadJson },
              { fmt: 'csv', label: t.downloadCsv },
              { fmt: 'md', label: t.downloadMd },
              { fmt: 'txt', label: t.downloadTxt },
              { fmt: 'html', label: t.downloadHtml },
            ] as const
          ).map((item) => (
            <button
              key={item.fmt}
              type="button"
              onClick={() => handleExport(item.fmt)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/70">
        <button
          type="button"
          onClick={() => setFilterTrack('all')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filterTrack === 'all'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t.filterAll} ({EXAM_QUESTIONS.length})
        </button>
        {TRACKS.map((track) => {
          const count = EXAM_QUESTIONS.filter((q) => q.trackId === track.id).length;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setFilterTrack(track.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterTrack === track.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {track.focusArea[lang]} ({count})
            </button>
          );
        })}
      </div>

      {/* Question Cards (Wrong Answers Lock Permanently) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredQuestions.map((q, index) => {
          const picked = examAnswers[q.id];
          const hasAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;
          const track = TRACKS.find((tr) => tr.id === q.trackId);

          return (
            <div
              key={q.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                      Q{index + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{track?.focusArea[lang]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.difficulty[lang]}</span>
                  </div>
                  {hasAnswered && (
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                      <Lock className="w-3 h-3" />
                      <span>{t.lockedBadge}</span>
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                  {q.question[lang]}
                </h3>

                {q.codeSnippet && (
                  <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <div className="space-y-2 pt-1">
                  {q.options[lang].map((opt, optIdx) => {
                    const selected = picked === optIdx;
                    const rightOpt = optIdx === q.correctIndex;

                    let cls =
                      'border-slate-200 dark:border-slate-700 hover:border-sky-400 text-slate-800 dark:text-slate-200 cursor-pointer';
                    if (hasAnswered) {
                      if (rightOpt) {
                        cls =
                          'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 cursor-not-allowed';
                      } else if (selected) {
                        cls =
                          'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100 cursor-not-allowed';
                      } else {
                        cls = 'border-slate-200 dark:border-slate-800 opacity-55 cursor-not-allowed';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => {
                          if (!hasAnswered) {
                            onSelectAnswer(q.id, optIdx);
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-start gap-2.5 ${cls}`}
                      >
                        <span className="font-mono text-xs font-semibold opacity-70 mt-0.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasAnswered && (
                <div
                  className={`p-3.5 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
                    isCorrect
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                      : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  )}
                  <div className="space-y-1">
                    <div className="font-semibold">
                      {isCorrect ? t.correct : t.incorrect}
                    </div>
                    <p className="opacity-90 leading-relaxed">{q.explanation[lang]}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
            {onAskAi && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => onAskAi('Test savollaridagi qiyin joylarni tushuntirib bering', 'Imtihon va test savollari boyicha tushuntirish kerak')}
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
