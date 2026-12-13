import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  BookOpen,
  Clock,
  Sparkles,
  Award,
  Code2,
} from 'lucide-react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { LESSONS, QUIZ_QUESTIONS, TRACKS } from '../data/curriculum';
import { db } from '../services/firebase';
import type { CurriculumUpdate, TrackId } from '../types/app';
import { AiTutorPanel } from './AiTutorPanel';

export const CurriculumAcademy: React.FC = () => {
  const { lang, t, profile, firebaseUser, markLessonCompleted, recordQuizAttempt, setActiveSection } =
    useApp();

  const [selectedTrack, setSelectedTrack] = useState<TrackId>('html');
  const trackLessons = useMemo(
    () => LESSONS.filter((l) => l.trackId === selectedTrack).sort((a, b) => a.order - b.order),
    [selectedTrack]
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string>(LESSONS[0].id);
  const currentLesson = useMemo(
    () => trackLessons.find((l) => l.id === selectedLessonId) || trackLessons[0],
    [trackLessons, selectedLessonId]
  );

  const [sandboxCode, setSandboxCode] = useState<string>(currentLesson?.sandboxHtml || '');
  const [renderedSrc, setRenderedSrc] = useState<string>(currentLesson?.sandboxHtml || '');

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [updates, setUpdates] = useState<CurriculumUpdate[]>([]);

  useEffect(() => {
    if (trackLessons[0] && !trackLessons.some((l) => l.id === selectedLessonId)) {
      setSelectedLessonId(trackLessons[0].id);
    }
  }, [trackLessons, selectedLessonId]);

  useEffect(() => {
    const html = currentLesson?.sandboxHtml || currentLesson?.codeExample || '';
    setSandboxCode(html);
    setRenderedSrc(html);
    setSelectedOption(null);
    setQuizFeedback(null);
  }, [currentLesson?.id]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'curriculumUpdates'), orderBy('createdAt', 'desc'))
        );
        if (active) {
          setUpdates(snap.docs.map((d) => d.data() as CurriculumUpdate));
        }
      } catch {
        // Supplemental curriculum updates remain optional if offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const currentTrackMeta = TRACKS.find((tr) => tr.id === selectedTrack) || TRACKS[0];
  const currentQuiz = QUIZ_QUESTIONS.find((q) => q.trackId === selectedTrack);
  const trackUpdates = updates.filter((u) => u.trackId === selectedTrack);
  const isCompleted = Boolean(profile?.completedLessons.includes(currentLesson?.id || ''));

  const handleQuizCheck = async () => {
    if (!currentQuiz || selectedOption === null) return;
    const isCorrect = selectedOption === currentQuiz.correctIndex;
    setQuizFeedback({
      correct: isCorrect,
      message: `${isCorrect ? t.correctText : t.incorrectText} — ${currentQuiz.explanation[lang]}`,
    });
    if (firebaseUser) {
      await recordQuizAttempt(currentQuiz.id, currentQuiz.trackId, selectedOption, isCorrect);
    }
  };

  return (
    <div className="space-y-8">
      {/* 2-Column Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {t.heroEyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight text-balance">
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.heroSubtitle}
            </p>
          </div>

          <div className="pt-6 flex flex-wrap items-center gap-3">
            <a
              href="#curriculum-explorer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t.startLearning}</span>
            </a>
            <button
              type="button"
              onClick={() => setActiveSection('tutor')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{t.openAiTutor}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <img
            src="/src/assets/images/hero_academy_studio_1797177907239.jpg"
            alt="FrontendCore Mastery Studio"
            referrerPolicy="no-referrer"
            className="w-full h-56 lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Full-Width 4-Metric KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.metricTracks}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {TRACKS.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.lessonsTitle}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {profile?.completedLessons.length || 0}/{LESSONS.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.dailyRanking}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
            {profile?.dailyPoints || 0} {t.points}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.metricLanguages}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            UZ · RU · EN
          </div>
        </div>
      </section>

      {/* Curriculum Track Tabs */}
      <section id="curriculum-explorer" className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {TRACKS.map((track) => {
            const active = track.id === selectedTrack;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrack(track.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                }`}
              >
                <div
                  className={`text-xs font-mono font-semibold ${
                    active ? 'text-blue-300 dark:text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {track.code}
                </div>
                <div className="mt-1 text-sm font-semibold">{track.name[lang]}</div>
              </button>
            );
          })}
        </div>

        {/* Main Learning Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lesson Selector Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {currentTrackMeta.name[lang]}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {currentTrackMeta.subtitle[lang]}
                </p>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {trackLessons.map((lesson) => {
                  const done = profile?.completedLessons.includes(lesson.id);
                  const active = lesson.id === currentLesson?.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => setSelectedLessonId(lesson.id)}
                      className={`w-full py-3 px-3 text-left rounded-lg flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-medium">{lesson.title[lang]}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 font-mono tabular-nums">
                          <Clock className="w-3 h-3" />
                          <span>{lesson.durationMinutes} min</span>
                        </div>
                      </div>
                      {done && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>

              {trackUpdates.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    + {t.lessonsTitle}
                  </div>
                  {trackUpdates.map((upd) => (
                    <div
                      key={upd.id}
                      className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {upd.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{upd.summary}</p>
                      {upd.codeExample && (
                        <pre className="p-2 rounded bg-slate-950 text-slate-100 text-[11px] font-mono overflow-x-auto">
                          {upd.codeExample}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Topic Quiz Box */}
            {currentQuiz && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>{t.topicQuiz}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentQuiz.prompt[lang]}
                </p>
                <div className="space-y-2">
                  {currentQuiz.options[lang].map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedOption(idx);
                        setQuizFeedback(null);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                        selectedOption === idx
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-medium'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleQuizCheck}
                  disabled={selectedOption === null}
                  className="w-full py-2 px-4 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  {t.checkAnswer}
                </button>
                {quizFeedback && (
                  <div
                    className={`p-3 rounded-lg text-xs border ${
                      quizFeedback.correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {quizFeedback.message}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lesson Content & Live Sandbox */}
          <div className="lg:col-span-8 space-y-6">
            {currentLesson && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                      {currentTrackMeta.code} · {currentTrackMeta.name[lang]}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                      {currentLesson.title[lang]}
                    </h2>
                  </div>

                  {firebaseUser && (
                    <button
                      type="button"
                      onClick={() => markLessonCompleted(currentLesson.id)}
                      disabled={isCompleted}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isCompleted ? t.completedBadge : t.markCompleted}</span>
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {currentLesson.summary[lang]}
                </p>

                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {currentLesson.keyPoints[lang].map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>

                <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto">
                  <pre>{currentLesson.codeExample}</pre>
                </div>

                {/* Live Interactive Code Sandbox */}
                <div className="pt-2 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <Code2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>{t.liveSandbox}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRenderedSrc(sandboxCode)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{t.runCode}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const orig = currentLesson.sandboxHtml || currentLesson.codeExample;
                          setSandboxCode(orig);
                          setRenderedSrc(orig);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t.resetCode}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <textarea
                      value={sandboxCode}
                      onChange={(e) => setSandboxCode(e.target.value)}
                      spellCheck={false}
                      rows={8}
                      className="w-full p-3 font-mono text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <iframe
                      title="Live Code Output"
                      sandbox="allow-scripts"
                      srcDoc={`<!doctype html><html><body style="margin:12px;background:#ffffff;">${renderedSrc}</body></html>`}
                      className="w-full h-48 md:h-full min-h-[180px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Embedded Per-Topic AI Ustoz */}
            <AiTutorPanel
              topicId={selectedTrack}
              topicTitle={`${currentTrackMeta.name[lang]} — ${currentLesson?.title[lang] || ''}`}
              topicContext={currentLesson?.summary[lang] || ''}
              codeContext={sandboxCode}
              compact
            />
          </div>
        </div>
      </section>
    </div>
  );
};
