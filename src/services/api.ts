import { auth } from './firebase';
import type { AiTutorResponse, CustomTestQuestion, Language } from '../types/app';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export async function askAiTutor(params: {
  query: string;
  topicTitle?: string;
  topicContext?: string;
  codeContext?: string;
  studentStats?: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  lang: Language;
}): Promise<AiTutorResponse> {
  const res = await fetch('/api/ai-tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'AI tutor error');
  }
  return data as AiTutorResponse;
}

export async function evaluateKnowledgeWithAi(params: {
  lang: Language;
  topicId: string;
  topicTitle: string;
  studentName: string;
  completedLessonsCount: number;
  totalLessonsCount: number;
  attemptedCount: number;
  correctCount: number;
  averageGrade: number;
  attendanceRate: number;
  reflectionAnswer?: string;
}): Promise<{
  score: number;
  level: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}> {
  const res = await fetch('/api/ai-assess', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'AI assessment error');
  }
  return data;
}

export async function parseTestWithAi(content: string, lang: Language): Promise<CustomTestQuestion[]> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai-parse-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ content, lang }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Could not parse test file');
  }
  return data.questions || [];
}

export async function uploadAnyFile(file: File): Promise<{
  storedName: string;
  fileName: string;
  fileUrl: string;
  fileMime: string;
  fileSize: number;
}> {
  const headers = await getAuthHeaders();
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/files/upload', {
    method: 'POST',
    headers,
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'File upload failed');
  }
  return data;
}

export async function downloadProtectedFile(fileUrl: string, fallbackName: string): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(fileUrl, { headers });
  if (!res.ok) {
    throw new Error('Could not download file');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fallbackName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function downloadSourceBundleZip(): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/source-bundle', { headers });
  if (!res.ok) {
    throw new Error('Could not package source bundle');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'frontendcore-mastery-source.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
