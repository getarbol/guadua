import { useState } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { Switch } from '../../components/switch/switch';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import type { ChatLive, ChatSuggestion } from '../types';

/**
 * Live help, right above the field while something is recorded (a consultation, a call), and its switch, off until the
 * person turns it on. On, it shows what is being talked about, at most a few reminders of what has not been covered
 * yet, and questions a tap sends to the assistant; until the first look, and while it is off, the frequent questions.
 * The questions wrap in rows: a row that scrolls sideways under the field is easy to miss.
 *
 * Inside a bar marked `data-chat-bar` (the product's header, which carries the switch under «⋯»), its own switch row
 * hides when it has nothing to name.
 *
 * @example
 * <ChatLiveBar live={live} frequent={suggestions} started ready onAsk={ask} />
 */
export function ChatLiveBar({
  live,
  frequent,
  started,
  ready,
  onAsk,
  labels,
}: {
  /** What live help heard, and its switch. */
  live: ChatLive;
  /** The frequent questions, shown while nothing was heard. */
  frequent: readonly ChatSuggestion[];
  /** The conversation began: before it, the welcome already offers the frequent questions. */
  started: boolean;
  /** The assistant can take a question. */
  ready: boolean;
  /** Asks a question. */
  onAsk: (question: string) => void;
  /** The bar's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  const heard = live.on && live.questions.length > 0;
  let questions: { label: string; question: string }[] = [];
  if (heard) {
    questions = live.questions.map((question) => ({ label: question, question }));
  } else if (started) {
    questions = frequent
      .flatMap((item) => (item.question ? [{ label: item.label, question: item.question }] : []))
      .slice(0, 3);
  }
  // Closing the tips is for what they say now: a new key, such as one more datum to review, shows them again.
  const [closedTips, setClosedTips] = useState<string | null>(null);
  const tipsKey = live.tipsKey ?? live.tips.join('|');
  const tips = live.on && tipsKey !== closedTips ? live.tips : [];
  const listening = live.listening ?? true;
  const switchLabel = live.switchLabel ?? words.liveHelp;
  let label = questions.length > 0 ? words.frequent : '';
  if (live.on && listening) {
    label = live.topic ? words.about(live.topic) : words.listening;
  } else if (live.on) {
    // Nothing is heard here, and what the questions are about is the field's chip: the switch names them already.
    label = '';
  }
  return (
    <section aria-label={switchLabel} className="mb-2.5">
      <div className={`mb-1.5 flex items-center gap-3 px-1 ${label ? '' : 'in-[[data-chat-bar]]:hidden'}`}>
        <p className="text-faint flex min-w-0 flex-1 items-center gap-1.5 text-[12px] font-medium tracking-[0.14em] uppercase">
          {live.on && listening && (
            <span
              className="bg-bloom size-1.5 shrink-0 rounded-full motion-safe:animate-pulse"
              aria-hidden="true"
            />
          )}
          <span key={label} className="motion-safe:animate-field-note truncate">
            {label}
          </span>
        </p>
        <div className="text-muted flex shrink-0 items-center gap-2 text-[12px] select-none in-[[data-chat-bar]]:hidden">
          <span aria-hidden="true">{switchLabel}</span>
          <Switch small checked={live.on} onChange={live.onChange} label={switchLabel} />
        </div>
      </div>
      {tips.length > 0 && (
        <div key={tipsKey} className="motion-safe:animate-field-note mb-2 flex items-start gap-2 px-1">
          <ul className="min-w-0 flex-1 space-y-1">
            {tips.map((tip) => (
              <li key={tip} className="text-ink-2 flex items-start gap-2 text-[13px] leading-[1.4]">
                <Icon name="circle-dashed" className="text-bloom-deep mt-[2px] shrink-0" />
                {tip}
              </li>
            ))}
          </ul>
          <Button
            aria-label={words.hideTips}
            onClick={() => {
              setClosedTips(tipsKey);
            }}
            className="text-faint hover:text-ink hover:bg-ghost -mt-px grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-150"
          >
            <Icon name="x" size={12} />
          </Button>
        </div>
      )}
      {questions.length > 0 && (
        <div
          key={heard ? live.questions.join('|') : 'frequent'}
          className="motion-safe:animate-field-note flex flex-wrap gap-1.5 pb-1"
        >
          {questions.map((item) => (
            <Button
              key={item.label}
              disabled={!ready}
              onClick={() => {
                onAsk(item.question);
              }}
              className="steady-hit shadow-control text-ink-2 hover:text-ink hover:bg-paper ease-brand inline-flex h-8 max-w-full min-w-0 items-center rounded-full bg-white px-3 text-[13px] transition-[background-color,color,scale] duration-150 not-disabled:active:scale-[0.97] disabled:opacity-50"
            >
              <span className="truncate">{item.label}</span>
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}
