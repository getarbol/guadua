import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import type { IconName } from '../../components/icon/icon';
import { iconButton } from '../../components/recipes';
import { Tip } from '../../components/tip/tip';
import { useChatSettings } from '../chat-context';
import { ChatPanel } from '../drawer/chat-drawer';
import { AssistantChat } from './assistant-chat';
import type { AssistantChatProps } from './assistant-chat';
import { useAssistant } from './assistant-context';
import { AssistantHistory } from './assistant-page';
import type { AssistantHistoryProps } from './assistant-page';
import { useAssistantHistory } from './use-assistant-history';

/** The assistant beside a page: what its bar leads to, and everything its chat takes. */
export interface AssistantPanelProps
  extends Omit<AssistantChatProps, 'onGone' | 'onOpen' | 'place'>, Pick<AssistantHistoryProps, 'hrefOf'> {
  /** Shows a conversation here; without its id, the start of a new one. */
  onOpen: (conversationId: string | undefined) => void;
  /** Goes on with it in the assistant's own page. Without it, the bar offers no way there. */
  onExpand?: (() => void) | undefined;
  onClose: () => void;
}

/**
 * The assistant beside any page of the product: a conversation under a bar with its title, a new one, the history and
 * the way to the assistant's own page. It draws no frame: it goes in the product's docked panel or in a `ChatDrawer`
 * (`bare`), which say where it sits and when it is open. The conversation is the product's to keep, so it follows the
 * person from page to page.
 *
 * @example
 * <ChatDrawer bare open={open} onOpenChange={setOpen}>
 *   <AssistantPanel conversationId={id} onOpen={show} hrefOf={(each) => `/arbi/${each}`} onClose={close} />
 * </ChatDrawer>
 */
export function AssistantPanel({ hrefOf, onOpen, onExpand, onClose, ...chat }: AssistantPanelProps) {
  const { conversationId } = chat;
  const { labels } = useChatSettings();
  const { find } = useAssistantHistory();
  const admitted = useAdmitted();
  const [history, setHistory] = useState(false);
  // Asked for again before there is a conversation, a new one starts from nothing: a first question that failed goes.
  const [round, setRound] = useState(0);
  const startNew = () => {
    onOpen(undefined);
    setHistory(false);
    setRound(round + 1);
  };
  return (
    <ChatPanel
      title={find(conversationId)?.title}
      onClose={onClose}
      actions={
        admitted && (
          <>
            {onExpand && <BarButton icon="maximize-2" label={labels.openPage} onClick={onExpand} />}
            {/* The open history has its own «Nueva conversación»; one is enough on screen. It sits before the history's
            button, so hiding it never moves that button from under the pointer. */}
            {!history && <BarButton icon="square-pen" label={labels.newConversation} onClick={startNew} />}
            <BarButton
              icon="clock"
              label={labels.history}
              open={history}
              onClick={() => {
                setHistory(!history);
              }}
            />
          </>
        )
      }
    >
      {history && (
        <AssistantHistory
          activeId={conversationId}
          hrefOf={hrefOf}
          onOpen={(id) => {
            onOpen(id);
            setHistory(false);
          }}
          onNew={startNew}
          onLeave={startNew}
          onNavigate={() => {
            setHistory(false);
          }}
        />
      )}
      <div className={history ? 'hidden' : 'flex min-h-0 flex-1 flex-col'}>
        <AssistantChat key={round} {...chat} place="narrow" onOpen={onOpen} onGone={startNew} />
      </div>
    </ChatPanel>
  );
}

/** Whether the chat is open to the person: the bar leads nowhere while their permission is asked for. */
function useAdmitted() {
  const { assistant, person } = useAssistant();
  const asks = assistant.consents === true;
  const consent = useQuery({ ...assistant.consent(person), enabled: asks });
  return !asks || consent.data?.granted === true || consent.data?.needed === false;
}

function BarButton({
  icon,
  label,
  open,
  onClick,
}: {
  icon: IconName;
  label: string;
  /** What it opens is open. */
  open?: boolean;
  onClick: () => void;
}) {
  return (
    <Tip label={label} side="bottom">
      <Button aria-label={label} aria-expanded={open} className={iconButton} onClick={onClick}>
        <Icon name={icon} size={18} />
      </Button>
    </Tip>
  );
}
