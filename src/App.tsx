import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { CurriculumSection } from './components/CurriculumSection';
import { SimulationsSection } from './components/SimulationsSection';
import { CodeLabSection } from './components/CodeLabSection';
import { MasteryTrainerSection } from './components/MasteryTrainerSection';
import { ExportSection } from './components/ExportSection';
import { LESSONS } from './data/curriculum';
import { CODE_CHALLENGES, EXAM_QUESTIONS } from './data/challenges';
import { UI_STRINGS } from './data/translations';
import { AppSection, Language } from './types/learning';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('fc_lang');
    return saved === 'uz' || saved === 'ru' || saved === 'en' ? saved : 'uz';
  });

  const [dark, setDark] = useState<boolean>(() => {
    return localStorage.getItem('fc_theme') === 'dark';
  });

  const [activeSection, setActiveSection] = useState<AppSection>('curriculum');

  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    readJson<string[]>('fc_completed_lessons', [])
  );
  const [solvedLabs, setSolvedLabs] = useState<string[]>(() =>
    readJson<string[]>('fc_solved_labs', [])
  );
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>(() =>
    readJson<Record<string, number>>('fc_exam_answers', {})
  );

  useEffect(() => {
    localStorage.setItem('fc_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('fc_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('fc_completed_lessons', JSON.stringify(completedLessons));
  }, [completedLessons]);

  useEffect(() => {
    localStorage.setItem('fc_solved_labs', JSON.stringify(solvedLabs));
  }, [solvedLabs]);

  useEffect(() => {
    localStorage.setItem('fc_exam_answers', JSON.stringify(examAnswers));
  }, [examAnswers]);

  const t = UI_STRINGS[lang];

  const handleToggleMastered = (lessonId: string) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const handleSolveLab = (labId: string) => {
    setSolvedLabs((prev) => (prev.includes(labId) ? prev : [...prev, labId]));
  };

  const handleSelectExamAnswer = (questionId: string, optionIdx: number) => {
    setExamAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const correctExamCount = EXAM_QUESTIONS.reduce(
    (sum, q) => (examAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const examAccuracy =
    Object.keys(examAnswers).length > 0
      ? Math.round((correctExamCount / EXAM_QUESTIONS.length) * 100)
      : 0;
  const engineerXp =
    completedLessons.length * 100 + solvedLabs.length * 150 + correctExamCount * 50;

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'curriculum', label: t.nav.curriculum },
    { id: 'simulations', label: t.nav.simulations },
    { id: 'codelab', label: t.nav.codelab },
    { id: 'trainer', label: t.nav.trainer },
    { id: 'export', label: t.nav.export },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('curriculum');
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activeSection === item.id
                    ? 'border-sky-600 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('codelab')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.primaryCta}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Hero & Workspace Controls */}
        <section className="space-y-6">
          {/* Language & Theme Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Language Selector"
              className="inline-flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
            >
              {(
                [
                  { code: 'uz', label: 'O‘zbekcha' },
                  { code: 'ru', label: 'Русский' },
                  { code: 'en', label: 'English' },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === item.code
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{dark ? t.theme.light : t.theme.dark}</span>
            </button>
          </div>

          <div className="space-y-3 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12]">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Mobile Section Switcher */}
          <div className="flex md:hidden flex-wrap gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSection === item.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* 4-Column Tabular Progress Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.lessonsLabel}
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                {completedLessons.length} / {LESSONS.length}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.challengesLabel}
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                {solvedLabs.length} / {CODE_CHALLENGES.length}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.examLabel}
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                {examAccuracy}%
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.xpLabel}
              </div>
              <div className="text-2xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1 tabular-nums">
                {engineerXp} XP
              </div>
            </div>
          </div>
        </section>

        {/* Active Workspace Section */}
        <div className="pt-2">
          {activeSection === 'curriculum' && (
            <CurriculumSection
              lang={lang}
              completedLessons={completedLessons}
              onToggleMastered={handleToggleMastered}
            />
          )}
          {activeSection === 'simulations' && <SimulationsSection lang={lang} />}
          {activeSection === 'codelab' && (
            <CodeLabSection
              lang={lang}
              solvedLabs={solvedLabs}
              onSolveLab={handleSolveLab}
            />
          )}
          {activeSection === 'trainer' && (
            <MasteryTrainerSection
              lang={lang}
              examAnswers={examAnswers}
              onSelectAnswer={handleSelectExamAnswer}
              onResetExam={() => setExamAnswers({})}
            />
          )}
          {activeSection === 'export' && <ExportSection lang={lang} />}
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>{t.footerNote}</span>
          <button
            type="button"
            onClick={() => setActiveSection('export')}
            className="text-sky-700 dark:text-sky-400 hover:underline font-medium cursor-pointer"
          >
            /standalone-html-css-js/
          </button>
        </div>
      </footer>
    </div>
  );
}
