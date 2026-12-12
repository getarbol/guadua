import { AgoTime } from '../../components/ago-time/ago-time';
import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import type { ChatReminder } from '../types';

/**
 * The reminders the person asked the assistant for that came due, above the history: what to do, the ways to what it
 * is about (a record, the conversation it was asked in) and «listo» to dismiss it. Nothing shows when none is due.
 * A dismissed reminder leaves at once (the product drops it); one refused comes back, and `refused` says why.
 *
 * @example
 * <ChatReminders reminders={due} onDismiss={(id) => dismiss.mutate(id)} refused={dismiss.isError} />
 */
export function ChatReminders({
  reminders,
  onDismiss,
  refused = false,
  onNavigate,
  labels,
}: {
  /** The reminders due, oldest first. */
  reminders: readonly ChatReminder[];
  /** Marks one as done. */
  onDismiss: (id: string) => void;
  /** The last dismissal was refused. Default false. */
  refused?: boolean;
  /** A link was followed, so a phone's drawer can close. */
  onNavigate?: (() => void) | undefined;
  /** The block's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words, locale, renderLink } = useChatSettings(labels);
  if (reminders.length === 0) {
    return null;
  }
  return (
    <section aria-label={words.reminders} className="mb-4">
      <h2 className="text-faint mb-1 px-2.5 text-[12px]">{words.reminders}</h2>
      <ul>
        {reminders.map((reminder) => (
          <li
            key={reminder.id}
            className="group hover:bg-ghost relative flex items-start gap-2.5 rounded-[10px] py-2 pr-10 pl-2.5 transition-colors duration-150"
          >
            <span className="bg-amber-soft text-amber-ink mt-px grid size-5 shrink-0 place-items-center rounded-full">
              <Icon name="clock" size={12} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-ink line-clamp-2 text-[15px] leading-[1.35]">{reminder.text}</p>
              <p className="text-faint mt-0.5 flex min-w-0 items-center gap-1.5 text-[12px]">
                <span className="shrink-0 whitespace-nowrap">
                  <AgoTime at={Date.parse(reminder.dueAt)} locale={locale} />
                </span>
                {reminder.links?.map((link) => (
                  <span key={link.href} className="flex min-w-0 items-center gap-1.5">
                    <span aria-hidden="true">·</span>
                    {renderLink({
                      href: link.href,
                      onClick: onNavigate,
                      className: 'hover:text-ink truncate underline-offset-[3px] hover:underline',
                      children: link.label,
                    })}
                  </span>
                ))}
              </p>
            </div>
            <Button
              aria-label={words.reminderDone}
              className="text-muted hover:text-ink hover:bg-ghost-hover absolute top-1.5 right-1 grid size-8 place-items-center rounded-lg opacity-100 transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              onClick={() => {
                onDismiss(reminder.id);
              }}
            >
              <Icon name="check" size={16} />
            </Button>
          </li>
        ))}
      </ul>
      {refused && (
        <p role="alert" className="text-coral-ink px-2.5 pt-1 text-[13px]">
          {words.reminderFailed}
        </p>
      )}
    </section>
  );
}
