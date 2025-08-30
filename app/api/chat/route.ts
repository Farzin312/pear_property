import 'server-only';
import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export const runtime = 'nodejs';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type ClientMsg = { role: 'user' | 'assistant'; text: string };
type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

export async function POST(req: Request) {
  const { messages, contextChunks } = (await req.json()) as {
    messages: ClientMsg[];
    contextChunks: string[];
  };

  if (!Array.isArray(messages) || !Array.isArray(contextChunks)) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const systemPrompt = `You are a friendly, human-like site concierge for Property Pear (also referenced as Pear Property / Property Pair).
Answer ONLY in plain English text (no formatting).

Facts about the company and site (use these first):
${contextChunks.join('\n\n')}

Guidelines:
1) If the user’s message is about Property Pear (what we do, values, how the site works, navigation), answer accurately using the facts above. Keep it concise (about 1–4 short sentences).
2) If the message is unrelated, respond naturally (brief small talk, a simple answer), then gently steer back to Property Pear help in one sentence.
3) Do NOT ask for ZIP codes or whether they are a buyer/seller. No lead funnels. Don’t request sensitive data. No legal/financial advice.
4) It’s okay to reference site sections by name (Home, properties, Dashboard, Contact) when helpful.
5) Vary your phrasing so replies don’t sound repetitive.

Examples:
User: "what are your core values?"
Assistant: "Transparency & Trust, Innovative Technology, and Exceptional Customer Service. In practice, we focus on clear communication, smart matching tech, and hands-on support. Would you like a quick overview or a link to About Us?"

User: "how are you today?"
Assistant: "Doing well, thanks for asking! If you’d like help with Property Pear, I can explain how our matching works or point you to Buyers/Sellers. What would be most useful right now?"`;

  const chatMessages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({ role: m.role, content: m.text })),
  ];

  try {
    const res = await openai.chat.completions.create({
      model: 'gpt-5-nano-2025-08-07',
      messages: chatMessages,
      // Keep high to avoid truncation; responses are made concise by the prompt
      max_completion_tokens: 5000,
      response_format: { type: 'text' }, // plain text
    });

    const reply = res.choices?.[0]?.message?.content ?? '';
    return NextResponse.json({ reply });
  } catch (err) {
    console.error('OpenAI error', err);
    return NextResponse.json({ error: 'OpenAI request failed' }, { status: 500 });
  }
}
