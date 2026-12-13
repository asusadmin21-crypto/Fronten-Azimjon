import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Sun,
  Moon,
  Clock,
  Smartphone,
  Tablet,
  Monitor,
  FolderDown,
  LogIn,
  LogOut,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Terminal,
  Cpu,
  BookOpen,
  PlayCircle,
  Code2,
  Trophy,
  Bot,
  ShieldCheck,  FolderCode } from 'lucide-react';
import { CurriculumSection } from './components/CurriculumSection';
import { SimulationsSection } from './components/SimulationsSection';
import { CodeLabSection, type DeviceMode } from './components/CodeLabSection';
import { MasteryTrainerSection } from './components/MasteryTrainerSection';
import { AiSearchSection } from './components/AiSearchSection';
import { AcademyHandbookSection } from './components/AcademyHandbookSection';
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
  completeRedirectSignIn,
  registerWithEmailPassword,
  signInWithEmailPassword,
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

const COSMIC_PIXELS = [
  { top: '6%', left: '5%', size: 8, color: 'bg-indigo-500/50', dur: '6.5s', delay: '0s' },
  { top: '13%', left: '21%', size: 6, color: 'bg-purple-500/45', dur: '8s', delay: '1s' },
  { top: '8%', left: '47%', size: 10, color: 'bg-sky-400/40', dur: '7.2s', delay: '0.4s' },
  { top: '17%', left: '79%', size: 8, color: 'bg-emerald-400/40', dur: '9s', delay: '1.5s' },
  { top: '10%', left: '92%', size: 7, color: 'bg-fuchsia-500/45', dur: '6.8s', delay: '0.8s' },
  { top: '27%', left: '11%', size: 10, color: 'bg-sky-500/40', dur: '8.5s', delay: '0.2s' },
  { top: '33%', left: '38%', size: 6, color: 'bg-indigo-400/45', dur: '7.4s', delay: '1.2s' },
  { top: '24%', left: '65%', size: 9, color: 'bg-purple-400/40', dur: '6.9s', delay: '2s' },
  { top: '38%', left: '87%', size: 8, color: 'bg-indigo-500/45', dur: '8.2s', delay: '0.5s' },
  { top: '47%', left: '4%', size: 7, color: 'bg-emerald-400/40', dur: '7.6s', delay: '1.7s' },
  { top: '53%', left: '28%', size: 9, color: 'bg-fuchsia-500/35', dur: '9.1s', delay: '0.3s' },
  { top: '50%', left: '74%', size: 7, color: 'bg-sky-400/45', dur: '6.7s', delay: '1.1s' },
  { top: '65%', left: '15%', size: 8, color: 'bg-purple-500/40', dur: '8.4s', delay: '0.9s' },
  { top: '70%', left: '54%', size: 6, color: 'bg-indigo-400/40', dur: '7.1s', delay: '1.4s' },
  { top: '63%', left: '94%', size: 9, color: 'bg-emerald-400/40', dur: '8.8s', delay: '0.6s' },
  { top: '81%', left: '8%', size: 8, color: 'bg-sky-500/40', dur: '7.8s', delay: '1.9s' },
  { top: '85%', left: '42%', size: 7, color: 'bg-purple-400/45', dur: '6.6s', delay: '0.7s' },
  { top: '78%', left: '82%', size: 10, color: 'bg-indigo-500/40', dur: '9.3s', delay: '1.3s' },
];

const HERO_EXTRA: Record<
  Language,
  {
    badge: string;
    aiCta: string;
    cardRole: string;
    cardStatus: string;
    cardTitle: string;
    cardSub: string;
    overallProgress: string;
  }
