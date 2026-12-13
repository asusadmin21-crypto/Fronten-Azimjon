import React, { useEffect, useState, useCallback } from 'react';
import {
  FileText,
  Upload,
  Download,
  Clock,
  Trophy,
  BrainCircuit,
  LogIn,
  ClipboardCheck,
  Send,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType, sanitizeDocId } from '../services/firebase';
import { downloadProtectedFile, uploadAnyFile } from '../services/api';
import { TRACKS } from '../data/curriculum';
import type {
  AiAssessment,
  AssignmentSubmission,
  AttendanceRecord,
  CustomTest,
  PracticalAssignment,
  StudentRosterRecord,
} from '../types/app';

export const StudentWorkspace: React.FC = () => {
  const { lang, t, firebaseUser, profile, loginWithGoogle, recordQuizAttempt } = useApp();

  const [roster, setRoster] = useState<StudentRosterRecord | null>(null);
  const [tests, setTests] = useState<CustomTest[]>([]);
  const [assignments, setAssignments] = useState<PracticalAssignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [assessments, setAssessments] = useState<AiAssessment[]>([]);
  const [loading, setLoading] = useState(false);

  // Active custom test execution state
  const [activeTestId, setActiveTestId] = useState<string | null>(null);
  const [testAnswers, setTestAnswers] = useState<Record<number, number>>({});
  const [testResult, setTestResult] = useState<{ score: number; total: number } | null>(null);

  // Assignment submission state
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [subNotes, setSubNotes] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subFile, setSubFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    if (!firebaseUser || !firebaseUser.email) return;
    setLoading(true);
    const email = firebaseUser.email.toLowerCase();

    try {
      const [rosterSnap, testsSnap, assignSnap, subsSnap, attSnap, aiSnap] = await Promise.all([
        getDocs(query(collection(db, 'studentsRoster'), where('studentEmail', '==', email))),
        getDocs(query(collection(db, 'customTests'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'assignments'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'submissions'), where('studentUid', '==', firebaseUser.uid))),
        getDocs(query(collection(db, 'attendance'), where('studentEmail', '==', email))),
        getDocs(query(collection(db, 'aiAssessments'), where('studentUid', '==', firebaseUser.uid))),
      ]);

      setRoster(rosterSnap.empty ? null : (rosterSnap.docs[0].data() as StudentRosterRecord));
      setTests(testsSnap.docs.map((d) => d.data() as CustomTest));
      setAssignments(assignSnap.docs.map((d) => d.data() as PracticalAssignment));
      setSubmissions(subsSnap.docs.map((d) => d.data() as AssignmentSubmission));
      setAttendance(attSnap.docs.map((d) => d.data() as AttendanceRecord));
      setAssessments(aiSnap.docs.map((d) => d.data() as AiAssessment));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'studentWorkspace');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  if (!firebaseUser) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t.studentPortalTitle}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">{t.signInRequiredMsg}</p>
        <button
          type="button"
          onClick={loginWithGoogle}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>{t.signInGoogle}</span>
        </button>
      </div>
    );
  }

  const attendanceRate =
    roster && roster.totalDays > 0 ? Math.round((roster.presentDays / roster.totalDays) * 100) : 100;

  const handleFinishCustomTest = async (test: CustomTest) => {
    if (!test.questions.length) return;
    let correct = 0;
    test.questions.forEach((q, i) => {
      if (testAnswers[i] === q.correctIndex) correct += 1;
    });
    setTestResult({ score: correct, total: test.questions.length });
    await recordQuizAttempt(
      sanitizeDocId(`custom_${test.id}`),
      test.trackId,
      0,
      correct * 2 >= test.questions.length
    );
  };

  const handleSubmitAssignment = async (assignment: PracticalAssignment) => {
    if (!firebaseUser || !firebaseUser.email) return;
    setUploading(true);
    setStatusMessage(null);
    const email = firebaseUser.email.toLowerCase();
    const submissionId = sanitizeDocId(`${assignment.id}_${firebaseUser.uid}`);

    try {
      let filePayload: { fileName?: string; fileUrl?: string; fileMime?: string; fileSize?: number } = {};
      if (subFile) {
        const uploaded = await uploadAnyFile(subFile);
        filePayload = {
          fileName: uploaded.fileName,
          fileUrl: uploaded.fileUrl,
          fileMime: uploaded.fileMime,
          fileSize: uploaded.fileSize,
        };
      }

      const subRef = doc(db, 'submissions', submissionId);
      const existingSnap = await getDoc(subRef);

      if (existingSnap.exists()) {
        await updateDoc(subRef, {
          ...filePayload,
          notes: subNotes.trim().slice(0, 3000),
          ...(subCode.trim() ? { codeSnippet: subCode.trim().slice(0, 8000) } : {}),
          status: 'submitted',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(subRef, {
          id: submissionId,
          assignmentId: assignment.id,
          assignmentTitle: assignment.title.slice(0, 160),
          rosterId: roster?.id || '',
          studentUid: firebaseUser.uid,
          studentName: (profile?.displayName || email.split('@')[0] || 'Student').slice(0, 120),
          studentEmail: email,
          ...filePayload,
          notes: subNotes.trim().slice(0, 3000),
          ...(subCode.trim() ? { codeSnippet: subCode.trim().slice(0, 8000) } : {}),
          status: 'submitted',
          score: 0,
          feedback: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setSubmittingId(null);
      setSubNotes('');
      setSubCode('');
      setSubFile(null);
      setStatusMessage(t.submittedStatus);
      await loadWorkspace();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `submissions/${submissionId}`);
    } finally {
      setUploading(false);
    }
  };

  const activeTest = tests.find((tst) => tst.id === activeTestId) || null;

  return (
    <div className="space-y-6">
      {/* Header & KPI Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t.studentPortalTitle}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {profile?.displayName || firebaseUser.email}
            {roster ? ` · ${roster.groupName} · ${t.parentCodeLabel}: ${roster.parentCode}` : ''}
          </p>
        </div>
        {statusMessage && (
          <div className="text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {statusMessage}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.dailyRanking}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
            {roster?.dailyPoints ?? profile?.dailyPoints ?? 0} {t.points}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.averageGrade}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {roster?.averageGrade ?? 0}/100
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.attendanceRate}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {attendanceRate}%
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.tabAssignments}</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {submissions.length}/{assignments.length}
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-xs text-slate-500 dark:text-slate-400">Loading...</div>
      )}

      {/* Practical Assignments & All-Format Submission */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{t.tabAssignments}</span>
              </h2>
              <span className="text-xs text-slate-400">{t.allFormatsSupported}</span>
            </div>

            {assignments.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noDataYet}</p>
            ) : (
              <div className="space-y-4">
                {assignments.map((asg) => {
                  const sub = submissions.find((s) => s.assignmentId === asg.id);
                  const isOpen = submittingId === asg.id;
                  return (
                    <div
                      key={asg.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-mono text-slate-400">
                            {asg.groupName} · {t.dueDateLabel}: {asg.dueDate}
                          </div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                            {asg.title}
                          </h3>
                        </div>
                        {sub ? (
                          <div className="text-xs font-semibold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                            {sub.status === 'reviewed'
                              ? `${t.reviewedStatus}: ${sub.score}/${asg.maxScore}`
                              : sub.status === 'needs_revision'
                              ? t.needsRevisionStatus
                              : t.submittedStatus}
                          </div>
                        ) : (
                          <span className="text-xs font-mono text-slate-500">
                            {t.maxScoreLabel}: {asg.maxScore}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {asg.instructions}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        {asg.attachmentUrl && asg.attachmentName && (
                          <button
                            type="button"
                            onClick={() => downloadProtectedFile(asg.attachmentUrl!, asg.attachmentName!)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{asg.attachmentName}</span>
                          </button>
                        )}

                        {(!sub || sub.status !== 'reviewed') && (
                          <button
                            type="button"
                            onClick={() => {
                              setSubmittingId(isOpen ? null : asg.id);
                              setSubNotes(sub?.notes || '');
                              setSubCode(sub?.codeSnippet || '');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{t.submitWork}</span>
                          </button>
                        )}
                      </div>

                      {sub?.feedback && (
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200">
                          <strong>{t.feedbackLabel}:</strong> {sub.feedback}
                        </div>
                      )}

                      {isOpen && (
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                          <label className="block space-y-1">
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                              {t.uploadAnyFormat}
                            </span>
                            <input
                              type="file"
                              onChange={(e) => setSubFile(e.target.files?.[0] || null)}
                              className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-200 dark:file:border-slate-700 file:bg-slate-50 dark:file:bg-slate-800 file:text-xs file:font-medium"
                            />
                          </label>
                          <textarea
                            value={subNotes}
                            onChange={(e) => setSubNotes(e.target.value)}
                            rows={2}
                            placeholder={t.notesLabel}
                            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                          />
                          <textarea
                            value={subCode}
                            onChange={(e) => setSubCode(e.target.value)}
                            rows={3}
                            placeholder={t.codeSnippetLabel}
                            className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={uploading}
                              onClick={() => handleSubmitAssignment(asg)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{uploading ? '...' : t.submitWork}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSubmittingId(null)}
                              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                            >
                              {t.cancelBtn}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Custom Tests */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{t.tabTests}</span>
            </h2>

            {tests.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noDataYet}</p>
            ) : (
              <div className="space-y-3">
                {tests.map((tst) => (
                  <div
                    key={tst.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono text-slate-400">
                        {TRACKS.find((tr) => tr.id === tst.trackId)?.name[lang] || tst.trackId} · {tst.groupName}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {tst.title}
                      </div>
                      {tst.description && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {tst.description}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {tst.attachmentUrl && tst.attachmentName && (
                        <button
                          type="button"
                          onClick={() => downloadProtectedFile(tst.attachmentUrl!, tst.attachmentName!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{tst.attachmentName}</span>
                        </button>
                      )}
                      {tst.questions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTestId(tst.id);
                            setTestAnswers({});
                            setTestResult(null);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-700 cursor-pointer"
                        >
                          {tst.questions.length} Q
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTest && (
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{activeTest.title}</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTestId(null)}
                    className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                </div>

                {activeTest.questions.map((q, qi) => (
                  <div key={qi} className="space-y-2">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {qi + 1}. {q.prompt}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => setTestAnswers((prev) => ({ ...prev, [qi]: oi }))}
                          className={`text-left px-3 py-2 text-xs rounded-lg border cursor-pointer ${
                            testAnswers[qi] === oi
                              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-medium'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => handleFinishCustomTest(activeTest)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  {t.checkAnswer}
                </button>

                {testResult && (
                  <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-800 dark:text-emerald-300 font-mono tabular-nums">
                    {testResult.score} / {testResult.total}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Attendance & AI Evaluations */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Recommendations */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{t.assessTitle}</span>
            </h2>
            {assessments.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noDataYet}</p>
            ) : (
              <div className="space-y-3">
                {assessments.slice(0, 4).map((a) => (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {a.topicId} · {a.level}
                      </span>
                      <span className="text-sm font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                        {a.score}/100
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{a.summary}</p>
                    {a.recommendations.length > 0 && (
                      <ul className="text-xs text-slate-500 dark:text-slate-400 list-disc pl-4 space-y-0.5">
                        {a.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attendance Log */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>{t.tabAttendance}</span>
            </h2>
            {attendance.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noDataYet}</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {attendance.map((att) => (
                  <div key={att.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-mono font-medium text-slate-800 dark:text-slate-200">
                        {att.date}
                      </div>
                      {att.note && <div className="text-slate-500">{att.note}</div>}
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {att.status === 'present'
                          ? t.present
                          : att.status === 'late'
                          ? t.late
                          : att.status === 'absent'
                          ? t.absent
                          : t.excused}
                      </div>
                      <div className="text-blue-600 dark:text-blue-400 font-mono tabular-nums">
                        +{att.bonusPoints} {t.points}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {roster && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">{t.parentCodeLabel}</div>
                <div className="text-base font-bold font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                  {roster.parentCode}
                </div>
              </div>
              <Trophy className="w-5 h-5 text-amber-500" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
