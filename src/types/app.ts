export type Language = 'uz' | 'ru' | 'en';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';
export type TrackId = 'html' | 'css' | 'javascript' | 'dom' | 'react' | 'backend';

export type LocalizedString = Record<Language, string>;

export interface LessonItem {
  id: string;
  trackId: TrackId;
  order: number;
  title: LocalizedString;
  summary: LocalizedString;
  keyPoints: Record<Language, string[]>;
  codeExample: string;
  sandboxHtml?: string;
  durationMinutes: number;
}

export interface QuizQuestion {
  id: string;
  trackId: TrackId;
  prompt: LocalizedString;
  options: Record<Language, string[]>;
  correctIndex: number;
  explanation: LocalizedString;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  groupName?: string;
  teacherEmail?: string;
  studySeconds: number;
  completedLessons: string[];
  solvedLabs: string[];
  attemptedCount: number;
  correctCount: number;
  dailyPoints: number;
  lastActiveAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeacherGrant {
  id: string;
  email: string;
  fullName: string;
  subject: string;
  groupNames: string[];
  status: 'active' | 'inactive';
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentRosterRecord {
  id: string;
  fullName: string;
  studentEmail: string;
  groupName: string;
  teacherUid: string;
  teacherEmail: string;
  parentEmail: string;
  parentCode: string;
  dailyPoints: number;
  presentDays: number;
  totalDays: number;
  averageGrade: number;
  status: 'active' | 'paused';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ParentLink {
  id: string;
  parentUid: string;
  parentEmail: string;
  parentName: string;
  rosterId: string;
  studentName: string;
  studentEmail: string;
  accessCode: string;
  createdAt?: unknown;
}

export interface CustomTestQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CustomTest {
  id: string;
  trackId: TrackId | 'custom';
  title: string;
  description: string;
  groupName: string;
  attachmentName?: string;
  attachmentUrl?: string;
  attachmentMime?: string;
  questions: CustomTestQuestion[];
  authorUid: string;
  authorName: string;
  authorEmail: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PracticalAssignment {
  id: string;
  trackId: TrackId | 'custom';
  title: string;
  instructions: string;
  groupName: string;
  dueDate: string;
  maxScore: number;
  attachmentName?: string;
  attachmentUrl?: string;
  attachmentMime?: string;
  authorUid: string;
  authorName: string;
  authorEmail: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  rosterId: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  fileName?: string;
  fileUrl?: string;
  fileMime?: string;
  fileSize?: number;
  notes: string;
  codeSnippet?: string;
  status: 'submitted' | 'reviewed' | 'needs_revision';
  score: number;
  feedback: string;
  gradedByUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  rosterId: string;
  studentName: string;
  studentEmail: string;
  groupName: string;
  status: 'present' | 'late' | 'absent' | 'excused';
  bonusPoints: number;
  note: string;
  teacherUid: string;
  teacherName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AiAssessment {
  id: string;
  rosterId: string;
  studentUid: string;
  studentEmail: string;
  topicId: string;
  score: number;
  level: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  createdAt?: unknown;
}

export interface ParentTeacherNote {
  id: string;
  rosterId: string;
  parentUid: string;
  authorUid: string;
  authorName: string;
  authorRole: 'parent' | 'teacher' | 'admin';
  message: string;
  createdAt?: unknown;
}

export interface CurriculumUpdate {
  id: string;
  trackId: TrackId;
  title: string;
  summary: string;
  codeExample: string;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AiTutorResponse {
  title: string;
  summary: string;
  practicalPoints: string[];
  codeExample: string;
  followUpPrompt: string;
}
