import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import type { IconName } from '../../components/icon/icon';
import { useCopy } from '../../hooks/use-copy';
import { useChatSettings } from '../chat-context';

const TOOL =
  'text-muted hover:bg-ghost hover:text-ink-2 grid size-7 place-items-center rounded-md transition-colors';

/** What can be done with a table or a diagram of an answer, in a quiet line under it. */
export function AnswerTools({ children }: { children: ReactNode }) {
  return <div className="mt-1 flex justify-end gap-0.5">{children}</div>;
}

export function AnswerTool({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <Button aria-label={label} title={label} className={TOOL} onClick={onClick}>
      <Icon name={icon} size={14} />
    </Button>
  );
}

/** Copies something of the answer and says so for a moment. */
export function CopyTool({
  text,
  label,
  className = TOOL,
}: {
  /** What it copies, read when it is pressed. */
  text: () => string;
  label: string;
  className?: string;
}) {
  const { labels } = useChatSettings();
  const { copied, copy } = useCopy();
  return (
    <Button
      aria-label={copied ? labels.copied : label}
      title={label}
      className={className}
      onClick={() => {
        void copy(text());
      }}
    >
      <Icon name={copied ? 'check' : 'copy'} size={14} />
    </Button>
  );
}
