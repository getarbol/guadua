import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { chip } from '../../components/recipes';
import { turnCharts } from '../chart/turn-charts';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import { ChatChartsReport } from '../report/chat-report';
import { useStepTitle } from '../steps/steps-panel';
import type { ChatTurn } from '../types';
import { ChatWorking } from '../working/chat-working';

/**
 * The questions the assistant expects next, under its latest answer: a tap asks one. A list of plain rows, quiet until
 * pointed at, so they never compete with the answer above them.
 *
 * @example
 * <ChatFollowUps questions={['¿Y en 2025?', '¿Qué cambió?']} onAsk={ask} />
 */
export function ChatFollowUps({
  questions,
  onAsk,
  disabled = false,
  labels,
}: {
  /** The questions, in the order the assistant offered them. */
  questions: readonly string[];
  /** Asks one of them. */
  onAsk: (question: string) => void;
  /** While the assistant cannot take a question. Default false. */
  disabled?: boolean;
  /** The block's words: `followUps`. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  if (questions.length === 0) {
    return null;
  }
  return (
    <section aria-label={words.followUps}>
      <h3 className="text-muted mb-1 text-[13px]">{words.followUps}</h3>
      <ul>
        {questions.map((question) => (
          <li key={question}>
            <Button
              disabled={disabled}
              className="group/follow hover:bg-paper text-ink-2 hover:text-ink -mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-2 text-start text-[14px] transition-colors disabled:opacity-50"
              onClick={() => {
                onAsk(question);
              }}
            >
              <Icon name="arrow-right" className="text-faint group-hover/follow:text-ink shrink-0" />
              <span className="min-w-0 flex-1">{question}</span>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * What an answer carries besides its text: while it is written, the step the assistant is on (which opens the side
 * panel); then its charts, the pages it points at and, under the latest answer, the questions it expects next.
 * `ChatAnswer` draws it from the message's `turn`; a product draws it itself only beside an answer of its own.
 *
 * @example
 * <ChatTurnDetails turn={message.turn} latest busy={false} onAsk={ask} onPanel={() => open(message.id)} />
 */
export function ChatTurnDetails({
  turn,
  latest,
  busy,
  onAsk,
  onPanel,
}: {
  turn: ChatTurn;
  /** The conversation's last answer: only it offers follow-ups and links. */
  latest: boolean;
  /** The assistant is writing the conversation's last answer. */
  busy: boolean;
  /** Asks a follow-up. Without it, none is offered. */
  onAsk?: ((question: string) => void) | undefined;
  /** Opens the side panel on this answer. */
  onPanel?: (() => void) | undefined;
}) {
  const { renderLink } = useChatSettings();
  const titleOf = useStepTitle();
  const working = busy && latest;
  const active = working ? turn.steps.findLast((step) => step.live) : undefined;
  const followUps = latest && !busy && onAsk ? turn.followUps : undefined;
  const links = latest && !busy ? turn.links : undefined;
  return (
    <>
      {active &&
        (onPanel ? (
          <Button
            onClick={onPanel}
            className="text-muted hover:text-ink-2 inline-flex h-7 items-center gap-1 text-[14px] transition-colors"
          >
            <ChatWorking label={titleOf(active)} />
            <Icon name="chevron-right" />
          </Button>
        ) : (
          <p className="text-muted flex h-7 items-center text-[14px]">
            <ChatWorking label={titleOf(active)} />
          </p>
        ))}
      <ChatChartsReport charts={turnCharts(turn)} />
      {links && links.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {links.map((link) => (
            <span key={link.href}>
              {renderLink({ href: link.href, className: chip, children: link.label })}
            </span>
          ))}
        </div>
      )}
      {followUps && onAsk && <ChatFollowUps questions={followUps} onAsk={onAsk} />}
    </>
  );
}
