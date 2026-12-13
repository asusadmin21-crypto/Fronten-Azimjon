import React, { useState } from 'react';
import { Send, Copy, Check, BrainCircuit, ArrowRight, Loader2 } from 'lucide-react';
import { collection, doc, getDocs, query, setDoc, serverTimestamp, where } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { askAiTutor, evaluateKnowledgeWithAi } from '../services/api';
import { db, handleFirestoreError, OperationType, sanitizeDocId } from '../services/firebase';
import { LESSONS } from '../data/curriculum';
import type { AiAssessment, AiTutorResponse } from '../types/app';

interface AiTutorPanelProps {
  topicId?: string;
  topicTitle?: string;
  topicContext?: string;
  codeContext?: string;
  compact?: boolean;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  structured?: AiTutorResponse;
}

export const AiTutorPanel: React.FC<AiTutorPanelProps> = ({
  topicId = 'general',
  topicTitle = 'Frontend & Full-Stack Engineering',
  topicContext = '',
  codeContext = '',
  compact = false,
}) => {
  const { lang, t, firebaseUser, profile } = useApp();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Knowledge assessment state
  const [reflection, setReflection] = useState('');
  const [assessing, setAssessing] = useState(false);
  const [assessment, setAssessment] = useState<AiAssessment | null>(null);

  const quickPrompts =
    lang === 'uz'
      ? [
          `${topicTitle} mavzusini sodda hayotiy misol bilan tushuntir`,
          `Bu mavzudagi eng ko'p uchraydigan 3 ta xato qaysilar?`,
          `Menga amaliy mini-vazifa ber va yechimini tekshir`,
        ]
      : lang === 'ru'
      ? [
          `Объясни тему «${topicTitle}» простыми словами с примером`,
          `Какие 3 ошибки чаще всего допускают в этой теме?`,
          `Дай мини-задачу для практики по этой теме`,
        ]
      : [
          `Explain ${topicTitle} with a clear real-world analogy`,
          `What are the 3 most common mistakes in this topic?`,
          `Give me a short practical exercise for this topic`,
        ];

  const handleAsk = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (!q || loading) return;
    setError(null);
    const nextHistory = [...messages, { role: 'user' as const, text: q }];
    setMessages(nextHistory);
    if (!promptText) setQuestion('');
    setLoading(true);

    try {
      const statsSummary = profile
        ? `Completed ${profile.completedLessons.length}/${LESSONS.length} lessons, Quiz ${profile.correctCount}/${profile.attemptedCount}, Daily points: ${profile.dailyPoints}`
        : 'Guest learner';

      const reply = await askAiTutor({
        query: q,
        topicTitle,
        topicContext,
        codeContext,
        studentStats: statsSummary,
        history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        lang,
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `${reply.title}: ${reply.summary}`, structured: reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI error');
    } finally {
      setLoading(false);
    }
  };

  const handleAssessKnowledge = async () => {
    if (assessing) return;
    setAssessing(true);
    setError(null);

    try {
      let resolvedRosterId = '';
      let resolvedAvgGrade = 85;
      let resolvedAttRate = 100;

      if (firebaseUser?.email) {
        try {
          const rSnap = await getDocs(
            query(collection(db, 'studentsRoster'), where('studentEmail', '==', firebaseUser.email.toLowerCase()))
          );
          if (!rSnap.empty) {
            const rData = rSnap.docs[0].data() as {
              id: string;
              averageGrade: number;
              presentDays: number;
              totalDays: number;
            };
            resolvedRosterId = rData.id;
            resolvedAvgGrade = rData.averageGrade || 85;
            resolvedAttRate = rData.totalDays > 0 ? Math.round((rData.presentDays / rData.totalDays) * 100) : 100;
          }
        } catch {
          // Optional roster lookup
        }
      }

      const res = await evaluateKnowledgeWithAi({
        lang,
        topicId,
        topicTitle,
        studentName: profile?.displayName || firebaseUser?.email || 'Learner',
        completedLessonsCount: profile?.completedLessons.length || 0,
        totalLessonsCount: LESSONS.length,
        attemptedCount: profile?.attemptedCount || 0,
        correctCount: profile?.correctCount || 0,
        averageGrade: resolvedAvgGrade,
        attendanceRate: resolvedAttRate,
        reflectionAnswer: reflection,
      });

      const assessmentId = sanitizeDocId(`${firebaseUser?.uid || 'guest'}_${Date.now()}`);
      const record: AiAssessment = {
        id: assessmentId,
        rosterId: resolvedRosterId,
        studentUid: firebaseUser?.uid || 'guest',
        studentEmail: (firebaseUser?.email || 'guest@local').toLowerCase(),
        topicId,
        score: res.score,
        level: res.level,
        summary: res.summary,
        strengths: res.strengths,
        weaknesses: res.weaknesses,
        recommendations: res.recommendations,
      };

      if (firebaseUser) {
        try {
          await setDoc(doc(db, 'aiAssessments', assessmentId), {
            ...record,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `aiAssessments/${assessmentId}`);
        }
      }

      setAssessment(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assessment failed');
    } finally {
      setAssessing(false);
    }
  };

  const copyCode = async (code: string, idx: number) => {
    await navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/ai_mentor_prism_1797177906799.jpg"
            alt="Ustoz AI"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.aiTutorTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {topicTitle} · {t.aiTutorSubtitle}
            </p>
          </div>
        </div>
      </div>

      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800`}>
        {/* Left/Main Chat Column */}
        <div className={`${compact ? '' : 'lg:col-span-7'} p-5 flex flex-col gap-4`}>
          {/* Quick starter prompts */}
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((qp, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleAsk(qp)}
                className="text-left text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {messages.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg px-4">
                {t.aiTutorSubtitle}
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border ${
                    m.role === 'user'
                      ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 ml-6'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 mr-2'
                  }`}
                >
                  {m.role === 'user' ? (
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{m.text}</p>
                  ) : m.structured ? (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                        {m.structured.title}
                      </h4>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {m.structured.summary}
                      </p>
                      {m.structured.practicalPoints.length > 0 && (
                        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                          {m.structured.practicalPoints.map((pt, j) => (
                            <li key={j}>{pt}</li>
                          ))}
                        </ul>
                      )}
                      {m.structured.codeExample && (
                        <div className="relative rounded-lg bg-slate-950 text-slate-100 p-3 font-mono text-xs overflow-x-auto">
                          <button
                            type="button"
                            onClick={() => copyCode(m.structured!.codeExample, idx)}
                            className="absolute top-2 right-2 p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                            aria-label="Copy code"
                          >
                            {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <pre className="pr-8">{m.structured.codeExample}</pre>
                        </div>
                      )}
                      {m.structured.followUpPrompt && (
                        <button
                          type="button"
                          onClick={() => handleAsk(m.structured!.followUpPrompt)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                          <span>{m.structured.followUpPrompt}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-700 dark:text-slate-200">{m.text}</p>
                  )}
                </div>
              ))
            )}
          </div>

          {error && (
            <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {/* Input form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t.aiPlaceholder}
              className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{t.askAi}</span>
            </button>
          </form>
        </div>

        {/* Right/Assessment Column */}
        <div className={`${compact ? '' : 'lg:col-span-5'} p-5 bg-slate-50/70 dark:bg-slate-900/50 space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{t.assessTitle}</span>
            </h4>
          </div>

          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            rows={3}
            placeholder={
              lang === 'uz'
                ? "Mavzu bo'yicha tushunchangizni qisqacha yozing (ixtiyoriy) va AI bahosini oling..."
                : lang === 'ru'
                ? 'Кратко опишите, как вы поняли тему (необязательно), и получите AI-оценку...'
                : 'Briefly summarize what you learned in this topic (optional) for a deeper AI evaluation...'
            }
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <button
            type="button"
            onClick={handleAssessKnowledge}
            disabled={assessing}
            className="w-full py-2.5 px-4 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {assessing ? t.assessRunning : t.assessKnowledge}
          </button>

          {assessment && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {assessment.level}
                </span>
                <span className="text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                  {assessment.score}/100
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {assessment.summary}
              </p>

              {assessment.strengths.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                    {t.strengthsLabel}
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                    {assessment.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {assessment.weaknesses.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">
                    {t.weaknessesLabel}
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                    {assessment.weaknesses.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {assessment.recommendations.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">
                    {t.recommendationsLabel}
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                    {assessment.recommendations.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
