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
    const body = (await request.json()) as {
      query?: unknown;
      context?: unknown;
      history?: unknown;
      lang?: unknown;
    };
    const rawQuery = typeof body?.query === 'string' ? body.query.trim() : '';
    const context = typeof body?.context === 'string' ? body.context.trim() : '';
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
          .slice(-6)
      : [];

    if (!rawQuery || rawQuery.length > 2500) {
      return jsonResponse({ error: 'Savol matni 1 tadan 2500 tagacha belgi bolishi kerak.' }, 400);
    }

    if (!process.env.GEMINI_API_KEY) {
      return jsonResponse({ error: 'Serverda GEMINI_API_KEY sozlanmagan.' }, 503);
    }

    const historyText =
      historyList.length > 0
        ? `\nOldingi suhbat:\n${historyList.map((h) => `${h.role === 'user' ? "O'quvchi" : 'Ustoz AI'}: ${h.text}`).join('\n')}`
        : '';
    const contextText = context ? `\nJoriy bo'lim / mavzu / kod konteksti:\n${context}` : '';
    const promptContents = `${rawQuery}${contextText}${historyText}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: promptContents,
      config: {
        systemInstruction: `You are "Ustoz AI", a patient, practical mentor and universal tutor. Help the learner solve any problem, error, code bug, lesson question, test question, or concept clearly and step by step. ${LANG_INSTRUCTIONS[lang]} Return JSON with: 1) title: short clear title of the answer, 2) summary: clear, direct explanation solving the learner's question or issue, 3) practicalPoints: 2 to 4 useful key facts, steps, or tips, 4) codeExample: if relevant to code, math, or a structured example, provide clean code/example; otherwise return "".`,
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
      return jsonResponse({ error: 'AI xizmatidan bosh javob keldi.' }, 502);
    }

    return jsonResponse(JSON.parse(rawText), 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI sorovida xatolik yuz berdi.';
    return jsonResponse({ error: message }, 500);
  }
}