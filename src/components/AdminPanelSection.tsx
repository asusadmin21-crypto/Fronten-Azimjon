import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ShieldAlert,
  RefreshCw,
  Download,
  RotateCcw,
  PlusCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { TRACKS } from '../data/curriculum';
import { EXAM_QUESTIONS } from '../data/challenges';
import { LESSONS } from '../data/curriculum';
import { CODE_CHALLENGES } from '../data/challenges';
import { UI_STRINGS } from '../data/translations';
import {
  adminDeleteCurriculumUpdate,
  adminPublishCurriculumUpdate,
  adminResetStudentAttempts,
  CurriculumUpdateDoc,
  fetchAllLearnersForAdmin,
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

  const [learners, setLearners] = useState<UserProfileDoc[]>([]);
  const [loadingLearners, setLoadingLearners] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  if (!isAdmin || !user) {
    return (
      <section aria-labelledby="admin-heading" className="space-y-4">
        <h2
          id="admin-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {t.sectionTitle}
        </h2>
        <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/70 rounded-xl p-6 flex items-start gap-3 text-sm text-rose-800 dark:text-rose-200">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <p>{t.accessDenied}</p>
        </div>
      </section>
    );
  }

  const handleResetStudent = async (uid: string) => {
    setBusyUid(uid);
    setErrorMsg(null);
    try {
      await adminResetStudentAttempts(uid);
      if (uid === user.uid) {
        onOwnExamReset?.();
      }
      await loadLearners();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset tests');
    } finally {
      setBusyUid(null);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    setPublishing(true);
    setErrorMsg(null);
    try {
      await adminPublishCurriculumUpdate(user.uid, {
        trackId,
        title,
        summary,
        codeExample,
      });
      setTitle('');
      setSummary('');
      setCodeExample('');
      onUpdatesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Publish failed');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteUpdate = async (id: string) => {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      await adminDeleteCurriculumUpdate(id);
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
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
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
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 text-sm"
        >
          {errorMsg}
        </div>
      )}

      {/* Registered Learners Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-50 font-bold text-base">
            <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>
              {t.learnersTitle} ({learners.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportAllCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.exportAllCsv}</span>
            </button>
            <button
              type="button"
              onClick={handleExportAllJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.exportAllJson}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadLearners()}
              disabled={loadingLearners}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingLearners ? 'animate-spin' : ''}`} />
              <span>{t.refreshBtn}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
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
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {learners.map((learner) => {
                const isRoleAdmin = learner.role === 'admin';
                return (
                  <tr
                    key={learner.uid}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {learner.photoURL ? (
                          <img
                            src={learner.photoURL}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-xs shrink-0">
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
                        className={
                          isRoleAdmin
                            ? 'text-sky-700 dark:text-sky-400'
                            : 'text-slate-600 dark:text-slate-300'
                        }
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
                      <button
                        type="button"
                        disabled={busyUid === learner.uid}
                        onClick={() => void handleResetStudent(learner.uid)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-700 dark:hover:text-rose-300 disabled:opacity-45 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{t.resetExamBtn}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Curriculum Update Publisher + Existing Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => void handlePublish(e)}
          className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
            <PlusCircle className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>{t.publishTitle}</span>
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
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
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
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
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
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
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
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={publishing || !title.trim() || !summary.trim()}
            className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 cursor-pointer"
          >
            {t.publishBtn}
          </button>
        </form>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            {t.publishedListTitle} ({updates.length})
          </h3>
          {updates.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              —
            </p>
          ) : (
            <div className="space-y-3">
              {updates.map((upd) => {
                const trackMeta = TRACKS.find((tr) => tr.id === upd.trackId);
                return (
                  <div
                    key={upd.id}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-sky-700 dark:text-sky-400 font-medium">
                          {trackMeta?.focusArea[lang] ?? upd.trackId}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                          {upd.title}
                        </h4>
                      </div>
                      <button
                        type="button"
                        disabled={deletingId === upd.id}
                        onClick={() => void handleDeleteUpdate(upd.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.deleteBtn}</span>
                      </button>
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
