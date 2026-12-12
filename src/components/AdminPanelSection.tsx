import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ShieldAlert,
  RefreshCw,
  Download,
  RotateCcw,
  PlusCircle,
  Trash2,
  Users,
  Search,
  ShieldCheck,
  UserCheck,
  Eye,
  Edit3,
  X,
  Clock,
  Award,
  Code2,
  Eraser,
} from 'lucide-react';
import { TRACKS, LESSONS } from '../data/curriculum';
import { EXAM_QUESTIONS, CODE_CHALLENGES } from '../data/challenges';
import { UI_STRINGS } from '../data/translations';
import {
  ADMIN_EMAIL,
  adminDeleteCurriculumUpdate,
  adminEditCurriculumUpdate,
  adminPublishCurriculumUpdate,
  adminResetFullStudentProgress,
  adminResetStudentAttempts,
  adminUpdateUserRole,
  CurriculumUpdateDoc,
  fetchAllLearnersForAdmin,
  loadUserTestAttempts,
  TestAttemptDoc,
  UserProfileDoc,
} from '../lib/firebase';
import { Language, TrackId } from '../types/learning';

interface AdminPanelSectionProps {
  lang: Language;
  user: User | null;
  isAdmin: boolean;
  updates: CurriculumUpdateDoc[];
  onUpdatesChanged: () => void;
  onOwnExamReset?: () => void;
}

const EXTRA_LABELS: Record<
  Language,
  {
    kpiUsers: string;
    kpiTime: string;
    kpiLabs: string;
    kpiAccuracy: string;
    searchPlaceholder: string;
    filterAll: string;
    filterAdmins: string;
    filterStudents: string;
    filterTested: string;
    makeAdmin: string;
    makeStudent: string;
    detailsBtn: string;
    fullResetBtn: string;
    confirmFullReset: string;
    editBtn: string;
    saveEditBtn: string;
    cancelEditBtn: string;
    editingBanner: string;
    detailTitle: string;
    detailLessons: string;
    detailLabs: string;
    detailTests: string;
    noTestsYet: string;
  }
> = {
  uz: {
    kpiUsers: 'Jami foydalanuvchilar',
    kpiTime: 'Umumiy o‘qish vaqti',
    kpiLabs: 'Yechilgan Kod Lablar',
    kpiAccuracy: 'O‘rtacha test natijasi',
    searchPlaceholder: 'Ism yoki Gmail bo‘yicha qidirish...',
    filterAll: 'Barchasi',
    filterAdmins: 'Adminlar',
    filterStudents: 'O‘quvchilar',
    filterTested: 'Test topshirganlar',
    makeAdmin: 'Admin qilish',
    makeStudent: 'O‘quvchi qilish',
    detailsBtn: 'Batafsil',
    fullResetBtn: 'To‘liq nolga tushirish',
    confirmFullReset: 'Haqiqatan ham ushbu foydalanuvchining barcha dars, lab va test natijalarini nolga tushirasizmi?',
    editBtn: 'Tahrirlash',
    saveEditBtn: 'O‘zgarishni saqlash',
    cancelEditBtn: 'Bekor qilish',
    editingBanner: 'Yangilanish tahrirlanmoqda',
    detailTitle: 'Batafsil o‘zlashtirish ko‘rsatkichi',
    detailLessons: 'O‘zlashtirilgan darslar',
    detailLabs: 'Yechilgan Kod Lab vazifalari',
    detailTests: 'Topshirilgan test savollari',
    noTestsYet: 'Hali test savollariga javob berilmagan.',
  },
  ru: {
    kpiUsers: 'Всего пользователей',
    kpiTime: 'Общее время обучения',
    kpiLabs: 'Решённые Kod Lab',
    kpiAccuracy: 'Средний балл тестов',
    searchPlaceholder: 'Поиск по имени или Gmail...',
    filterAll: 'Все',
    filterAdmins: 'Админы',
    filterStudents: 'Ученики',
    filterTested: 'Сдавали тесты',
    makeAdmin: 'Сделать админом',
    makeStudent: 'Сделать учеником',
    detailsBtn: 'Подробнее',
    fullResetBtn: 'Полный сброс',
    confirmFullReset: 'Вы уверены, что хотите полностью обнулить весь прогресс этого пользователя?',
    editBtn: 'Изменить',
    saveEditBtn: 'Сохранить изменения',
    cancelEditBtn: 'Отмена',
    editingBanner: 'Редактирование обновления',
    detailTitle: 'Подробная статистика обучения',
    detailLessons: 'Изученные уроки',
    detailLabs: 'Решённые задачи Kod Lab',
    detailTests: 'Ответы на тесты',
    noTestsYet: 'Пользователь ещё не отвечал на тесты.',
  },
  en: {
    kpiUsers: 'Total Learners',
    kpiTime: 'Total Study Time',
    kpiLabs: 'Solved Code Labs',
    kpiAccuracy: 'Avg Exam Accuracy',
    searchPlaceholder: 'Search by name or Gmail...',
    filterAll: 'All',
    filterAdmins: 'Admins',
    filterStudents: 'Students',
    filterTested: 'Tested',
    makeAdmin: 'Make Admin',
    makeStudent: 'Make Student',
    detailsBtn: 'Details',
    fullResetBtn: 'Full Reset',
    confirmFullReset: 'Reset all lessons, labs, study time, and test attempts for this user?',
    editBtn: 'Edit',
    saveEditBtn: 'Save Changes',
    cancelEditBtn: 'Cancel',
    editingBanner: 'Editing Update',
    detailTitle: 'Detailed Learner Breakdown',
    detailLessons: 'Completed Lessons',
    detailLabs: 'Solved Code Labs',
    detailTests: 'Recorded Exam Attempts',
    noTestsYet: 'No exam attempts recorded yet.',
  },
};

