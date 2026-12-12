import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, tushunarli va aniq tilda yozing.",
  ru: 'Отвечайте на русском языке — просто, понятно, точно и структурированно.',
  en: 'Respond in clear, simple, accurate English.',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { query?: unknown; lang?: unknown };
    const rawQuery = typeof body?.query === 'string' ? body.query.trim() : '';
    const lang: 'uz' | 'ru' | 'en' =
      body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';

    if (!rawQuery || rawQuery.length > 500) {
      return jsonResponse({ error: 'Savol matni 1 tadan 500 tagacha belgi bo‘lishi kerak.' }, 400);
    }

    if (!process.env.GEMINI_API_KEY) {
      return jsonResponse({ error: 'Serverda GEMINI_API_KEY sozlanmagan.' }, 503);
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
      return jsonResponse({ error: 'AI xizmatidan bo‘sh javob keldi.' }, 502);
    }

    return jsonResponse(JSON.parse(rawText), 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI so‘rovida xatolik yuz berdi.';
    return jsonResponse({ error: message }, 500);
  }
}