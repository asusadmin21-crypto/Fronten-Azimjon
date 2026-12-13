import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import multer from 'multer';
import * as archiverModule from 'archiver';
import { GoogleGenAI, Type } from '@google/genai';
import { initializeApp as initializeAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Initialize Firebase Admin solely for stateless ID token verification (no IAM needed).
let firebaseProjectId = '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const rawCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
    if (rawCfg.projectId && rawCfg.projectId !== 'remixed-project-id') {
      firebaseProjectId = rawCfg.projectId;
    }
  }
} catch (err) {
  console.warn('Could not read firebase-applet-config.json:', err);
}

const adminApp = firebaseProjectId
  ? getAdminApps().length > 0
    ? getAdminApp()
    : initializeAdminApp({ projectId: firebaseProjectId })
  : null;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, tushunarli, do'stona va aniq tilda yozing.",
  ru: 'Отвечайте на русском языке — просто, понятно, дружелюбно и точно.',
  en: 'Respond in clear, encouraging, accurate English.',
};

interface AuthedRequest extends Request {
  user?: {
    uid: string;
    email: string;
    emailVerified: boolean;
  };
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!adminApp) {
    res.status(503).json({ error: 'Authentication service is not configured.' });
    return;
  }
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  try {
    const decoded = await getAdminAuth(adminApp).verifyIdToken(match[1]);
    if (!decoded.email_verified) {
      res.status(403).json({ error: 'Verified email required.' });
      return;
    }
    req.user = {
      uid: decoded.uid,
      email: (decoded.email || '').toLowerCase(),
      emailVerified: Boolean(decoded.email_verified),
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').replace(/[^a-zA-Z0-9.]/g, '').slice(0, 16);
    const id = crypto.randomUUID();
    cb(null, `${id}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB max per file in any format
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  // Universal AI Tutor per topic and across all subjects
  app.post('/api/ai-tutor', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        query?: unknown;
        topicTitle?: unknown;
        topicContext?: unknown;
        codeContext?: unknown;
        studentStats?: unknown;
        history?: unknown;
        lang?: unknown;
      };

      const rawQuery = typeof body?.query === 'string' ? body.query.trim() : '';
      const topicTitle = typeof body?.topicTitle === 'string' ? body.topicTitle.trim() : '';
      const topicContext = typeof body?.topicContext === 'string' ? body.topicContext.trim() : '';
      const codeContext = typeof body?.codeContext === 'string' ? body.codeContext.trim() : '';
      const studentStats = typeof body?.studentStats === 'string' ? body.studentStats.trim() : '';
      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';

      const historyList = Array.isArray(body?.history)
        ? body.history
            .filter(
              (m): m is { role: 'user' | 'assistant'; text: string } =>
                Boolean(m) &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0
            )
            .slice(-8)
        : [];

      if (!rawQuery || rawQuery.length > 3000) {
        res.status(400).json({ error: 'Question must be between 1 and 3000 characters.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        return;
      }

      const contextParts: string[] = [];
      if (topicTitle) contextParts.push(`Current Topic: ${topicTitle}`);
      if (topicContext) contextParts.push(`Topic Overview: ${topicContext}`);
      if (codeContext) contextParts.push(`Current Code / Sandbox:\n${codeContext.slice(0, 2000)}`);
      if (studentStats) contextParts.push(`Student Learning Profile: ${studentStats}`);
      if (historyList.length > 0) {
        contextParts.push(
          `Recent Conversation:\n${historyList
            .map((h) => `${h.role === 'user' ? 'Student' : 'Ustoz AI'}: ${h.text}`)
            .join('\n')}`
        );
      }

      const fullPrompt =
        contextParts.length > 0
          ? `${rawQuery}\n\n---\nContext:\n${contextParts.join('\n\n')}`
          : rawQuery;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction: `You are "Ustoz AI", an expert, warm, universal personal tutor in FrontendCore Mastery Academy. Answer ANY question the student asks — whether it is about HTML, CSS, JavaScript, DOM, React, Backend, math, computer science, exam preparation, debugging, or general academic knowledge. ${LANG_INSTRUCTIONS[lang]} Return structured JSON with: 1) title: concise clear title, 2) summary: thorough yet crystal-clear explanation solving the question, 3) practicalPoints: 2 to 4 concrete takeaways or next steps, 4) codeExample: clean working code or structured example if helpful (empty string "" if not needed), 5) followUpPrompt: one thoughtful check-for-understanding question or next practice idea for the student.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              practicalPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              codeExample: { type: Type.STRING },
              followUpPrompt: { type: Type.STRING },
            },
            required: ['title', 'summary', 'practicalPoints', 'codeExample', 'followUpPrompt'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI tutor.' });
        return;
      }

      res.json(JSON.parse(rawText));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI tutor request failed.';
      console.error('AI tutor error:', err);
      res.status(500).json({ error: message });
    }
  });

  // Continuous AI Knowledge Assessment & Personalized Recommendations
  app.post('/api/ai-assess', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        lang?: unknown;
        topicId?: unknown;
        topicTitle?: unknown;
        studentName?: unknown;
        completedLessonsCount?: unknown;
        totalLessonsCount?: unknown;
        attemptedCount?: unknown;
        correctCount?: unknown;
        averageGrade?: unknown;
        attendanceRate?: unknown;
        reflectionAnswer?: unknown;
      };

      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';
      const topicTitle = typeof body?.topicTitle === 'string' ? body.topicTitle.trim() : 'Frontend & Full-Stack';
      const studentName = typeof body?.studentName === 'string' ? body.studentName.trim() : 'Student';
      const completedLessonsCount = Number(body?.completedLessonsCount) || 0;
      const totalLessonsCount = Number(body?.totalLessonsCount) || 18;
      const attemptedCount = Number(body?.attemptedCount) || 0;
      const correctCount = Number(body?.correctCount) || 0;
      const averageGrade = Number(body?.averageGrade) || 0;
      const attendanceRate = Number(body?.attendanceRate) || 100;
      const reflectionAnswer = typeof body?.reflectionAnswer === 'string' ? body.reflectionAnswer.trim() : '';

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        return;
      }

      const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;

      const assessmentPrompt = `Evaluate student learning mastery and generate personalized recommendations:
Student: ${studentName}
Focus Topic: ${topicTitle}
Lessons Completed: ${completedLessonsCount} / ${totalLessonsCount}
Quiz Accuracy: ${accuracy}% (${correctCount}/${attemptedCount} correct)
Assignment Average Grade: ${averageGrade}/100
Attendance Rate: ${attendanceRate}%
Student's Topic Check / Reflection Answer: ${reflectionAnswer || 'Not provided — evaluate based on quantitative metrics and topic mastery.'}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: assessmentPrompt,
        config: {
          systemInstruction: `You are an academic AI assessment specialist. Evaluate the student's real progress objectively and warmly, calibrate a mastery score (0 to 100), classify their level (e.g. Beginner, Developing, Proficient, Master — localized cleanly), identify concrete strengths, areas to improve, and 3-5 individualized actionable study recommendations for the student and parent. ${LANG_INSTRUCTIONS[lang]}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              level: { type: Type.STRING },
              summary: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['score', 'level', 'summary', 'strengths', 'weaknesses', 'recommendations'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI assessment.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        score: number;
        level: string;
        summary: string;
        strengths: string[];
        weaknesses: string[];
        recommendations: string[];
      };

      res.json({
        score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
        level: String(parsed.level || 'Developing').slice(0, 60),
        summary: String(parsed.summary || '').slice(0, 1900),
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 6).map((s) => String(s).slice(0, 350)) : [],
        weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.slice(0, 6).map((s) => String(s).slice(0, 350)) : [],
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 6).map((s) => String(s).slice(0, 350)) : [],
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI assessment failed.';
      console.error('AI assess error:', err);
      res.status(500).json({ error: message });
    }
  });

  // AI-assisted test question parser for teacher-uploaded test text/CSV/JSON/MD
  app.post('/api/ai-parse-test', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const body = req.body as { content?: unknown; lang?: unknown };
      const content = typeof body?.content === 'string' ? body.content.trim() : '';
      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';

      if (!content || content.length > 20000) {
        res.status(400).json({ error: 'Test content must be 1 to 20000 characters.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Extract or convert the following teacher material into structured 4-option multiple-choice test questions (up to 15 questions). Keep the original language or ${LANG_INSTRUCTIONS[lang]}.\n\nMaterial:\n${content}`,
        config: {
          systemInstruction:
            'Extract clean multiple-choice questions with exactly 4 options each, correctIndex (0-3), and a brief explanation.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ['prompt', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const rawText = (response.text ?? '[]').trim();
      res.json({ questions: JSON.parse(rawText) });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to parse test questions.';
      res.status(500).json({ error: message });
    }
  });

  // Upload any file format (PDF, DOCX, ZIP, images, code, CSV, etc.)
  app.post('/api/files/upload', requireAuth, upload.single('file'), (req: AuthedRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No file provided.' });
      return;
    }

    const safeOriginalName = path
      .basename(req.file.originalname || 'file')
      .replace(/[^\w.\- ()\u0400-\u04FF]/g, '_')
      .slice(0, 200);

    res.json({
      storedName: req.file.filename,
      fileName: safeOriginalName,
      fileUrl: `/api/files/${encodeURIComponent(req.file.filename)}?name=${encodeURIComponent(safeOriginalName)}`,
      fileMime: req.file.mimetype || 'application/octet-stream',
      fileSize: req.file.size,
    });
  });

  // Securely download/stream any uploaded file
  app.get('/api/files/:storedName', requireAuth, (req: AuthedRequest, res: Response) => {
    const storedName = path.basename(String(req.params.storedName || ''));
    if (!storedName || !/^[a-zA-Z0-9_.\-]+$/.test(storedName)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }

    const resolvedPath = path.resolve(UPLOADS_DIR, storedName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }

    const requestedName = typeof req.query.name === 'string' ? req.query.name : storedName;
    const safeDownloadName = path.basename(requestedName).replace(/["\r\n]/g, '_');

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
    res.sendFile(resolvedPath);
  });

  // Download full clean site source code as a single ZIP bundle
  app.get('/api/source-bundle', requireAuth, (_req: AuthedRequest, res: Response) => {
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="frontendcore-mastery-source.zip"');

    const createArchive = ((archiverModule as unknown as { default?: typeof archiverModule }).default ||
      archiverModule) as unknown as (format: 'zip', options: { zlib: { level: number } }) => archiverModule.Archiver;
    const archive = createArchive('zip', { zlib: { level: 9 } });
    archive.on('error', (err: Error) => {
      console.error('Archive error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to package source bundle.' });
      }
    });

    archive.pipe(res);

    const rootFiles = [
      'index.html',
      'package.json',
      'tsconfig.json',
      'vite.config.ts',
      'metadata.json',
      'eslint.config.js',
      'firestore.rules',
      'firebase-blueprint.json',
      'security_spec.md',
      'server.ts',
      '.env.example',
    ];

    for (const file of rootFiles) {
      const fullPath = path.resolve(__dirname, file);
      if (fs.existsSync(fullPath)) {
        archive.file(fullPath, { name: `frontendcore-mastery/${file}` });
      }
    }

    const srcDir = path.resolve(__dirname, 'src');
    if (fs.existsSync(srcDir)) {
      archive.directory(srcDir, 'frontendcore-mastery/src');
    }

    archive.finalize();
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
