import type { ReactNode } from 'react';

/**
 * Visual weight of a {@link Badge}: colour never stands alone — the word names the state.
 * - `neutral`: draft / default
 * - `active`: work in progress
 * - `done`: finished / signed
 * - `pending`: waiting on someone (amber)
 * - `critical`: allergy, block, danger (coral)
 * - `ink`: strong emphasis without urgency
 */
export type Tone = 'neutral' | 'active' | 'done' | 'pending' | 'critical' | 'ink';

/**
 * A state in a word, led by a coloured dot. Use for a short status next to a title or in a row —
 * not for long sentences (prefer {@link Notice}).
 */
export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`ui-badge ui-badge--${tone}`}>{children}</span>;
}