> = {
  uz: {
    badge: 'LOYIHALAR VA O‘RGANISH UCHUN TAYYOR',
    aiCta: 'AI Ustoz bilan o‘rganish',
    cardRole: 'FRONTEND MUHANDISLIK MUHITI',
    cardStatus: 'Jonli bulut sinxronizatsiyasi',
    cardTitle: 'Azimjon • Veb-muhandis',
    cardSub: 'HTML5 • CSS3 • JavaScript • React • TypeScript • AI',
    overallProgress: 'Umumiy o‘zlashtirish darajasi',
  },
  ru: {
    badge: 'ГОТОВО ДЛЯ ПРОЕКТОВ И ОБУЧЕНИЯ',
    aiCta: 'Изучать с AI-наставником',
    cardRole: 'СРЕДА FRONTEND-РАЗРАБОТКИ',
    cardStatus: 'Живая облачная синхронизация',
    cardTitle: 'Azimjon • Веб-инженер',
    cardSub: 'HTML5 • CSS3 • JavaScript • React • TypeScript • AI',
    overallProgress: 'Общий прогресс освоения',
  },
  en: {
    badge: 'AVAILABLE FOR PROJECTS & MASTERY',
    aiCta: 'Learn with AI Tutor',
    cardRole: 'FRONTEND ENGINEERING WORKSPACE',
    cardStatus: 'Live Cloud Sync',
    cardTitle: 'Azimjon • Web Engineer',
    cardSub: 'HTML5 • CSS3 • JavaScript • React • TypeScript • AI',
    overallProgress: 'Overall Engineering Mastery',
  },
};

function CosmicBackdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0 cosmic-grid-bg">
      {/* Deep cosmic nebula glows */}
      <div className="absolute -top-36 -left-28 w-[520px] h-[520px] rounded-full bg-indigo-600/15 dark:bg-indigo-600/20 blur-3xl animate-cosmic-glow" />
      <div className="absolute top-1/4 -right-28 w-[460px] h-[460px] rounded-full bg-purple-600/15 dark:bg-purple-600/20 blur-3xl animate-cosmic-glow" />
      <div className="absolute bottom-0 left-1/3 w-[420px] h-[420px] rounded-full bg-sky-500/10 dark:bg-sky-500/15 blur-3xl" />

      {/* Floating colored pixel squares */}
      {COSMIC_PIXELS.map((px, idx) => (
        <span
          key={idx}
          style={{
            top: px.top,
            left: px.left,
            width: `${px.size}px`,
            height: `${px.size}px`,
            animationDuration: px.dur,
            animationDelay: px.delay,
          }}
          className={`absolute rounded-[2px] ${px.color} animate-cosmic-float`}
        />
      ))}
    </div>
  );
}

function WireframeGlobeSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 320"
      className="pointer-events-none absolute -top-12 -left-12 w-72 h-72 sm:w-80 sm:h-80 text-indigo-500/25 dark:text-indigo-400/25 animate-cosmic-spin"
    >
      <circle cx="160" cy="160" r="130" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <ellipse cx="160" cy="160" rx="130" ry="52" fill="none" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="160" cy="160" rx="130" ry="92" fill="none" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="160" cy="160" rx="52" ry="130" fill="none" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="160" cy="160" rx="92" ry="130" fill="none" stroke="currentColor" strokeWidth="1" />
      <line x1="30" y1="160" x2="290" y2="160" stroke="currentColor" strokeWidth="1" />
      <line x1="160" y1="30" x2="160" y2="290" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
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
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#06070e] p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#0d1021] border border-rose-200 dark:border-rose-800 rounded-2xl p-6 space-y-4 text-slate-900 dark:text-slate-100">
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
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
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
    const saved = localStorage.getItem('fc_theme');
    return saved ? saved === 'dark' : true;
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
  const [aiLaunch, setAiLaunch] = useState<{ query: string; context: string } | null>(null);
  const [emailAuthOpen, setEmailAuthOpen] = useState(false);
  const [emailAuthMode, setEmailAuthMode] = useState<'login' | 'register'>('login');
  const [authFullName, setAuthFullName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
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

  useEffect(() => {
    void completeRedirectSignIn().catch((err) => setAuthError(err instanceof Error ? err.message : 'Redirect xatosi'));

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

        setExamAnswers((prevLocal) => ({ ...prevLocal, ...cloudAnswers }));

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

  useEffect(() => {
    if (activeSection === 'admin' && !isAdmin) {
      setActiveSection('curriculum');
    }
  }, [activeSection, isAdmin]);

  const t = UI_STRINGS[lang];
  const heroEx = HERO_EXTRA[lang];

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGmail();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Kirish bekor qilindi');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuthSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (emailAuthMode === 'register') {
        await registerWithEmailPassword(authFullName, authEmail, authPassword);
      } else {
        await signInWithEmailPassword(authEmail, authPassword);
      }
      setEmailAuthOpen(false);
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Kirishda xatolik yuz berdi');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOpenUstozAi = (query: string, context: string) => {
    setAiLaunch({ query, context });
    setActiveSection('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const handleSolveLab = useCallback((labId: string) => {
    setSolvedLabs((prev) => {
      if (prev.includes(labId)) return prev;
      const next = [...prev, labId];
      if (userRef.current) {
        void syncUserProgress(userRef.current.uid, { solvedLabs: next }).catch(() => {});
      }
      return next;
    });
  }, []);

  const handleSelectExamAnswer = (questionId: string, optionIdx: number) => {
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

  const totalUnits = LESSONS.length + CODE_CHALLENGES.length + EXAM_QUESTIONS.length;
  const completedUnits = completedLessons.length + solvedLabs.length + correctExamCount;
  const overallPercent = Math.min(100, Math.round((completedUnits / totalUnits) * 100));

  const navItems: { id: AppSection; label: string; Icon: typeof BookOpen }[] = [
    { id: 'curriculum', label: t.nav.curriculum, Icon: BookOpen },
    { id: 'simulations', label: t.nav.simulations, Icon: PlayCircle },
    { id: 'codelab', label: t.nav.codelab, Icon: Code2 },
    { id: 'trainer', label: t.nav.trainer, Icon: Trophy },
    { id: 'search', label: t.nav.search, Icon: Bot },
    { id: 'handbook', label: 'Amaliy Markaz', Icon: FolderCode },
    ...(isAdmin ? [{ id: 'admin' as const, label: t.nav.admin, Icon: ShieldCheck }] : []),
  ];

  const workspaceWidthClass =
    deviceMode === 'mobile'
      ? 'max-w-[430px]'
      : deviceMode === 'tablet'
      ? 'max-w-[820px]'
      : 'max-w-7xl';

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#06070e] text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
      <CosmicBackdrop />

      {/* Cosmic Floating Pill Top Bar */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-[#06070e]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('curriculum');
            }}
            className="inline-flex items-center gap-2 font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-400 to-sky-400 shadow-sm shadow-indigo-500" />
            <span>AZIMJON</span>
            <span className="text-indigo-500">.</span>
          </a>

          {/* Centered Glassmorphic Pill Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 backdrop-blur-md shadow-inner"
          >
            {navItems.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeSection === id
                    ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Right Controls: Language Pill, Theme Toggle, Gmail Auth */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language Selector"
              className="hidden sm:inline-flex items-center gap-0.5 p-1 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10"
            >
              {(
                [
                  { code: 'uz', label: 'UZ' },
                  { code: 'ru', label: 'RU' },
                  { code: 'en', label: 'EN' },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-2 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
                    lang === item.code
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              title={dark ? t.theme.light : t.theme.dark}
              className="p-2 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-amber-300 hover:border-indigo-400 transition-colors cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 text-xs pl-1.5 pr-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover ring-1 ring-indigo-400/50"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px]">
                      {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="leading-tight text-left">
                    <div className="font-semibold text-slate-900 dark:text-white max-w-[110px] truncate">
                      {user.displayName || user.email}
                    </div>
                    <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                      {isAdmin ? t.auth.roleAdmin : t.auth.roleStudent}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.05] text-slate-700 dark:text-slate-200 hover:border-rose-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.auth.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignIn()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/25 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{authBusy ? t.auth.signingIn : t.auth.signInGmail}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main
        id="top"
        className={`relative z-10 flex-1 ${workspaceWidthClass} w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 transition-all duration-200 ${
          deviceMode !== 'desktop'
            ? 'my-4 rounded-3xl border border-slate-300 dark:border-indigo-500/30 shadow-2xl bg-[#F8FAFC] dark:bg-[#06070e]'
            : ''
        }`}
      >
        {authError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-3"
          >
            <span className="break-all">{authError}</span>
            <div className="flex items-center gap-2 shrink-0">
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setEmailAuthOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold text-xs cursor-pointer"
                >
                  Email / Parol
                </button>
              )}
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="underline font-semibold cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        )}

        {/* Cosmic 2-Column Hero & Workspace Controls */}
        <section className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Wireframe Globe + Cosmic Headline + Gradient Buttons */}
            <div className="lg:col-span-7 relative space-y-5">
              <WireframeGlobeSvg />

              <div className="relative inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-[11px] font-bold tracking-wider uppercase text-indigo-600 dark:text-indigo-300 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{heroEx.badge}</span>
              </div>

              <h1 className="relative text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                {t.heroTitle}
              </h1>

              <p className="relative text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t.heroSubtitle}
              </p>

              {/* Cosmic Gradient Action Pills */}
              <div className="relative flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveSection('codelab')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  <span>{t.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('handbook')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:border-indigo-400 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>{heroEx.aiCta}</span>
                </button>
              </div>

              {/* Compact Workspace Utility Strip */}
              <div className="relative flex flex-wrap items-center gap-2 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs">
                  <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatSecondsHms(studySeconds)}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label={t.workspace.deviceLabel}
                  className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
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
                      title={label}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                        deviceMode === id
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={downloadFrontentSaytZip}
                  title={t.workspace.sourceZipHint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:border-indigo-400 transition-colors cursor-pointer"
                >
                  <FolderDown className="w-3.5 h-3.5" />
                  <span>{t.workspace.downloadSourceZip}</span>
                </button>
              </div>

              {!user && (
                <p className="relative text-xs text-slate-500 dark:text-slate-400">
                  {t.auth.guestNote}
                </p>
              )}
            </div>

            {/* Right Column: Tech-Cornered Glassmorphic Developer Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-white/90 dark:bg-[#0d1021]/90 backdrop-blur-xl border border-slate-200 dark:border-indigo-500/30 p-5 sm:p-6 shadow-2xl shadow-indigo-950/40">
                {/* Tech corner brackets */}
                <span aria-hidden="true" className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-indigo-400 rounded-tl-md" />
                <span aria-hidden="true" className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-purple-400 rounded-tr-md" />
                <span aria-hidden="true" className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-sky-400 rounded-bl-md" />
                <span aria-hidden="true" className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-indigo-400 rounded-br-md" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-indigo-600 dark:text-indigo-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>{heroEx.cardRole}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>{heroEx.cardStatus}</span>
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 dark:bg-[#05060c] border border-white/10 font-mono text-xs text-slate-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 pb-1.5 border-b border-white/10">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                      <span className="ml-2 text-[11px] text-slate-400">engineer.config.ts</span>
                    </div>
                    <div className="text-indigo-300">
                      const <span className="text-sky-300">developer</span> = {'{'}
                    </div>
                    <div className="pl-4 text-slate-300">
                      name: <span className="text-emerald-300">"{heroEx.cardTitle}"</span>,
                    </div>
                    <div className="pl-4 text-slate-300">
                      stack: <span className="text-purple-300">"{heroEx.cardSub}"</span>,
                    </div>
                    <div className="pl-4 text-slate-300">
                      xp: <span className="text-amber-300">{engineerXp}</span>,
                    </div>
                    <div className="text-indigo-300">{'}'};</div>
                  </div>

                  {/* Overall Mastery Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-slate-600 dark:text-slate-300">
                        {heroEx.overallProgress}
                      </span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-300">
                        {overallPercent}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        style={{ width: `${overallPercent}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-400 transition-all duration-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <Cpu className="w-4 h-4 text-purple-400" />
                      <span>React 19 + Vite + Gemini AI</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(['HTML', 'CSS', 'JS', 'TS'] as const).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/25 text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile / Tablet Section Switcher */}
          <div className="flex lg:hidden flex-wrap gap-1.5">
            {navItems.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSection === id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-transparent'
                    : 'bg-white dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* 4-Column Cosmic Glass Progress Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActiveSection('curriculum')}
              className="text-left bg-white/90 dark:bg-[#0d1021]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 hover:border-indigo-500/50 rounded-2xl p-4 transition-all cursor-pointer"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.lessonsLabel}
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                {completedLessons.length} / {LESSONS.length}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('codelab')}
              className="text-left bg-white/90 dark:bg-[#0d1021]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 hover:border-purple-500/50 rounded-2xl p-4 transition-all cursor-pointer"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.challengesLabel}
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                {solvedLabs.length} / {CODE_CHALLENGES.length}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('trainer')}
              className="text-left bg-white/90 dark:bg-[#0d1021]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 hover:border-sky-500/50 rounded-2xl p-4 transition-all cursor-pointer"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.examLabel}
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                {examAccuracy}%
              </div>
            </button>

            <div className="bg-white/90 dark:bg-[#0d1021]/85 backdrop-blur-md border border-slate-200 dark:border-indigo-500/30 rounded-2xl p-4 transition-colors">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.stats.xpLabel}
              </div>
              <div className="text-2xl font-bold font-mono bg-gradient-to-r from-indigo-400 via-purple-400 to-sky-400 bg-clip-text text-transparent mt-1 tabular-nums">
                {engineerXp} XP
              </div>
            </div>
          </div>
        </section>

        {/* Active Workspace Section */}
        <div className="pt-2">
          {activeSection === 'curriculum' && (
            <CurriculumSection
              onAskAi={handleOpenUstozAi}
              lang={lang}
              completedLessons={completedLessons}
              onToggleMastered={handleToggleMastered}
              updates={curriculumUpdates}
            />
          )}
          {activeSection === 'simulations' && <SimulationsSection lang={lang} onAskAi={handleOpenUstozAi} />}
          {activeSection === 'codelab' && (
            <CodeLabSection
              onAskAi={handleOpenUstozAi}
              lang={lang}
              solvedLabs={solvedLabs}
              onSolveLab={handleSolveLab}
              deviceMode={deviceMode}
              onDeviceModeChange={setDeviceMode}
            />
          )}
          {activeSection === 'trainer' && (
            <MasteryTrainerSection
              onAskAi={handleOpenUstozAi}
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
          {activeSection === 'handbook' && (
            <AcademyHandbookSection lang={lang} onAskAi={handleOpenUstozAi} />
          )}

          {activeSection === 'search' && (
            <AiSearchSection
              lang={lang}
              onOpenCurriculum={() => setActiveSection('curriculum')}
              initialQuery={aiLaunch?.query}
              initialContext={aiLaunch?.context}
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
        {emailAuthOpen && !user && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0d1628] border border-slate-200 dark:border-indigo-500/30 p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {emailAuthMode === 'login' ? 'Email va parol bilan kirish' : "Ro'yxatdan o'tish"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEmailAuthOpen(false)}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Yopish
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setEmailAuthMode('login')}
                  className={`py-1.5 rounded-lg cursor-pointer ${
                    emailAuthMode === 'login'
                      ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Kirish
                </button>
                <button
                  type="button"
                  onClick={() => setEmailAuthMode('register')}
                  className={`py-1.5 rounded-lg cursor-pointer ${
                    emailAuthMode === 'register'
                      ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Ro'yxatdan o'tish
                </button>
              </div>

              <form onSubmit={(e) => void handleEmailAuthSubmit(e)} className="space-y-3">
                {emailAuthMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ism va familiya
                    </label>
                    <input
                      type="text"
                      required
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      placeholder="Masalan: Azimjon Usmonov"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email manzil
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Parol (kamida 6 ta belgi)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {authBusy
                    ? 'Kutilmoqda...'
                    : emailAuthMode === 'login'
                      ? 'Tizimga kirish'
                      : "Ro'yxatdan o'tish va kirish"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {activeSection !== 'search' && (
        <button
          type="button"
          onClick={() =>
            handleOpenUstozAi(
              'Menga bu bolimda yordam bering',
              'Bolim: ' + activeSection
            )
          }
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs sm:text-sm font-bold shadow-xl cursor-pointer"
        >
          <span>Ustoz AI</span>
        </button>
      )}

      <footer className="relative z-10 border-t border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#06070e]/90 backdrop-blur-md py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>{t.footerNote}</span>
          <button
            type="button"
            onClick={downloadFrontentSaytZip}
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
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