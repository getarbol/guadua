import type { ChatMessage } from '../types';

/**
 * The words a question starts with when it asks for the answer before it again. The assistant's instructions read it
 * as «answer that again»; the conversation never shows that question, and the answers it brings stand as versions of
 * the one before.
 */
export const RETRY_MARK = '[Reintentar]';

/** Two messages of one turn, read as one answer. */
function joinAnswers(first: ChatMessage, second: ChatMessage): ChatMessage {
  return {
    ...second,
    text: [first.text, second.text].filter(Boolean).join('\n\n'),
    thought: first.thought ?? second.thought,
    at: second.at ?? first.at,
  };
}

/**
 * The conversation as it reads: each retry's question left out, and its answer kept with the earlier ones in
 * `versions`. While a retry is under way (`retrying`), an empty version waits at the end.
 *
 * @example
 * const shown = withVersions(messages, sending?.text.startsWith(RETRY_MARK) ?? false);
 */
export function withVersions(
  messages: readonly ChatMessage[],
  retrying: boolean,
  mark: string = RETRY_MARK
): ChatMessage[] {
  const shown: ChatMessage[] = [];
  let state: 'none' | 'retry' | 'joining' = 'none';
  for (const message of messages) {
    if (message.role === 'user' && message.text.startsWith(mark)) {
      state = 'retry';
      continue;
    }
    if (message.role === 'user') {
      state = 'none';
      shown.push(message);
      continue;
    }
    // The answer to this question alone: one that got none has no versions, and an earlier question's stays as it is.
    const previousIndex = shown.length - 1;
    const previous = shown[previousIndex];
    if (state === 'none' || previous?.role !== 'assistant') {
      shown.push(message);
      continue;
    }
    const earlier = previous.versions ?? [previous];
    if (state === 'retry') {
      shown[previousIndex] = { ...message, versions: [...earlier, message] };
      state = 'joining';
      continue;
    }
    const joined = joinAnswers(earlier.at(-1) ?? previous, message);
    shown[previousIndex] = { ...joined, versions: [...earlier.slice(0, -1), joined] };
  }
  const lastIndex = shown.length - 1;
  const last = shown[lastIndex];
  if (retrying && last?.role === 'assistant') {
    const waiting: ChatMessage = { role: 'assistant', text: '' };
    shown[lastIndex] = { ...waiting, id: last.id, versions: [...(last.versions ?? [last]), waiting] };
  }
  return shown;
}
