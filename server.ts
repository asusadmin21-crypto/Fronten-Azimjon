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
});

const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, tushunarli va aniq tilda yozing.",
  ru: 'Отвечайте на русском языке — просто, понятно, точно и структурированно.',
  en: 'Respond in clear, simple, accurate English.',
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

      if (!rawQuery || rawQuery.length > 500) {
        res.status(400).json({
          error: 'Savol matni 1 tadan 500 tagacha belgi bo‘lishi kerak.',
        });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Serverda GEMINI_API_KEY sozlanmagan.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: rawQuery,
        config: {
          systemInstruction: `You are a helpful, universal AI assistant. Answer ANY question on ANY topic clearly, accurately, and politely (programming, science, history, math, daily life, language, business, or any other subject). ${LANG_INSTRUCTIONS[lang]} Return JSON with: 1) title: short clear title of the topic, 2) summary: clear, direct explanation answering the question, 3) practicalPoints: 2 to 4 useful key facts, rules, or tips, 4) codeExample: if the question involves programming, math formula, or a structured example, provide a clean example; otherwise return an empty string "".`,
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
            },
            required: ['title', 'summary', 'practicalPoints', 'codeExample'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'AI xizmatidan bo‘sh javob keldi.' });
        return;
      }

      res.json(JSON.parse(rawText));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI so‘rovida xatolik yuz berdi.';
      console.error('AI search error:', err);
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