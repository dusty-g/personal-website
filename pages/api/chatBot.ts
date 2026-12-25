import type { NextApiRequest, NextApiResponse } from 'next';
import { MAX_MESSAGE_LENGTH, readConversation } from '../../utils/resumeChat';
import { RESUME_INSTRUCTIONS } from '../../utils/resumeFacts';

export const config = { api: { bodyParser: { sizeLimit: '64kb' } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to send a question.' });
  }

  const messages = readConversation(req.body?.messages);
  if (!messages) {
    return res.status(400).json({ error: 'Invalid conversation. Please start a new chat.' });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'The bot is temporarily unavailable.' });

    // The installed SDK predates Luna's reasoning_effort: none.
    const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const response = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        model: process.env.RESUME_BOT_MODEL || 'gpt-6-luna',
        messages: [{ role: 'system', content: RESUME_INSTRUCTIONS }, ...messages],
        max_completion_tokens: 400,
        reasoning_effort: 'none',
        store: false,
      }),
    });
    if (!response.ok) {
      console.error('Résumé Bot upstream error', { status: response.status, requestId: response.headers.get('x-request-id') });
      return res.status(503).json({ error: 'The bot is temporarily unavailable. Please try again.' });
    }
    const completion = await response.json();
    const content = completion?.choices?.[0]?.message?.content;
    const answer = typeof content === 'string' ? content.trim() : '';
    if (!answer) return res.status(502).json({ error: 'No answer came back. Please try again.' });
    return res.status(200).json({ role: 'assistant', content: answer.length <= MAX_MESSAGE_LENGTH
      ? answer : answer.slice(0, MAX_MESSAGE_LENGTH - 1).trimEnd() + '…' });
  } catch (error) {
    console.error('Résumé Bot completion failed', { type: error instanceof Error ? error.name : 'Unknown' });
    return res.status(503).json({ error: 'The bot is temporarily unavailable. Please try again.' });
  }
}
