import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  UserPlus,
  Users,
  FolderArchive,
  Download,
  Trash2,
  Power,
  BookPlus,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import {
  db,
  emailToGrantId,
  handleFirestoreError,
  OperationType,
  sanitizeDocId,
} from '../services/firebase';
import { downloadSourceBundleZip } from '../services/api';
import { TRACKS } from '../data/curriculum';
import type {
  AiAssessment,
  AssignmentSubmission,
  AttendanceRecord,
  CurriculumUpdate,
  StudentRosterRecord,
  TeacherGrant,
  TrackId,
} from '../types/app';

type AdminTab = 'analytics' | 'teachers' | 'students' | 'curriculum' | 'source';

export const AdminConsole: React.FC = () => {
  const { lang, t, firebaseUser, effectiveRole } = useApp();
  const [tab, setTab] = useState<AdminTab>('analytics');

  const [teachers, setTeachers] = useState<TeacherGrant[]>([]);
  const [students, setStudents] = useState<StudentRosterRecord[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [assessments, setAssessments] = useState<AiAssessment[]>([]);
  const [updates, setUpdates] = useState<CurriculumUpdate[]>([]);

  // Teacher form
  const [tEmail, setTEmail] = useState('');
  const [tName, setTName] = useState('');
  const [tSubject, setTSubject] = useState('Frontend & Full-Stack');
  const [tGroups, setTGroups] = useState('Frontend-01, Frontend-02');

  // Supplemental lesson form
  const [uTrack, setUTrack] = useState<TrackId>('javascript');
  const [uTitle, setUTitle] = useState('');
  const [uSummary, setUSummary] = useState('');
  const [uCode, setUCode] = useState('');
  const [zipLoading, setZipLoading] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!firebaseUser || effectiveRole !== 'admin') return;
    try {
      const [tSnap, sSnap, subSnap, attSnap, aiSnap, updSnap] = await Promise.all([
        getDocs(query(collection(db, 'teacherGrants'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'studentsRoster'), orderBy('dailyPoints', 'desc'))),
        getDocs(query(collection(db, 'submissions'), orderBy('updatedAt', 'desc'))),
        getDocs(query(collection(db, 'attendance'), orderBy('updatedAt', 'desc'))),
        getDocs(query(collection(db, 'aiAssessments'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'curriculumUpdates'), orderBy('createdAt', 'desc'))),
      ]);
      setTeachers(tSnap.docs.map((d) => d.data() as TeacherGrant));
      setStudents(sSnap.docs.map((d) => d.data() as StudentRosterRecord));
      setSubmissions(subSnap.docs.map((d) => d.data() as AssignmentSubmission));
      setAttendance(attSnap.docs.map((d) => d.data() as AttendanceRecord));
      setAssessments(aiSnap.docs.map((d) => d.data() as AiAssessment));
      setUpdates(updSnap.docs.map((d) => d.data() as CurriculumUpdate));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'adminConsole');
    }
  }, [firebaseUser, effectiveRole]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (effectiveRole !== 'admin') {
    return null;
  }

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !tEmail.trim() || !tName.trim()) return;
    const cleanEmail = tEmail.trim().toLowerCase();
    const grantId = emailToGrantId(cleanEmail);
    const groups = tGroups
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean)
      .slice(0, 20);

    try {
      await setDoc(doc(db, 'teacherGrants', grantId), {
        id: grantId,
        email: cleanEmail,
        fullName: tName.trim().slice(0, 120),
        subject: tSubject.trim().slice(0, 120) || 'Frontend Engineering',
        groupNames: groups.length > 0 ? groups : ['Frontend-01'],
        status: 'active',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTEmail('');
      setTName('');
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `teacherGrants/${grantId}`);
    }
  };

  const handleToggleTeacher = async (grant: TeacherGrant) => {
    const nextStatus = grant.status === 'active' ? 'inactive' : 'active';
    try {
      await updateDoc(doc(db, 'teacherGrants', grant.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `teacherGrants/${grant.id}`);
    }
  };

  const handleAddCurriculumUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !uTitle.trim() || !uSummary.trim()) return;
    const updId = sanitizeDocId(`upd_${Date.now()}`);
    try {
      await setDoc(doc(db, 'curriculumUpdates', updId), {
        id: updId,
        trackId: uTrack,
        title: uTitle.trim().slice(0, 160),
        summary: uSummary.trim().slice(0, 2000),
        codeExample: uCode.trim().slice(0, 4000),
        authorUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setUTitle('');
      setUSummary('');
      setUCode('');
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `curriculumUpdates/${updId}`);
    }
  };

  const handleDownloadZip = async () => {
    setZipLoading(true);
    try {
      await downloadSourceBundleZip();
    } finally {
      setZipLoading(false);
    }
  };

  const avgStudentGrade =
    students.length > 0
      ? Math.round(students.reduce((acc, s) => acc + s.averageGrade, 0) / students.length)
      : 0;
  const presentCount = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
  const globalAttRate = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 100;

  // Group distribution analytics
  const groupStats = students.reduce<Record<string, { count: number; totalPoints: number }>>((acc, s) => {
    if (!acc[s.groupName]) acc[s.groupName] = { count: 0, totalPoints: 0 };
    acc[s.groupName].count += 1;
    acc[s.groupName].totalPoints += s.dailyPoints;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t.adminPortalTitle}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{firebaseUser?.email}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'analytics' as const, label: t.tabAnalytics, icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'teachers' as const, label: t.tabTeachers, icon: <UserPlus className="w-4 h-4" /> },
          { id: 'students' as const, label: t.tabStudents, icon: <Users className="w-4 h-4" /> },
          { id: 'curriculum' as const, label: t.lessonsTitle, icon: <BookPlus className="w-4 h-4" /> },
          { id: 'source' as const, label: t.tabSourceExport, icon: <FolderArchive className="w-4 h-4" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === item.id
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.tabTeachers}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {teachers.filter((x) => x.status === 'active').length}/{teachers.length}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.tabStudents}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {students.length}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.averageGrade}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {avgStudentGrade}/100
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-500">{t.attendanceRate}</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {globalAttRate}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.groupsLabel}</h2>
              {Object.keys(groupStats).length === 0 ? (
                <p className="text-xs text-slate-500">{t.noDataYet}</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(groupStats).map(([grp, val]) => {
                    const avgPts = Math.round(val.totalPoints / val.count);
                    const pct = Math.min(100, Math.round((val.count / Math.max(1, students.length)) * 100));
                    return (
                      <div key={grp} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{grp}</span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {val.count} · avg {avgPts} {t.points}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.tabSubmissions} & AI ({assessments.length})
              </h2>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-lg font-bold font-mono tabular-nums">{submissions.length}</div>
                  <div className="text-[11px] text-slate-500">{t.submittedStatus}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-lg font-bold font-mono tabular-nums text-emerald-600">
                    {submissions.filter((s) => s.status === 'reviewed').length}
                  </div>
                  <div className="text-[11px] text-slate-500">{t.reviewedStatus}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-lg font-bold font-mono tabular-nums text-blue-600">
                    {assessments.length}
                  </div>
                  <div className="text-[11px] text-slate-500">AI</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TEACHERS */}
      {tab === 'teachers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddTeacher}
            className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.addTeacher}</h2>
            <input
              type="email"
              required
              value={tEmail}
              onChange={(e) => setTEmail(e.target.value)}
              placeholder={t.teacherEmail}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              placeholder={t.fullName}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              required
              value={tSubject}
              onChange={(e) => setTSubject(e.target.value)}
              placeholder={t.subjectLabel}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="text"
              value={tGroups}
              onChange={(e) => setTGroups(e.target.value)}
              placeholder={t.groupsLabel}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              {t.addTeacher}
            </button>
          </form>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">{t.fullName}</th>
                  <th className="py-3 px-4 font-semibold">{t.subjectLabel}</th>
                  <th className="py-3 px-4 font-semibold">{t.groupsLabel}</th>
                  <th className="py-3 px-4 font-semibold text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {teachers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      {t.noDataYet}
                    </td>
                  </tr>
                ) : (
                  teachers.map((gr) => (
                    <tr key={gr.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{gr.fullName}</div>
                        <div className="text-slate-500">{gr.email}</div>
                      </td>
                      <td className="py-3 px-4">{gr.subject}</td>
                      <td className="py-3 px-4 font-mono text-[11px]">{gr.groupNames.join(', ')}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleToggleTeacher(gr)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                            gr.status === 'active'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{gr.status}</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteDoc(doc(db, 'teacherGrants', gr.id));
                            await loadAdminData();
                          }}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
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
      )}

      {/* TAB 3: ALL STUDENTS */}
      {tab === 'students' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">{t.fullName}</th>
                  <th className="py-3 px-4 font-semibold">{t.groupLabel}</th>
                  <th className="py-3 px-4 font-semibold">{t.roleTeacher}</th>
                  <th className="py-3 px-4 font-semibold">{t.dailyRanking}</th>
                  <th className="py-3 px-4 font-semibold">{t.averageGrade}</th>
                  <th className="py-3 px-4 font-semibold text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((stu) => (
                  <tr key={stu.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{stu.fullName}</div>
                      <div className="text-slate-500">{stu.studentEmail}</div>
                    </td>
                    <td className="py-3 px-4">{stu.groupName}</td>
                    <td className="py-3 px-4 text-slate-500">{stu.teacherEmail}</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold">{stu.dailyPoints}</td>
                    <td className="py-3 px-4 font-mono tabular-nums">{stu.averageGrade}/100</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDoc(doc(db, 'studentsRoster', stu.id));
                          await loadAdminData();
                        }}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SUPPLEMENTAL CURRICULUM */}
      {tab === 'curriculum' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddCurriculumUpdate}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">+ {t.lessonsTitle}</h2>
            <select
              value={uTrack}
              onChange={(e) => setUTrack(e.target.value as TrackId)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {TRACKS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.name[lang]}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={uTitle}
              onChange={(e) => setUTitle(e.target.value)}
              placeholder="Mavzu sarlavhasi"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              required
              value={uSummary}
              onChange={(e) => setUSummary(e.target.value)}
              rows={3}
              placeholder="Dars mazmuni"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <textarea
              value={uCode}
              onChange={(e) => setUCode(e.target.value)}
              rows={3}
              placeholder={t.codeSnippetLabel}
              className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100"
            />
            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {updates.map((upd) => (
              <div
                key={upd.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-mono text-blue-600">{upd.trackId}</div>
                  <div className="text-sm font-semibold">{upd.title}</div>
                  <div className="text-xs text-slate-500 mt-1">{upd.summary}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDoc(doc(db, 'curriculumUpdates', upd.id));
                    await loadAdminData();
                  }}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SOURCE FOLDER EXPORT */}
      {tab === 'source' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{t.tabSourceExport}</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.sourceFolderInfo}
          </p>
          <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto leading-relaxed">
            {`exported-site/
├── index.html
├── package.json
├── server.ts
├── firestore.rules
├── firebase-blueprint.json
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── context/AppContext.tsx
    ├── data/curriculum.ts
    ├── i18n/translations.ts
    ├── services/
    │   ├── api.ts
    │   └── firebase.ts
    └── components/
        ├── Header.tsx
        ├── CurriculumAcademy.tsx
        ├── AiTutorPanel.tsx
        ├── StudentWorkspace.tsx
        ├── TeacherStudio.tsx
        ├── ParentPortal.tsx
        └── AdminConsole.tsx`}
          </div>
          <button
            type="button"
            disabled={zipLoading}
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{zipLoading ? '...' : t.downloadSourceZip}</span>
          </button>
        </div>
      )}
    </div>
  );
};
