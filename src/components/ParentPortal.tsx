import React, { useCallback, useEffect, useState } from 'react';
import {
  Link2,
  LogIn,
  Trophy,
  CalendarCheck,
  BrainCircuit,
  MessageSquare,
  Download,
  Send,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType, sanitizeDocId } from '../services/firebase';
import { downloadProtectedFile } from '../services/api';
import type {
  AiAssessment,
  AssignmentSubmission,
  AttendanceRecord,
  ParentLink,
  ParentTeacherNote,
  StudentRosterRecord,
} from '../types/app';

export const ParentPortal: React.FC = () => {
  const { t, firebaseUser, profile, loginWithGoogle, refreshProfile } = useApp();

  const [accessCode, setAccessCode] = useState('');
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  const [children, setChildren] = useState<StudentRosterRecord[]>([]);
  const [selectedRosterId, setSelectedRosterId] = useState<string>('');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [assessments, setAssessments] = useState<AiAssessment[]>([]);
  const [notes, setNotes] = useState<ParentTeacherNote[]>([]);
  const [noteInput, setNoteInput] = useState('');
  const [hasDirectParentLink, setHasDirectParentLink] = useState(false);

  const loadLinkedChildren = useCallback(async () => {
    if (!firebaseUser || !firebaseUser.email) return;
    const email = firebaseUser.email.toLowerCase();

    try {
      const linksSnap = await getDocs(
        query(collection(db, 'parentLinks'), where('parentUid', '==', firebaseUser.uid))
      );
      const links = linksSnap.docs.map((d) => d.data() as ParentLink);
      setHasDirectParentLink(links.length > 0);

      const rosterMap = new Map<string, StudentRosterRecord>();
      for (const link of links) {
        const stuSnap = await getDoc(doc(db, 'studentsRoster', link.rosterId));
        if (stuSnap.exists()) {
          rosterMap.set(stuSnap.id, stuSnap.data() as StudentRosterRecord);
        }
      }

      // Also detect roster entries matching parentEmail
      const emailSnap = await getDocs(
        query(collection(db, 'studentsRoster'), where('parentEmail', '==', email))
      );
      emailSnap.docs.forEach((d) => {
        rosterMap.set(d.id, d.data() as StudentRosterRecord);
      });

      const list = Array.from(rosterMap.values());
      setChildren(list);
      if (list.length > 0 && !list.some((c) => c.id === selectedRosterId)) {
        setSelectedRosterId(list[0].id);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'parentLinks');
    }
  }, [firebaseUser, selectedRosterId]);

  const loadChildDetails = useCallback(
    async (rosterId: string) => {
      if (!firebaseUser || !rosterId) return;
      try {
        const [attSnap, subSnap, aiSnap, noteSnap] = await Promise.all([
          getDocs(query(collection(db, 'attendance'), where('rosterId', '==', rosterId))),
          getDocs(query(collection(db, 'submissions'), where('rosterId', '==', rosterId))),
          getDocs(query(collection(db, 'aiAssessments'), where('rosterId', '==', rosterId))),
          getDocs(query(collection(db, 'parentNotes'), where('rosterId', '==', rosterId))),
        ]);
        setAttendance(attSnap.docs.map((d) => d.data() as AttendanceRecord));
        setSubmissions(subSnap.docs.map((d) => d.data() as AssignmentSubmission));
        setAssessments(aiSnap.docs.map((d) => d.data() as AiAssessment));
        setNotes(noteSnap.docs.map((d) => d.data() as ParentTeacherNote));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `parentChild/${rosterId}`);
      }
    },
    [firebaseUser]
  );

  useEffect(() => {
    loadLinkedChildren();
  }, [loadLinkedChildren]);

  useEffect(() => {
    if (selectedRosterId) {
      loadChildDetails(selectedRosterId);
    }
  }, [selectedRosterId, loadChildDetails]);

  const handleLinkChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !firebaseUser.email || !accessCode.trim()) return;
    setLinking(true);
    setLinkError(null);
    const code = sanitizeDocId(accessCode.trim().toUpperCase());

    try {
      const codeSnap = await getDoc(doc(db, 'parentCodes', code));
      if (!codeSnap.exists()) {
        setLinkError('Code not found');
        setLinking(false);
        return;
      }
      const codeData = codeSnap.data() as {
        code: string;
        rosterId: string;
        studentName: string;
        studentEmail: string;
      };
      const linkId = sanitizeDocId(`${firebaseUser.uid}_${codeData.rosterId}`);

      await setDoc(doc(db, 'parentLinks', linkId), {
        id: linkId,
        parentUid: firebaseUser.uid,
        parentEmail: firebaseUser.email.toLowerCase(),
        parentName: (profile?.displayName || firebaseUser.email.split('@')[0]).slice(0, 120),
        rosterId: codeData.rosterId,
        studentName: codeData.studentName,
        studentEmail: codeData.studentEmail,
        accessCode: codeData.code,
        createdAt: serverTimestamp(),
      });

      setAccessCode('');
      await refreshProfile();
      await loadLinkedChildren();
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : 'Link error');
    } finally {
      setLinking(false);
    }
  };

  const handleSendParentNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !selectedRosterId || !noteInput.trim()) return;
    const noteId = sanitizeDocId(`pnote_${Date.now()}`);

    try {
      await setDoc(doc(db, 'parentNotes', noteId), {
        id: noteId,
        rosterId: selectedRosterId,
        parentUid: firebaseUser.uid,
        authorUid: firebaseUser.uid,
        authorName: (profile?.displayName || firebaseUser.email || 'Parent').slice(0, 120),
        authorRole: 'parent',
        message: noteInput.trim().slice(0, 1500),
        createdAt: serverTimestamp(),
      });
      setNoteInput('');
      await loadChildDetails(selectedRosterId);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `parentNotes/${noteId}`);
    }
  };

  if (!firebaseUser) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t.parentPortalTitle}</h2>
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

  const activeChild = children.find((c) => c.id === selectedRosterId) || null;
  const attRate =
    activeChild && activeChild.totalDays > 0
      ? Math.round((activeChild.presentDays / activeChild.totalDays) * 100)
      : 100;

  return (
    <div className="space-y-6">
      {/* Editorial Banner with Visual Asset & Link Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t.parentPortalTitle}</h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{t.linkChildHint}</p>
          </div>

          <form onSubmit={handleLinkChild} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              placeholder={t.enterParentCode}
              className="flex-1 px-3.5 py-2.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={linking || !accessCode.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Link2 className="w-4 h-4" />
              <span>{t.connectChildBtn}</span>
            </button>
          </form>

          {linkError && <p className="text-xs text-red-600">{linkError}</p>}

          {children.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {children.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedRosterId(c.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    c.id === selectedRosterId
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {c.fullName} · {c.groupName}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <img
            src="/src/assets/images/parent_analytics_desk_1797177909533.jpg"
            alt="Parent Monitoring Analytics"
            referrerPolicy="no-referrer"
            className="w-full h-52 lg:h-full object-cover"
          />
        </div>
      </section>

      {activeChild && (
        <>
          {/* Child KPI Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.dailyRanking}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {activeChild.dailyPoints} {t.points}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.averageGrade}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {activeChild.averageGrade}/100
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.attendanceRate}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {attRate}%
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.tabAssignments}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {submissions.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Grades & AI Recommendations */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>{t.assessTitle}</span>
                </h2>
                {assessments.length === 0 ? (
                  <p className="text-xs text-slate-500">{t.noDataYet}</p>
                ) : (
                  <div className="space-y-3">
                    {assessments.map((a) => (
                      <div
                        key={a.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {a.topicId} · {a.level}
                          </span>
                          <span className="text-sm font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                            {a.score}/100
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{a.summary}</p>
                        {a.recommendations.length > 0 && (
                          <ul className="text-xs text-slate-500 dark:text-slate-400 list-disc pl-4">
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

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>{t.childProgressTitle}</span>
                </h2>
                {submissions.length === 0 ? (
                  <p className="text-xs text-slate-500">{t.noDataYet}</p>
                ) : (
                  <div className="space-y-3">
                    {submissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {sub.assignmentTitle}
                          </span>
                          <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                            {sub.status === 'reviewed' ? `${sub.score}/100` : t.submittedStatus}
                          </span>
                        </div>
                        {sub.feedback && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            <strong>{t.feedbackLabel}:</strong> {sub.feedback}
                          </p>
                        )}
                        {sub.fileUrl && sub.fileName && (
                          <button
                            type="button"
                            onClick={() => downloadProtectedFile(sub.fileUrl!, sub.fileName!)}
                            className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{sub.fileName}</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Attendance & Teacher Communication */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-emerald-600" />
                  <span>{t.tabAttendance}</span>
                </h2>
                {attendance.length === 0 ? (
                  <p className="text-xs text-slate-500">{t.noDataYet}</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {attendance.map((att) => (
                      <div key={att.id} className="py-2 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-mono font-medium">{att.date}</div>
                          {att.note && <div className="text-slate-500">{att.note}</div>}
                        </div>
                        <div className="text-right font-mono">
                          <div>{att.status}</div>
                          <div className="text-blue-600 dark:text-blue-400">+{att.bonusPoints}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>{t.teacherNotesTitle}</span>
                </h2>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {notes.length === 0 ? (
                    <p className="text-xs text-slate-500">{t.noDataYet}</p>
                  ) : (
                    notes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1"
                      >
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {n.authorName} ({n.authorRole})
                        </div>
                        <div className="text-slate-700 dark:text-slate-300">{n.message}</div>
                      </div>
                    ))
                  )}
                </div>

                {hasDirectParentLink && (
                  <form onSubmit={handleSendParentNote} className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder={t.notePlaceholder}
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <button
                      type="submit"
                      disabled={!noteInput.trim()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.sendNote}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
