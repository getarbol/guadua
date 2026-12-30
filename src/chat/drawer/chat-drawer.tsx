import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { iconButton } from '../../components/recipes';
import { Tip } from '../../components/tip/tip';
import { useShortcut } from '../../hooks/use-shortcut';
import { ChatFace, useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';

/**
 * The assistant's bar over a narrow conversation: its face, what is open, the product's buttons and the one that closes
 * it. `ChatDrawer` wears it; it goes alone in a frame the product already has, such as a docked panel.
 *
 * @example
 * <ChatPanel title={open?.title} actions={<NewChat />} onClose={close}>
 *   <ChatThread place="narrow" … />
 * </ChatPanel>
 */
export function ChatPanel({
  title,
  actions,
  onClose,
  children,
  labels,
}: {
  /** The heading. Default the assistant's name. */
  title?: ReactNode;
  /** Buttons before the one that closes it (a new conversation, the assistant's page). */
  actions?: ReactNode;
  onClose: () => void;
  /** The conversation. */
  children: ReactNode;
  /** The bar's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  return (
    <>
      <header
        data-chat-bar
        className="flex h-14 shrink-0 items-center gap-1 ps-4 pe-2 shadow-[inset_0_-1px_0_var(--color-hairline)]"
      >
        <ChatFace className="size-6" />
        <h2 className="text-ink ms-1.5 min-w-0 flex-1 truncate text-[15px] font-medium">
          {title ?? words.assistant}
        </h2>
        {actions}
        <Tip label={words.closeChat} side="bottom">
          <Button aria-label={words.closeChat} className={iconButton} onClick={onClose}>
            <Icon name="x" size={18} />
          </Button>
        </Tip>
      </header>
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
    </>
  );
}

/**
 * The assistant docked at the right of any screen of a product: a column that slides in over the page's edge, the whole
 * height, without a backdrop, so the work beside it stays in reach (it is not a modal: focus is not trapped). On a
 * phone it is the whole screen. Esc closes it. Inside goes a narrow thread (`<ChatThread place="narrow" />`).
 *
 * @example
 * <ChatButton open={open} onOpenChange={setOpen} />
 * <ChatDrawer open={open} onOpenChange={setOpen} title="Arbi">
 *   <ChatThread place="narrow" … />
 * </ChatDrawer>
 */
export function ChatDrawer({
  open,
  onOpenChange,
  bare = false,
  children,
  labels,
  ...bar
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The column's heading. Default the assistant's name. */
  title?: ReactNode;
  /** Buttons in its header, before the one that closes it (a new conversation, the assistant's page). */
  actions?: ReactNode;
  /** What goes inside brings its own bar, as `AssistantPanel` does. Default false. */
  bare?: boolean;
  /** The conversation. */
  children: ReactNode;
  /** The drawer's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  useShortcut(
    'escape',
    () => {
      onOpenChange(false);
    },
    { when: () => open }
  );
  return (
    <aside
      aria-label={words.assistant}
      inert={!open}
      className={`raised ease-brand fixed inset-y-0 right-0 z-40 flex w-full flex-col bg-white shadow-[inset_1px_0_0_var(--color-hairline),var(--shadow-dialog)] transition-[translate,opacity] duration-400 motion-reduce:transition-none sm:w-[420px] ${
        open ? '' : 'pointer-events-none translate-x-full opacity-0'
      }`}
    >
      {bare ? (
        children
      ) : (
        <ChatPanel
          {...bar}
          onClose={() => {
            onOpenChange(false);
          }}
          labels={labels}
        >
          {children}
        </ChatPanel>
      )}
    </aside>
  );
}

/**
 * The button that opens the docked assistant (`ChatDrawer`): the assistant's face in a round button at the bottom right
 * of the screen, out of the way of the page's own actions. It steps aside while the drawer is open. ⌘J (Ctrl J
 * elsewhere) opens and closes it from anywhere.
 *
 * @example
 * <ChatButton open={open} onOpenChange={setOpen} />
 */
export function ChatButton({
  open,
  onOpenChange,
  labels,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The button's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  useShortcut('mod+j', (event) => {
    event.preventDefault();
    onOpenChange(!open);
  });
  return (
    <Button
      aria-label={words.openChat}
      title={words.openChat}
      aria-expanded={open}
      onClick={() => {
        onOpenChange(true);
      }}
      className={`shadow-lift ease-brand fixed right-5 bottom-[max(20px,env(safe-area-inset-bottom))] z-30 grid size-14 place-items-center rounded-full bg-white transition-[scale,opacity] duration-250 hover:scale-[1.04] motion-reduce:transition-none ${
        open ? 'pointer-events-none scale-90 opacity-0' : ''
      }`}
    >
      <ChatFace alive className="size-9" />
    </Button>
  );
}
