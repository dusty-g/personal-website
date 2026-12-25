export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_HISTORY_LENGTH = 9;

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export function readConversation(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_HISTORY_LENGTH || value.length % 2 === 0) {
    return null;
  }
  const messages: ChatMessage[] = [];
  for (const [index, message] of value.entries()) {
    const role = index % 2 === 0 ? 'user' : 'assistant';
    if (message?.role !== role || typeof message.content !== 'string' ||
        !message.content.trim() || message.content.length > MAX_MESSAGE_LENGTH) {
      return null;
    }
    // Do not pass through extra client-supplied fields.
    messages.push({ role, content: message.content.trim() });
  }
  return messages;
}
