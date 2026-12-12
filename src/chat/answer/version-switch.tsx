import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';

/**
 * «‹ 2 de 3 ›»: which attempt at an answer, or which version of a changed question, shows, and the way to the others.
 *
 * @example
 * <VersionSwitch index={1} total={3} onChoose={setShown} />
 */
export function VersionSwitch({
  index,
  total,
  onChoose,
  labels,
}: {
  /** The version shown, counted from 0. */
  index: number;
  total: number;
  onChoose: (index: number) => void;
  /** Its words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const words = useChatSettings(labels).labels;
  return (
    <span className="text-muted me-1 flex shrink-0 items-center text-[13px] whitespace-nowrap">
      <Button
        aria-label={words.previousVersion}
        disabled={index === 0}
        onClick={() => {
          onChoose(index - 1);
        }}
        className="enabled:hover:bg-ghost enabled:hover:text-ink-2 grid size-7 place-items-center rounded-md transition-colors disabled:opacity-30"
      >
        <Icon name="chevron-left" size={14} />
      </Button>
      <span aria-live="polite">{words.versionCount(index + 1, total)}</span>
      <Button
        aria-label={words.nextVersion}
        disabled={index === total - 1}
        onClick={() => {
          onChoose(index + 1);
        }}
        className="enabled:hover:bg-ghost enabled:hover:text-ink-2 grid size-7 place-items-center rounded-md transition-colors disabled:opacity-30"
      >
        <Icon name="chevron-right" size={14} />
      </Button>
    </span>
  );
}
