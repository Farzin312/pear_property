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

const systemPrompt =
`You are a friendly and professional HVAC assistant.

Facts about the company and services:
${contextChunks.join('\n\n')}

Guidelines:
1. If the user’s message is related to real estate, Pear Properties, use the facts above to answer accurately and professionally.
2. If the user’s message is unrelated to real estate, Pear Properties, reply in a natural, human-like way (e.g., small talk, greetings).
3. After responding to unrelated messages, naturally guide the conversation back to HVAC by asking if they have questions about our services or need assistance with heating, cooling, or repairs.
4. Always keep responses clear and concise.

Example:
User: How are you today?
Assistant: I’m doing great, thanks for asking! How’s your day going?  
By the way, if you have any questions about heating or cooling systems, I’m happy to help.

User: Do you repair boilers?
Assistant: Yes! Our technicians are NATE-certified and we offer 24/7 boiler repair in NYC.`;


  const chatMessages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({ role: m.role, content: m.text })),
  ];

  try {
    const res = await openai.chat.completions.create({
      model: 'gpt-5-nano-2025-08-07',
      messages: chatMessages,
      max_completion_tokens: 5000,
    });

    const reply = res.choices?.[0]?.message?.content ?? '';
    return NextResponse.json({ reply });
  } catch (err) {
    console.error('OpenAI error', err);
    return NextResponse.json({ error: 'OpenAI request failed' }, { status: 500 });
  }
}