export function formatDurationHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function AdminPanelSection({
  lang,
  user,
  isAdmin,
  updates,
  onUpdatesChanged,
  onOwnExamReset,
}: AdminPanelSectionProps) {
  const t = UI_STRINGS[lang].admin;
  const authStrings = UI_STRINGS[lang].auth;
  const ex = EXTRA_LABELS[lang];

  const [learners, setLearners] = useState<UserProfileDoc[]>([]);
  const [loadingLearners, setLoadingLearners] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'student' | 'tested'>('all');

  const [selectedLearner, setSelectedLearner] = useState<UserProfileDoc | null>(null);
  const [selectedAttempts, setSelectedAttempts] = useState<TestAttemptDoc[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [trackId, setTrackId] = useState<TrackId>('html');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [codeExample, setCodeExample] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadLearners = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingLearners(true);
    setErrorMsg(null);
    try {
      const list = await fetchAllLearnersForAdmin();
      setLearners(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load learners');
    } finally {
      setLoadingLearners(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadLearners();
  }, [loadLearners]);

  const filteredLearners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return learners.filter((l) => {
      if (roleFilter === 'admin' && l.role !== 'admin') return false;
      if (roleFilter === 'student' && l.role !== 'student') return false;
      if (roleFilter === 'tested' && (l.attemptedCount ?? 0) === 0) return false;
      if (!q) return true;
      return (
        l.displayName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q)
      );
    });
  }, [learners, searchQuery, roleFilter]);

  const kpiStats = useMemo(() => {
    const totalSeconds = learners.reduce((s, l) => s + (l.studySeconds ?? 0), 0);
    const totalLabs = learners.reduce((s, l) => s + (l.solvedLabs?.length ?? 0), 0);
    const adminCount = learners.filter((l) => l.role === 'admin').length;
    const testedLearners = learners.filter((l) => (l.attemptedCount ?? 0) > 0);
    const avgAccuracy =
      testedLearners.length > 0
        ? Math.round(
            testedLearners.reduce(
              (s, l) => s + ((l.correctCount ?? 0) / EXAM_QUESTIONS.length) * 100,
              0
            ) / testedLearners.length
          )
        : 0;
    return { totalSeconds, totalLabs, adminCount, avgAccuracy };
  }, [learners]);

  if (!isAdmin || !user) {
    return (
      <section aria-labelledby="admin-heading" className="space-y-4">
        <h2
          id="admin-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {t.sectionTitle}
        </h2>
        <div className="bg-white dark:bg-[#0d1021]/90 border border-rose-200 dark:border-rose-900/70 rounded-2xl p-6 flex items-start gap-3 text-sm text-rose-800 dark:text-rose-200">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <p>{t.accessDenied}</p>
        </div>
      </section>
    );
  }

  const handleInspectLearner = async (learner: UserProfileDoc) => {
    setSelectedLearner(learner);
    setLoadingDetails(true);
    setSelectedAttempts([]);
    try {
      const map = await loadUserTestAttempts(learner.uid);
      setSelectedAttempts(Object.values(map));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load student attempts');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleToggleRole = async (learner: UserProfileDoc) => {
    const nextRole = learner.role === 'admin' ? 'student' : 'admin';
    setBusyUid(learner.uid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminUpdateUserRole(learner.uid, learner.email, nextRole);
      setSuccessMsg(`${learner.displayName} -> ${nextRole.toUpperCase()}`);
      await loadLearners();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update role');
    } finally {
      setBusyUid(null);
    }
  };

  const handleResetStudent = async (uid: string) => {
    setBusyUid(uid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminResetStudentAttempts(uid);
      if (uid === user.uid) {
        onOwnExamReset?.();
      }
      if (selectedLearner?.uid === uid) {
        setSelectedAttempts([]);
      }
      await loadLearners();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset tests');
    } finally {
      setBusyUid(null);
    }
  };

  const handleFullResetStudent = async (learner: UserProfileDoc) => {
    if (!window.confirm(ex.confirmFullReset)) return;
    setBusyUid(learner.uid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminResetFullStudentProgress(learner.uid);
      if (learner.uid === user.uid) {
        onOwnExamReset?.();
      }
      if (selectedLearner?.uid === learner.uid) {
        setSelectedAttempts([]);
      }
      await loadLearners();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset full progress');
    } finally {
      setBusyUid(null);
    }
  };

  const startEditingUpdate = (upd: CurriculumUpdateDoc) => {
    setEditingUpdateId(upd.id);
    setTrackId(upd.trackId);
    setTitle(upd.title);
    setSummary(upd.summary);
    setCodeExample(upd.codeExample || '');
  };

  const cancelEditingUpdate = () => {
    setEditingUpdateId(null);
    setTrackId('html');
    setTitle('');
    setSummary('');
    setCodeExample('');
  };

  const handlePublishOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    setPublishing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      if (editingUpdateId) {
        await adminEditCurriculumUpdate(editingUpdateId, {
          trackId,
          title,
          summary,
          codeExample,
        });
        cancelEditingUpdate();
      } else {
        await adminPublishCurriculumUpdate(user.uid, {
          trackId,
          title,
          summary,
          codeExample,
        });
        setTitle('');
        setSummary('');
        setCodeExample('');
      }
      onUpdatesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteUpdate = async (id: string) => {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      await adminDeleteCurriculumUpdate(id);
      if (editingUpdateId === id) {
        cancelEditingUpdate();
      }
      onUpdatesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportAllCsv = () => {
    const headers = [
      'UID',
      'DisplayName',
      'Email',
      'Role',
      'ActiveTime',
      'StudySeconds',
      'CompletedLessons',
      'SolvedLabs',
      'AttemptedTests',
      'CorrectTests',
    ];
    const escapeCell = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const rows = learners.map((l) =>
      [
        l.uid,
        l.displayName,
        l.email,
        l.role,
        formatDurationHms(l.studySeconds ?? 0),
        l.studySeconds ?? 0,
        (l.completedLessons ?? []).length,
        (l.solvedLabs ?? []).length,
        l.attemptedCount ?? 0,
        l.correctCount ?? 0,
      ]
        .map(escapeCell)
        .join(',')
    );
    triggerFileDownload(
      'frontendcore-learners.csv',
      `\uFEFF${[headers.join(','), ...rows].join('\n')}`,
      'text/csv;charset=utf-8'
    );
  };

  const handleExportAllJson = () => {
    triggerFileDownload(
      'frontendcore-learners.json',
      JSON.stringify(learners, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <section aria-labelledby="admin-heading" className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h2
          id="admin-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          {t.sectionTitle}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.sectionDesc}
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-3"
        >
          <span className="break-all">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="underline font-semibold shrink-0 cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm flex items-center justify-between gap-3">
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="underline font-semibold shrink-0 cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* 4 Admin KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0d1021]/90 border border-slate-200 dark:border-indigo-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{ex.kpiUsers}</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1.5">
            {learners.length}{' '}
            <span className="text-xs font-normal text-indigo-500 dark:text-indigo-400">
              ({kpiStats.adminCount} admin)
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0d1021]/90 border border-slate-200 dark:border-indigo-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{ex.kpiTime}</span>
            <Clock className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {formatDurationHms(kpiStats.totalSeconds)}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0d1021]/90 border border-slate-200 dark:border-indigo-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{ex.kpiLabs}</span>
            <Code2 className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {kpiStats.totalLabs}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0d1021]/90 border border-slate-200 dark:border-indigo-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{ex.kpiAccuracy}</span>
            <Award className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1.5 tabular-nums">
            {kpiStats.avgAccuracy}%
          </div>
        </div>
      </div>

      {/* Registered Learners Table */}
      <div className="bg-white dark:bg-[#0d1021]/90 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-lg shadow-indigo-950/10">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
              <Users className="w-4 h-4 text-indigo-500" />
              <span>
                {t.learnersTitle} ({filteredLearners.length} / {learners.length})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportAllCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.exportAllCsv}</span>
              </button>
              <button
                type="button"
                onClick={handleExportAllJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.exportAllJson}</span>
              </button>
              <button
                type="button"
                onClick={() => void loadLearners()}
                disabled={loadingLearners}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLearners ? 'animate-spin' : ''}`} />
                <span>{t.refreshBtn}</span>
              </button>
            </div>
          </div>

          {/* Search and Role Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ex.searchPlaceholder}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: ex.filterAll },
                  { id: 'admin', label: ex.filterAdmins },
                  { id: 'student', label: ex.filterStudents },
                  { id: 'tested', label: ex.filterTested },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    roleFilter === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/10">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.colLearner}</th>
                <th className="px-4 py-3 font-semibold">{t.colRole}</th>
                <th className="px-4 py-3 font-semibold">{t.colTime}</th>
                <th className="px-4 py-3 font-semibold">{t.colLessons}</th>
                <th className="px-4 py-3 font-semibold">{t.colLabs}</th>
                <th className="px-4 py-3 font-semibold">{t.colExam}</th>
                <th className="px-4 py-3 font-semibold text-right">{t.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {filteredLearners.map((learner) => {
                const isRoleAdmin = learner.role === 'admin';
                const isPrimaryOwner = learner.email.toLowerCase() === ADMIN_EMAIL;
                return (
                  <tr
                    key={learner.uid}
                    className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {learner.photoURL ? (
                          <img
                            src={learner.photoURL}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-indigo-500/30"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">
                            {learner.displayName.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {learner.displayName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {learner.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                          isRoleAdmin
                            ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30'
                            : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isRoleAdmin ? authStrings.roleAdmin : authStrings.roleStudent}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {formatDurationHms(learner.studySeconds ?? 0)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {(learner.completedLessons ?? []).length} / {LESSONS.length}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {(learner.solvedLabs ?? []).length} / {CODE_CHALLENGES.length}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
                      {learner.correctCount ?? 0} / {EXAM_QUESTIONS.length}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        ({learner.attemptedCount ?? 0})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleInspectLearner(learner)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-400 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>{ex.detailsBtn}</span>
                        </button>

                        {!isPrimaryOwner && (
                          <button
                            type="button"
                            disabled={busyUid === learner.uid}
                            onClick={() => void handleToggleRole(learner)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/10 disabled:opacity-45 cursor-pointer"
                          >
                            {isRoleAdmin ? (
                              <>
                                <UserCheck className="w-3 h-3" />
                                <span>{ex.makeStudent}</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-3 h-3" />
                                <span>{ex.makeAdmin}</span>
                              </>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={busyUid === learner.uid}
                          onClick={() => void handleResetStudent(learner.uid)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-amber-400 hover:text-amber-500 disabled:opacity-45 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{t.resetExamBtn}</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyUid === learner.uid}
                          onClick={() => void handleFullResetStudent(learner)}
                          title={ex.fullResetBtn}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-45 cursor-pointer"
                        >
                          <Eraser className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Student Detail Drawer */}
      {selectedLearner && (
        <div className="bg-white dark:bg-[#0d1021]/95 border border-indigo-400/40 rounded-2xl p-6 space-y-4 shadow-xl shadow-indigo-950/20">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                {ex.detailTitle}
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {selectedLearner.displayName}{' '}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  ({selectedLearner.email})
                </span>
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedLearner(null)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-1.5">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                {ex.detailLessons} ({(selectedLearner.completedLessons ?? []).length}/{LESSONS.length})
              </div>
              <div className="text-slate-500 dark:text-slate-400 break-words">
                {(selectedLearner.completedLessons ?? []).length > 0
                  ? selectedLearner.completedLessons.join(', ')
                  : '—'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-1.5">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                {ex.detailLabs} ({(selectedLearner.solvedLabs ?? []).length}/{CODE_CHALLENGES.length})
              </div>
              <div className="text-slate-500 dark:text-slate-400 break-words">
                {(selectedLearner.solvedLabs ?? []).length > 0
                  ? selectedLearner.solvedLabs.join(', ')
                  : '—'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-1.5">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                {ex.detailTests} ({selectedAttempts.length})
              </div>
              {loadingDetails ? (
                <div className="text-slate-400">...</div>
              ) : selectedAttempts.length === 0 ? (
                <div className="text-slate-500 dark:text-slate-400">{ex.noTestsYet}</div>
              ) : (
                <div className="max-h-28 overflow-y-auto space-y-1 text-[11px]">
                  {selectedAttempts.slice(0, 30).map((att) => (
                    <div
                      key={att.questionId}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-slate-600 dark:text-slate-300">
                        {att.questionId}
                      </span>
                      <span
                        className={
                          att.isCorrect
                            ? 'text-emerald-500 font-semibold'
                            : 'text-rose-400 font-semibold'
                        }
                      >
                        {att.isCorrect ? 'OK' : 'X'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Curriculum Update Publisher / Editor + Existing Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => void handlePublishOrUpdate(e)}
          className="lg:col-span-6 bg-white dark:bg-[#0d1021]/90 border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <PlusCircle className="w-4 h-4 text-indigo-500" />
              <span>{editingUpdateId ? ex.editingBanner : t.publishTitle}</span>
            </div>
            {editingUpdateId && (
              <button
                type="button"
                onClick={cancelEditingUpdate}
                className="text-xs text-slate-500 hover:text-rose-500 underline cursor-pointer"
              >
                {ex.cancelEditBtn}
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="adm-track"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t.fieldTrack}
            </label>
            <select
              id="adm-track"
              value={trackId}
              onChange={(e) => setTrackId(e.target.value as TrackId)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#07080f] text-sm text-slate-900 dark:text-slate-100"
            >
              {TRACKS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.order}. {tr.focusArea[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="adm-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t.fieldTitle}
            </label>
            <input
              id="adm-title"
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#07080f] text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="adm-summary"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t.fieldSummary}
            </label>
            <textarea
              id="adm-summary"
              required
              rows={3}
              maxLength={2000}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#07080f] text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="adm-code"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t.fieldCode}
            </label>
            <textarea
              id="adm-code"
              rows={4}
              maxLength={4000}
              value={codeExample}
              onChange={(e) => setCodeExample(e.target.value)}
              spellCheck={false}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-[#05060c] text-slate-100 font-mono text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={publishing || !title.trim() || !summary.trim()}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 text-white hover:from-indigo-500 hover:to-purple-500 disabled:opacity-45 cursor-pointer"
          >
            {editingUpdateId ? ex.saveEditBtn : t.publishBtn}
          </button>
        </form>

        <div className="lg:col-span-6 bg-white dark:bg-[#0d1021]/90 border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t.publishedListTitle} ({updates.length})
          </h3>
          {updates.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">—</p>
          ) : (
            <div className="space-y-3">
              {updates.map((upd) => {
                const trackMeta = TRACKS.find((tr) => tr.id === upd.trackId);
                return (
                  <div
                    key={upd.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                          {trackMeta?.focusArea[lang] ?? upd.trackId}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {upd.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditingUpdate(upd)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{ex.editBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === upd.id}
                          onClick={() => void handleDeleteUpdate(upd.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.deleteBtn}</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {upd.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}