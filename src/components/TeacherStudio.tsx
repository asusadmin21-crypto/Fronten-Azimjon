import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  CalendarCheck,
  Trophy,
  FilePlus2,
  ClipboardList,
  CheckSquare,
  MessageSquare,
  Upload,
  Download,
  Sparkles,
  Trash2,
  Copy,
  Check,
  Plus,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType, sanitizeDocId } from '../services/firebase';
import { downloadProtectedFile, parseTestWithAi, uploadAnyFile } from '../services/api';
import { TRACKS } from '../data/curriculum';
import type {
  AssignmentSubmission,
  AttendanceRecord,
  CustomTest,
  CustomTestQuestion,
  ParentTeacherNote,
  PracticalAssignment,
  StudentRosterRecord,
  TrackId,
} from '../types/app';

type TeacherTab = 'students' | 'attendance' | 'tests' | 'assignments' | 'submissions' | 'notes';

export const TeacherStudio: React.FC = () => {
  const { lang, t, firebaseUser, profile, effectiveRole } = useApp();
  const [tab, setTab] = useState<TeacherTab>('students');

  const [students, setStudents] = useState<StudentRosterRecord[]>([]);
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);
  const [tests, setTests] = useState<CustomTest[]>([]);
  const [assignments, setAssignments] = useState<PracticalAssignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [notes, setNotes] = useState<ParentTeacherNote[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Add student form
  const [stuName, setStuName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuGroup, setStuGroup] = useState('Frontend-01');
  const [stuParentEmail, setStuParentEmail] = useState('');

  // Attendance form state
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attDraft, setAttDraft] = useState<
    Record<string, { status: 'present' | 'late' | 'absent' | 'excused'; bonus: number; note: string }>
  >({});

  // Custom test builder state
  const [testTitle, setTestTitle] = useState('');
  const [testTrack, setTestTrack] = useState<TrackId | 'custom'>('javascript');
  const [testGroup, setTestGroup] = useState('Frontend-01');
  const [testDesc, setTestDesc] = useState('');
  const [testFile, setTestFile] = useState<File | null>(null);
  const [rawTestText, setRawTestText] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState<CustomTestQuestion[]>([]);
  const [parsingAi, setParsingAi] = useState(false);

  // Assignment builder state
  const [asgTitle, setAsgTitle] = useState('');
  const [asgTrack, setAsgTrack] = useState<TrackId | 'custom'>('html');
  const [asgGroup, setAsgGroup] = useState('Frontend-01');
  const [asgDue, setAsgDue] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [asgMaxScore, setAsgMaxScore] = useState(100);
  const [asgInstructions, setAsgInstructions] = useState('');
  const [asgFile, setAsgFile] = useState<File | null>(null);

  // Grading draft state
  const [gradeDraft, setGradeDraft] = useState<
    Record<string, { score: number; status: 'reviewed' | 'needs_revision'; feedback: string }>
  >({});

  // Parent note reply
  const [replyRosterId, setReplyRosterId] = useState('');
  const [replyMessage, setReplyMessage] = useState('');

  const loadAll = useCallback(async () => {
    if (!firebaseUser) return;
    try {
      const [stuSnap, attSnap, tstSnap, asgSnap, subSnap, noteSnap] = await Promise.all([
        getDocs(query(collection(db, 'studentsRoster'), orderBy('dailyPoints', 'desc'))),
        getDocs(query(collection(db, 'attendance'), orderBy('updatedAt', 'desc'))),
        getDocs(query(collection(db, 'customTests'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'assignments'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'submissions'), orderBy('updatedAt', 'desc'))),
        getDocs(query(collection(db, 'parentNotes'), orderBy('createdAt', 'desc'))),
      ]);

      const stuList = stuSnap.docs.map((d) => d.data() as StudentRosterRecord);
      setStudents(stuList);
      setAttendanceList(attSnap.docs.map((d) => d.data() as AttendanceRecord));
      setTests(tstSnap.docs.map((d) => d.data() as CustomTest));
      setAssignments(asgSnap.docs.map((d) => d.data() as PracticalAssignment));
      setSubmissions(subSnap.docs.map((d) => d.data() as AssignmentSubmission));
      setNotes(noteSnap.docs.map((d) => d.data() as ParentTeacherNote));

      if (stuList.length > 0 && !replyRosterId) {
        setReplyRosterId(stuList[0].id);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'teacherStudio');
    }
  }, [firebaseUser, replyRosterId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const showToast = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(null), 3000);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !firebaseUser.email || !stuName.trim() || !stuEmail.trim()) return;
    const cleanEmail = stuEmail.trim().toLowerCase();
    const rosterId = sanitizeDocId(`stu_${Date.now()}_${cleanEmail.split('@')[0]}`);
    const parentCode = `PAR_${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      await setDoc(doc(db, 'studentsRoster', rosterId), {
        id: rosterId,
        fullName: stuName.trim().slice(0, 120),
        studentEmail: cleanEmail,
        groupName: stuGroup.trim() || 'Frontend-01',
        teacherUid: firebaseUser.uid,
        teacherEmail: firebaseUser.email.toLowerCase(),
        parentEmail: stuParentEmail.trim().toLowerCase(),
        parentCode,
        dailyPoints: 0,
        presentDays: 0,
        totalDays: 0,
        averageGrade: 0,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'parentCodes', parentCode), {
        code: parentCode,
        rosterId,
        studentName: stuName.trim().slice(0, 120),
        studentEmail: cleanEmail,
        groupName: stuGroup.trim() || 'Frontend-01',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });

      setStuName('');
      setStuEmail('');
      setStuParentEmail('');
      showToast(`${t.addStudent}: ${parentCode}`);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `studentsRoster/${rosterId}`);
    }
  };

  const handleDeleteStudent = async (stu: StudentRosterRecord) => {
    try {
      await deleteDoc(doc(db, 'studentsRoster', stu.id));
      if (stu.parentCode) {
        await deleteDoc(doc(db, 'parentCodes', stu.parentCode));
      }
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `studentsRoster/${stu.id}`);
    }
  };

  const handleSaveAttendance = async (stu: StudentRosterRecord) => {
    if (!firebaseUser) return;
    const draft = attDraft[stu.id] || { status: 'present' as const, bonus: 10, note: '' };
    const recordId = sanitizeDocId(`${stu.id}_${attDate}`);
    const attRef = doc(db, 'attendance', recordId);

    try {
      const existingSnap = await getDoc(attRef);
      const isNew = !existingSnap.exists();
      const prevData = isNew ? null : (existingSnap.data() as AttendanceRecord);

      if (isNew) {
        await setDoc(attRef, {
          id: recordId,
          date: attDate,
          rosterId: stu.id,
          studentName: stu.fullName,
          studentEmail: stu.studentEmail,
          groupName: stu.groupName,
          status: draft.status,
          bonusPoints: Math.max(0, Math.min(1000, Math.round(draft.bonus))),
          note: draft.note.slice(0, 500),
          teacherUid: firebaseUser.uid,
          teacherName: (profile?.displayName || firebaseUser.email || 'Teacher').slice(0, 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(attRef, {
          status: draft.status,
          bonusPoints: Math.max(0, Math.min(1000, Math.round(draft.bonus))),
          note: draft.note.slice(0, 500),
          teacherUid: firebaseUser.uid,
          teacherName: (profile?.displayName || firebaseUser.email || 'Teacher').slice(0, 120),
          updatedAt: serverTimestamp(),
        });
      }

      const wasPresent = prevData ? prevData.status === 'present' || prevData.status === 'late' : false;
      const nowPresent = draft.status === 'present' || draft.status === 'late';
      const prevBonus = prevData?.bonusPoints || 0;
      const newBonus = Math.max(0, Math.min(1000, Math.round(draft.bonus)));

      await updateDoc(doc(db, 'studentsRoster', stu.id), {
        totalDays: stu.totalDays + (isNew ? 1 : 0),
        presentDays: Math.max(0, stu.presentDays + (nowPresent ? 1 : 0) - (wasPresent ? 1 : 0)),
        dailyPoints: Math.max(0, stu.dailyPoints + newBonus - prevBonus),
        updatedAt: serverTimestamp(),
      });

      showToast(`${stu.fullName} · ${attDate}`);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `attendance/${recordId}`);
    }
  };

  const handleParseTestQuestions = async () => {
    let textSource = rawTestText.trim();
    if (!textSource && testFile) {
      try {
        textSource = await testFile.text();
      } catch {
        textSource = '';
      }
    }
    if (!textSource) return;
    setParsingAi(true);
    try {
      const qs = await parseTestWithAi(textSource, lang);
      setParsedQuestions(qs);
    } finally {
      setParsingAi(false);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !firebaseUser.email || !testTitle.trim()) return;
    const testId = sanitizeDocId(`test_${Date.now()}`);

    try {
      let filePayload: { attachmentName?: string; attachmentUrl?: string; attachmentMime?: string } = {};
      if (testFile) {
        const up = await uploadAnyFile(testFile);
        filePayload = {
          attachmentName: up.fileName,
          attachmentUrl: up.fileUrl,
          attachmentMime: up.fileMime,
        };
      }

      await setDoc(doc(db, 'customTests', testId), {
        id: testId,
        trackId: testTrack,
        title: testTitle.trim().slice(0, 160),
        description: testDesc.trim().slice(0, 2000),
        groupName: testGroup.trim() || 'Frontend-01',
        ...filePayload,
        questions: parsedQuestions.slice(0, 50),
        authorUid: firebaseUser.uid,
        authorName: (profile?.displayName || firebaseUser.email.split('@')[0]).slice(0, 120),
        authorEmail: firebaseUser.email.toLowerCase(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTestTitle('');
      setTestDesc('');
      setTestFile(null);
      setRawTestText('');
      setParsedQuestions([]);
      showToast(t.createTest);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `customTests/${testId}`);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !firebaseUser.email || !asgTitle.trim() || !asgInstructions.trim()) return;
    const asgId = sanitizeDocId(`asg_${Date.now()}`);

    try {
      let filePayload: { attachmentName?: string; attachmentUrl?: string; attachmentMime?: string } = {};
      if (asgFile) {
        const up = await uploadAnyFile(asgFile);
        filePayload = {
          attachmentName: up.fileName,
          attachmentUrl: up.fileUrl,
          attachmentMime: up.fileMime,
        };
      }

      await setDoc(doc(db, 'assignments', asgId), {
        id: asgId,
        trackId: asgTrack,
        title: asgTitle.trim().slice(0, 160),
        instructions: asgInstructions.trim().slice(0, 4000),
        groupName: asgGroup.trim() || 'Frontend-01',
        dueDate: asgDue,
        maxScore: Math.max(1, Math.min(100, Math.round(asgMaxScore))),
        ...filePayload,
        authorUid: firebaseUser.uid,
        authorName: (profile?.displayName || firebaseUser.email.split('@')[0]).slice(0, 120),
        authorEmail: firebaseUser.email.toLowerCase(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setAsgTitle('');
      setAsgInstructions('');
      setAsgFile(null);
      showToast(t.createAssignment);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `assignments/${asgId}`);
    }
  };

  const handleGradeSubmission = async (sub: AssignmentSubmission) => {
    if (!firebaseUser) return;
    const draft = gradeDraft[sub.id] || {
      score: sub.score || 90,
      status: 'reviewed' as const,
      feedback: sub.feedback || '',
    };
    const clampedScore = Math.max(0, Math.min(100, Math.round(draft.score)));

    try {
      await updateDoc(doc(db, 'submissions', sub.id), {
        score: clampedScore,
        status: draft.status,
        feedback: draft.feedback.trim().slice(0, 2000),
        gradedByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });

      // Recalculate student average grade in roster if linked
      const matchedRoster =
        students.find((s) => s.id === sub.rosterId) ||
        students.find((s) => s.studentEmail === sub.studentEmail);

      if (matchedRoster) {
        const studentReviewed = submissions
          .filter((item) => item.id !== sub.id && item.studentEmail === matchedRoster.studentEmail && item.status === 'reviewed')
          .map((item) => item.score);
        if (draft.status === 'reviewed') {
          studentReviewed.push(clampedScore);
        }
        const nextAvg =
          studentReviewed.length > 0
            ? Math.round(studentReviewed.reduce((a, b) => a + b, 0) / studentReviewed.length)
            : matchedRoster.averageGrade;

        const pointGain = sub.status !== 'reviewed' && draft.status === 'reviewed' ? Math.round(clampedScore / 2) : 0;
        await updateDoc(doc(db, 'studentsRoster', matchedRoster.id), {
          averageGrade: nextAvg,
          dailyPoints: matchedRoster.dailyPoints + pointGain,
          updatedAt: serverTimestamp(),
        });
      }

      showToast(`${sub.studentName}: ${clampedScore}/100`);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `submissions/${sub.id}`);
    }
  };

  const handleSendNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !replyRosterId || !replyMessage.trim()) return;
    const noteId = sanitizeDocId(`note_${Date.now()}`);
    const existingParentNote = notes.find((n) => n.rosterId === replyRosterId && n.parentUid);

    try {
      await setDoc(doc(db, 'parentNotes', noteId), {
        id: noteId,
        rosterId: replyRosterId,
        parentUid: existingParentNote?.parentUid || '',
        authorUid: firebaseUser.uid,
        authorName: (profile?.displayName || firebaseUser.email || 'Teacher').slice(0, 120),
        authorRole: effectiveRole === 'admin' ? 'admin' : 'teacher',
        message: replyMessage.trim().slice(0, 1500),
        createdAt: serverTimestamp(),
      });
      setReplyMessage('');
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `parentNotes/${noteId}`);
    }
  };

  const copyText = async (txt: string) => {
    await navigator.clipboard.writeText(txt);
    setCopiedCode(txt);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  const tabItems: Array<{ id: TeacherTab; label: string; icon: React.ReactNode }> = [
    { id: 'students', label: t.tabStudents, icon: <Users className="w-4 h-4" /> },
    { id: 'attendance', label: t.dailyCheckIn, icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'tests', label: t.tabTests, icon: <FilePlus2 className="w-4 h-4" /> },
    { id: 'assignments', label: t.tabAssignments, icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'submissions', label: t.tabSubmissions, icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'notes', label: t.teacherNotesTitle, icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t.teacherPortalTitle}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {profile?.displayName || firebaseUser?.email} · {t.allFormatsSupported}
          </p>
        </div>
        {feedbackBanner && (
          <div className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {feedbackBanner}
          </div>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {tabItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: STUDENTS */}
      {tab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddStudent}
            className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>{t.addStudent}</span>
            </h2>
            <input
              type="text"
              required
              value={stuName}
              onChange={(e) => setStuName(e.target.value)}
              placeholder={t.fullName}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="email"
              required
              value={stuEmail}
              onChange={(e) => setStuEmail(e.target.value)}
              placeholder={t.studentEmail}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              value={stuGroup}
              onChange={(e) => setStuGroup(e.target.value)}
              placeholder={t.groupLabel}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="email"
              value={stuParentEmail}
              onChange={(e) => setStuParentEmail(e.target.value)}
              placeholder={t.parentEmail}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </form>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{t.fullName}</th>
                    <th className="py-3 px-4 font-semibold">{t.groupLabel}</th>
                    <th className="py-3 px-4 font-semibold">{t.parentCodeLabel}</th>
                    <th className="py-3 px-4 font-semibold">{t.dailyRanking}</th>
                    <th className="py-3 px-4 font-semibold">{t.averageGrade}</th>
                    <th className="py-3 px-4 font-semibold text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400">
                        {t.noDataYet}
                      </td>
                    </tr>
                  ) : (
                    students.map((stu) => (
                      <tr key={stu.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">{stu.fullName}</div>
                          <div className="text-slate-500">{stu.studentEmail}</div>
                        </td>
                        <td className="py-3 px-4">{stu.groupName}</td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => copyText(stu.parentCode)}
                            className="inline-flex items-center gap-1.5 font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            <span>{stu.parentCode}</span>
                            {copiedCode === stu.parentCode ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums font-semibold">
                          {stu.dailyPoints} {t.points}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums">{stu.averageGrade}/100</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(stu)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={t.deleteBtn}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ATTENDANCE & DAILY RANKING */}
      {tab === 'attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{t.tabAttendance}</h2>
              <input
                type="date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                className="px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            {students.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noDataYet}</p>
            ) : (
              <div className="space-y-3">
                {students.map((stu) => {
                  const existingToday = attendanceList.find(
                    (a) => a.rosterId === stu.id && a.date === attDate
                  );
                  const draft = attDraft[stu.id] || {
                    status: existingToday?.status || ('present' as const),
                    bonus: existingToday?.bonusPoints ?? 10,
                    note: existingToday?.note || '',
                  };
                  return (
                    <div
                      key={stu.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                    >
                      <div className="sm:col-span-4">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {stu.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {stu.groupName} · {stu.presentDays}/{stu.totalDays}
                        </div>
                      </div>
                      <div className="sm:col-span-3">
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setAttDraft((prev) => ({
                              ...prev,
                              [stu.id]: {
                                ...draft,
                                status: e.target.value as 'present' | 'late' | 'absent' | 'excused',
                              },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        >
                          <option value="present">{t.present}</option>
                          <option value="late">{t.late}</option>
                          <option value="absent">{t.absent}</option>
                          <option value="excused">{t.excused}</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="number"
                          min={0}
                          max={1000}
                          value={draft.bonus}
                          onChange={(e) =>
                            setAttDraft((prev) => ({
                              ...prev,
                              [stu.id]: { ...draft, bonus: Number(e.target.value) },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                      <div className="sm:col-span-3 flex items-center gap-2">
                        <input
                          type="text"
                          value={draft.note}
                          onChange={(e) =>
                            setAttDraft((prev) => ({
                              ...prev,
                              [stu.id]: { ...draft, note: e.target.value },
                            }))
                          }
                          placeholder={t.notesLabel}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveAttendance(stu)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shrink-0 cursor-pointer"
                        >
                          {t.saveBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>{t.dailyRanking}</span>
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {[...students]
                .sort((a, b) => b.dailyPoints - a.dailyPoints)
                .map((stu, idx) => (
                  <div key={stu.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-slate-400 w-5">{idx + 1}.</span>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{stu.fullName}</div>
                        <div className="text-[11px] text-slate-500">{stu.groupName}</div>
                      </div>
                    </div>
                    <span className="font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">
                      {stu.dailyPoints} {t.points}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM TESTS (ANY FORMAT + AI PARSER) */}
      {tab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateTest}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.createTest}</h2>
            <input
              type="text"
              required
              value={testTitle}
              onChange={(e) => setTestTitle(e.target.value)}
              placeholder="Test sarlavhasi / Test title"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={testTrack}
                onChange={(e) => setTestTrack(e.target.value as TrackId | 'custom')}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {TRACKS.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.name[lang]}
                  </option>
                ))}
                <option value="custom">Custom</option>
              </select>
              <input
                type="text"
                required
                value={testGroup}
                onChange={(e) => setTestGroup(e.target.value)}
                placeholder={t.groupLabel}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <textarea
              value={testDesc}
              onChange={(e) => setTestDesc(e.target.value)}
              rows={2}
              placeholder={t.notesLabel}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {t.uploadAnyFormat}
              </span>
              <input
                type="file"
                onChange={(e) => setTestFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-200 dark:file:border-slate-700"
              />
            </label>
            <textarea
              value={rawTestText}
              onChange={(e) => setRawTestText(e.target.value)}
              rows={4}
              placeholder="Savollar matnini joylang (yoki .txt/.csv/.json fayl tanlab AI bilan ajratish tugmasini bosing)..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={parsingAi}
                onClick={handleParseTestQuestions}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{parsingAi ? '...' : t.parseWithAi}</span>
              </button>
              <button
                type="submit"
                className="flex-1 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
              >
                {t.saveBtn}
              </button>
            </div>
            {parsedQuestions.length > 0 && (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-200">
                {parsedQuestions.length} ta savol tayyorlandi.
              </div>
            )}
          </form>

          <div className="lg:col-span-7 space-y-3">
            {tests.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-xs text-slate-500">
                {t.noDataYet}
              </div>
            ) : (
              tests.map((tst) => (
                <div
                  key={tst.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono text-slate-400">
                      {tst.trackId} · {tst.groupName} · {tst.questions.length} Q
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{tst.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {tst.attachmentUrl && tst.attachmentName && (
                      <button
                        type="button"
                        onClick={() => downloadProtectedFile(tst.attachmentUrl!, tst.attachmentName!)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{tst.attachmentName}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoc(doc(db, 'customTests', tst.id));
                        await loadAll();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PRACTICAL ASSIGNMENTS */}
      {tab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateAssignment}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.createAssignment}</h2>
            <input
              type="text"
              required
              value={asgTitle}
              onChange={(e) => setAsgTitle(e.target.value)}
              placeholder="Amaliy vazifa nomi"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={asgTrack}
                onChange={(e) => setAsgTrack(e.target.value as TrackId | 'custom')}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {TRACKS.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.name[lang]}
                  </option>
                ))}
                <option value="custom">Custom</option>
              </select>
              <input
                type="text"
                required
                value={asgGroup}
                onChange={(e) => setAsgGroup(e.target.value)}
                placeholder={t.groupLabel}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={asgDue}
                onChange={(e) => setAsgDue(e.target.value)}
                className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="number"
                min={1}
                max={100}
                value={asgMaxScore}
                onChange={(e) => setAsgMaxScore(Number(e.target.value))}
                placeholder={t.maxScoreLabel}
                className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <textarea
              required
              value={asgInstructions}
              onChange={(e) => setAsgInstructions(e.target.value)}
              rows={4}
              placeholder="Vazifa shartlari va baholash mezonlari..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{t.uploadAnyFormat}</span>
              </span>
              <input
                type="file"
                onChange={(e) => setAsgFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-200 dark:file:border-slate-700"
              />
            </label>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {assignments.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-xs text-slate-500">
                {t.noDataYet}
              </div>
            ) : (
              assignments.map((asg) => (
                <div
                  key={asg.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono text-slate-400">
                        {asg.groupName} · {t.dueDateLabel}: {asg.dueDate} · {asg.maxScore} {t.points}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{asg.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoc(doc(db, 'assignments', asg.id));
                        await loadAll();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{asg.instructions}</p>
                  {asg.attachmentUrl && asg.attachmentName && (
                    <button
                      type="button"
                      onClick={() => downloadProtectedFile(asg.attachmentUrl!, asg.attachmentName!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{asg.attachmentName}</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: SUBMISSIONS REVIEW */}
      {tab === 'submissions' && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-xs text-slate-500">
              {t.noDataYet}
            </div>
          ) : (
            submissions.map((sub) => {
              const draft = gradeDraft[sub.id] || {
                score: sub.score || 90,
                status: sub.status === 'needs_revision' ? ('needs_revision' as const) : ('reviewed' as const),
                feedback: sub.feedback || '',
              };
              return (
                <div
                  key={sub.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono text-slate-400">{sub.assignmentTitle}</div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {sub.studentName} ({sub.studentEmail})
                      </h3>
                    </div>
                    <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {sub.status === 'reviewed'
                        ? `${t.reviewedStatus}: ${sub.score}/100`
                        : sub.status === 'needs_revision'
                        ? t.needsRevisionStatus
                        : t.submittedStatus}
                    </span>
                  </div>

                  {sub.notes && <p className="text-xs text-slate-700 dark:text-slate-300">{sub.notes}</p>}

                  {sub.codeSnippet && (
                    <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
                      {sub.codeSnippet}
                    </pre>
                  )}

                  {sub.fileUrl && sub.fileName && (
                    <button
                      type="button"
                      onClick={() => downloadProtectedFile(sub.fileUrl!, sub.fileName!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{sub.fileName}</span>
                    </button>
                  )}

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={draft.score}
                        onChange={(e) =>
                          setGradeDraft((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, score: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setGradeDraft((prev) => ({
                            ...prev,
                            [sub.id]: {
                              ...draft,
                              status: e.target.value as 'reviewed' | 'needs_revision',
                            },
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      >
                        <option value="reviewed">{t.reviewedStatus}</option>
                        <option value="needs_revision">{t.needsRevisionStatus}</option>
                      </select>
                    </div>
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={draft.feedback}
                        onChange={(e) =>
                          setGradeDraft((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, feedback: e.target.value },
                          }))
                        }
                        placeholder={t.feedbackLabel}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => handleGradeSubmission(sub)}
                        className="w-full py-1.5 px-3 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        {t.saveBtn}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 6: PARENT COMMUNICATION */}
      {tab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSendNote}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.teacherNotesTitle}</h2>
            <select
              value={replyRosterId}
              onChange={(e) => setReplyRosterId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {students.map((stu) => (
                <option key={stu.id} value={stu.id}>
                  {stu.fullName} ({stu.groupName})
                </option>
              ))}
            </select>
            <textarea
              required
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              rows={3}
              placeholder={t.notePlaceholder}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={!replyRosterId}
              className="w-full py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {t.sendNote}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            {notes.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noDataYet}</p>
            ) : (
              notes.map((n) => {
                const stu = students.find((s) => s.id === n.rosterId);
                return (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {n.authorName} ({n.authorRole})
                      </span>
                      <span className="text-slate-400">{stu?.fullName || n.rosterId}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{n.message}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
