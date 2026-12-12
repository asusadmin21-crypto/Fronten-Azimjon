import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, aniq va amaliy tilda yozing.",
  ru: 'Отвечайте строго на русском языке — просто, точно, структурированно и с практическим примером.',
  en: 'Respond in clear, concise, practical English with accurate engineering terminology.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/ai-search', async (req: Request, res: Response) => {
    try {
      const body = req.body as { query?: unknown; lang?: unknown };
      const rawQuery = typeof body?.query === 'string' ? body.query.trim() : '';
      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';

      if (!rawQuery || rawQuery.length > 300) {
        res.status(400).json({
          error: 'Query must be a non-empty string up to 300 characters.',
        });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Explain this web development topic clearly (HTML, CSS, JavaScript, DOM, React, or Backend): "${rawQuery}"`,
        config: {
          systemInstruction: `You are an expert Frontend, React, DOM, and Backend instructor in the style of W3Schools + Senior Engineering clarity. ${LANG_INSTRUCTIONS[lang]} Give: 1) a simple, crystal-clear explanation of how it works and why it exists, 2) a short runnable/clean code example, and 3) 2-3 practical key takeaways.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Short clear title of the searched concept or tag.',
              },
              summary: {
                type: Type.STRING,
                description: 'Simple, clear 2-3 sentence explanation of what it is and its purpose.',
              },
              practicalPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 concise, practical rules or use-cases.',
              },
              codeExample: {
                type: Type.STRING,
                description: 'Clean, minimal code example demonstrating the concept.',
              },
            },
            required: ['title', 'summary', 'practicalPoints', 'codeExample'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI service.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        title: string;
        summary: string;
        practicalPoints: string[];
        codeExample: string;
      };
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI search failed.';
      res.status(500).json({ error: message });
    }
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
