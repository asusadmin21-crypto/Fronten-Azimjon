import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Sun,
  Moon,
  Clock,
  Smartphone,
  Tablet,
  Monitor,
  FolderDown,
  LogIn,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import { CurriculumSection } from './components/CurriculumSection';
import { SimulationsSection } from './components/SimulationsSection';
import { CodeLabSection, type DeviceMode } from './components/CodeLabSection';
import { MasteryTrainerSection } from './components/MasteryTrainerSection';
import { AiSearchSection } from './components/AiSearchSection';
import { AdminPanelSection } from './components/AdminPanelSection';
import { LESSONS } from './data/curriculum';
import { CODE_CHALLENGES, EXAM_QUESTIONS } from './data/challenges';
import { UI_STRINGS } from './data/translations';
import {
  auth,
  CurriculumUpdateDoc,
  ensureUserProfile,
  fetchCurriculumUpdates,
  isUserAdmin,
  loadUserTestAttempts,
  recordLockedTestAttempt,
  signInWithGmail,
  signOutAccount,
  syncUserProgress,
  UserProfileDoc,
} from './lib/firebase';
import { downloadFrontentSaytZip, formatSecondsHms } from './lib/exportBundle';
import { AppSection, Language } from './types/learning';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] p-6">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 rounded-xl p-6 space-y-4 text-slate-900 dark:text-slate-100">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold">
              <AlertTriangle className="w-5 h-5" />
              <span>Application Recovery</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function FrontendCoreApp() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('fc_lang');
    return saved === 'uz' || saved === 'ru' || saved === 'en' ? saved : 'uz';
  });

  const [dark, setDark] = useState<boolean>(() => {
    return localStorage.getItem('fc_theme') === 'dark';
  });

  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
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
  const [studySeconds, setStudySeconds] = useState<number>(() => {
    const raw = Number(localStorage.getItem('fc_study_seconds') || '0');
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  });

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [curriculumUpdates, setCurriculumUpdates] = useState<CurriculumUpdateDoc[]>([]);

  const isAdmin = isUserAdmin(user, profile);

  const studySecondsRef = useRef(studySeconds);
  studySecondsRef.current = studySeconds;
  const userRef = useRef<User | null>(user);
  userRef.current = user;

  const refreshUpdates = useCallback(async () => {
    try {
      const list = await fetchCurriculumUpdates();
      setCurriculumUpdates(list);
    } catch {
      // Public updates may fail silently if offline
    }
  }, []);

  useEffect(() => {
    void refreshUpdates();
  }, [refreshUpdates]);

  // Listen to Firebase Gmail auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        return;
      }

      try {
        const userProf = await ensureUserProfile(firebaseUser);
        setProfile(userProf);

        const attempts = await loadUserTestAttempts(firebaseUser.uid);
        const cloudAnswers: Record<string, number> = {};
        Object.values(attempts).forEach((att) => {
          cloudAnswers[att.questionId] = att.selectedIndex;
        });

        setExamAnswers((prevLocal) => {
          // Server attempts take precedence for locked integrity
          return { ...prevLocal, ...cloudAnswers };
        });

        setCompletedLessons((prevLocal) => {
          const merged = Array.from(new Set([...(userProf.completedLessons ?? []), ...prevLocal]));
          if (merged.length !== (userProf.completedLessons ?? []).length) {
            void syncUserProgress(firebaseUser.uid, { completedLessons: merged });
          }
          return merged;
        });

        setSolvedLabs((prevLocal) => {
          const merged = Array.from(new Set([...(userProf.solvedLabs ?? []), ...prevLocal]));
          if (merged.length !== (userProf.solvedLabs ?? []).length) {
            void syncUserProgress(firebaseUser.uid, { solvedLabs: merged });
          }
          return merged;
        });

        setStudySeconds((prevLocal) => Math.max(prevLocal, userProf.studySeconds ?? 0));
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Profile sync error');
      }
    });

    return () => unsub();
  }, []);

  // Active study timer: ticks while page is visible, syncs to Firestore periodically
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setStudySeconds((prev) => {
        const next = prev + 1;
        localStorage.setItem('fc_study_seconds', String(next));
        if (next % 30 === 0 && userRef.current) {
          void syncUserProgress(userRef.current.uid, { studySeconds: next }).catch(() => {});
        }
        return next;
      });
    }, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && userRef.current) {
        void syncUserProgress(userRef.current.uid, {
          studySeconds: studySecondsRef.current,
        }).catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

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

  // Redirect away from Admin tab if not Admin
  useEffect(() => {
    if (activeSection === 'admin' && !isAdmin) {
      setActiveSection('curriculum');
    }
  }, [activeSection, isAdmin]);

  const t = UI_STRINGS[lang];

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGmail();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      if (user) {
        await syncUserProgress(user.uid, { studySeconds: studySecondsRef.current }).catch(() => {});
      }
      await signOutAccount();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleToggleMastered = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      if (user) {
        void syncUserProgress(user.uid, { completedLessons: next }).catch(() => {});
      }
      return next;
    });
  };

  const handleSolveLab = useCallback(
    (labId: string) => {
      setSolvedLabs((prev) => {
        if (prev.includes(labId)) return prev;
        const next = [...prev, labId];
        if (userRef.current) {
          void syncUserProgress(userRef.current.uid, { solvedLabs: next }).catch(() => {});
        }
        return next;
      });
    },
    []
  );

  const handleSelectExamAnswer = (questionId: string, optionIdx: number) => {
    // Strict lock: once answered, never allow changing
    if (examAnswers[questionId] !== undefined) return;
    const question = EXAM_QUESTIONS.find((q) => q.id === questionId);
    if (!question) return;

    const nextAnswers = { ...examAnswers, [questionId]: optionIdx };
    setExamAnswers(nextAnswers);

    if (user) {
      const attemptedCount = Object.keys(nextAnswers).length;
      const correctCount = EXAM_QUESTIONS.reduce(
        (sum, q) => (nextAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
        0
      );
      void recordLockedTestAttempt(
        user.uid,
        {
          questionId,
          trackId: question.trackId,
          selectedIndex: optionIdx,
          isCorrect: optionIdx === question.correctIndex,
        },
        { attemptedCount, correctCount }
      ).catch((err) => {
        setAuthError(err instanceof Error ? err.message : 'Failed to lock answer');
      });
    }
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

  // Header nav strictly omits HTML/CSS/JS tab as requested
  const navItems: { id: AppSection; label: string }[] = [
    { id: 'curriculum', label: t.nav.curriculum },
    { id: 'simulations', label: t.nav.simulations },
    { id: 'codelab', label: t.nav.codelab },
    { id: 'trainer', label: t.nav.trainer },
    { id: 'search', label: t.nav.search },
    ...(isAdmin ? [{ id: 'admin' as const, label: t.nav.admin }] : []),
  ];

  const workspaceWidthClass =
    deviceMode === 'mobile'
      ? 'max-w-[430px]'
      : deviceMode === 'tablet'
      ? 'max-w-[820px]'
      : 'max-w-7xl';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar (Brand — Nav without HTML/CSS/JS — Auth/CTA) */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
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
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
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

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex items-center gap-2 text-xs">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-xs">
                      {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="leading-tight text-left">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 max-w-[120px] truncate">
                      {user.displayName || user.email}
                    </div>
                    <div className="text-[11px] text-sky-700 dark:text-sky-400">
                      {isAdmin ? t.auth.roleAdmin : t.auth.roleStudent}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.auth.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignIn()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{authBusy ? t.auth.signingIn : t.auth.signInGmail}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveSection('codelab')}
              className="hidden sm:inline-flex px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.primaryCta}
            </button>
          </div>
        </div>
      </header>

      <main
        id="top"
        className={`flex-1 ${workspaceWidthClass} w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 transition-all duration-200 ${
          deviceMode !== 'desktop'
            ? 'my-4 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-lg bg-[#F8FAFC] dark:bg-[#0B1120]'
            : ''
        }`}
      >
        {authError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-3"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="underline font-semibold shrink-0 cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Hero & Workspace Controls */}
        <section className="space-y-6">
          {/* Language, Active Timer, Device Mode, Theme, Desktop Zip Bundle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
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

              {/* Active Working Time Display */}
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                  {t.workspace.activeTimer}:
                </span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatSecondsHms(studySeconds)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Phone / Tablet / Desktop Viewport Mode */}
              <div
                role="group"
                aria-label={t.workspace.deviceLabel}
                className="inline-flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                {(
                  [
                    { id: 'mobile', label: t.workspace.mobile, Icon: Smartphone },
                    { id: 'tablet', label: t.workspace.tablet, Icon: Tablet },
                    { id: 'desktop', label: t.workspace.desktop, Icon: Monitor },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDeviceMode(id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      deviceMode === id
                        ? 'bg-slate-900 dark:bg-sky-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>

              {/* Download Desktop/Frontent SAYT.zip */}
              <button
                type="button"
                onClick={downloadFrontentSaytZip}
                title={t.workspace.sourceZipHint}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderDown className="w-3.5 h-3.5" />
                <span>{t.workspace.downloadSourceZip}</span>
              </button>

              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{dark ? t.theme.light : t.theme.dark}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12]">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.heroSubtitle}
            </p>
            {!user && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.auth.guestNote}
              </p>
            )}
          </div>

          {/* Mobile / Tablet Section Switcher */}
          <div className="flex lg:hidden flex-wrap gap-1.5">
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
              updates={curriculumUpdates}
            />
          )}
          {activeSection === 'simulations' && <SimulationsSection lang={lang} />}
          {activeSection === 'codelab' && (
            <CodeLabSection
              lang={lang}
              solvedLabs={solvedLabs}
              onSolveLab={handleSolveLab}
              deviceMode={deviceMode}
              onDeviceModeChange={setDeviceMode}
            />
          )}
          {activeSection === 'trainer' && (
            <MasteryTrainerSection
              lang={lang}
              examAnswers={examAnswers}
              onSelectAnswer={handleSelectExamAnswer}
              learnerName={user?.displayName || profile?.displayName || 'Guest Learner'}
              learnerEmail={user?.email || profile?.email || 'local-session'}
              isSignedIn={Boolean(user)}
              studySeconds={studySeconds}
              completedLessons={completedLessons}
              solvedLabs={solvedLabs}
            />
          )}
          {activeSection === 'search' && (
            <AiSearchSection
              lang={lang}
              onOpenCurriculum={() => setActiveSection('curriculum')}
            />
          )}
          {activeSection === 'admin' && (
            <AdminPanelSection
              lang={lang}
              user={user}
              isAdmin={isAdmin}
              updates={curriculumUpdates}
              onUpdatesChanged={() => void refreshUpdates()}
              onOwnExamReset={() => setExamAnswers({})}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>{t.footerNote}</span>
          <button
            type="button"
            onClick={downloadFrontentSaytZip}
            className="text-sky-700 dark:text-sky-400 hover:underline font-medium cursor-pointer"
          >
            {t.workspace.downloadSourceZip}
          </button>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <FrontendCoreApp />
    </AppErrorBoundary>
  );
}
