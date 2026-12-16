import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { DrawerBackdrop, DrawerPanel, DrawerRoot } from '../../components/drawer/drawer';
import { Icon } from '../../components/icon/icon';
import { iconButton } from '../../components/recipes';
import { Skeleton } from '../../components/skeleton/skeleton';
import { useShortcut } from '../../hooks/use-shortcut';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import { ALL_ANSWERS, ChatSideContext } from './chat-side';

function readFolded(key: string | undefined): boolean {
  if (!key) {
    return false;
  }
  try {
    return window.localStorage.getItem(key) === 'folded';
  } catch {
    return false;
  }
}

function writeFolded(key: string | undefined, folded: boolean) {
  if (!key) {
    return;
  }
  try {
    window.localStorage.setItem(key, folded ? 'folded' : 'open');
  } catch {
    // A browser that keeps nothing (a private window) folds it for this visit only.
  }
}

/**
 * The assistant's own page: the history in a column that folds away (a drawer on a phone), the conversation in the
 * middle under a header with its title, and the side panel with an answer's sources and steps beside it on a wide
 * screen. The header opens the panel on the whole conversation, saves it as a file and starts a new one (⌘⇧O).
 *
 * The thread inside (`ChatThread`) draws its side panel here, through the page's slot. The panel closes when
 * `conversationKey` changes.
 *
 * @example
 * <ChatLayout
 *   history={(close) => <ConversationList … onNavigate={close} />}
 *   title={open?.title}
 *   conversationKey={conversationId}
 *   onNew={startNew}
 *   onDownload={() => downloadTranscript(title, chat.transcript)}
 *   foldKey="folium.arbi.history"
 * >
 *   <ChatThread place="page" … />
 * </ChatLayout>
 */
export function ChatLayout({
  history,
  title,
  conversationKey,
  onNew,
  onDownload,
  actions,
  foldKey,
  height = 'h-dvh',
  children,
  labels,
}: {
  /** The history column, given what closes the phone's drawer when a row is followed. */
  history: (close?: () => void) => ReactNode;
  /** The open conversation's title; null while it is being written, undefined for a new conversation. */
  title?: string | null | undefined;
  /** The open conversation, or undefined for a new one: the panel and its button belong to an open one. */
  conversationKey?: string | undefined;
  /** Starts a new conversation; without it, the header offers none. */
  onNew?: (() => void) | undefined;
  /** Saves the conversation as a file (`downloadTranscript`); without it, the header offers none. */
  onDownload?: (() => void) | undefined;
  /** More buttons in the header, after the product's own. */
  actions?: ReactNode;
  /** Where the history's fold is remembered in the browser. Without it, it opens on every visit. */
  foldKey?: string | undefined;
  /** The page's height, as a class. Default the whole screen (`h-dvh`). */
  height?: string;
  /** The conversation (`ChatThread`). */
  children: ReactNode;
  /** The page's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  const [drawer, setDrawer] = useState(false);
  const [folded, setFolded] = useState(() => readFolded(foldKey));
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const [panelFor, setPanelFor] = useState<string | null>(null);
  const [panelConversation, setPanelConversation] = useState(conversationKey);
  // Another conversation closes the panel: what it showed belonged to the one before.
  if (panelConversation !== conversationKey) {
    setPanelConversation(conversationKey);
    setPanelFor(null);
  }
  const panelOpen = panelFor !== null;
  const side = useMemo(() => ({ slot, panelFor, setPanelFor }), [slot, panelFor]);
  const startNew = () => {
    setDrawer(false);
    onNew?.();
  };
  useShortcut('mod+shift+o', (event) => {
    if (!onNew) {
      return;
    }
    event.preventDefault();
    startNew();
  });
  const toggleHistory = () => {
    const next = !folded;
    setFolded(next);
    writeFolded(foldKey, next);
  };
  const historyLabel = folded ? words.showHistory : words.hideHistory;
  let heading: ReactNode = (
    <span key={title ?? ''} className="motion-safe:animate-field-note block truncate">
      {title ?? (conversationKey ? words.untitled : words.newConversation)}
    </span>
  );
  if (title === null) {
    heading = <Skeleton width={192} height={14} />;
  }
  return (
    <ChatSideContext value={side}>
      <div className={`relative flex overflow-x-clip bg-white ${height}`}>
        <aside
          aria-label={words.history}
          inert={folded}
          className={`bg-paper/55 ease-brand hidden shrink-0 overflow-hidden shadow-[inset_-1px_0_0_var(--color-hairline)] transition-[width] duration-250 motion-reduce:transition-none lg:block ${
            folded ? 'w-0' : 'w-[284px]'
          }`}
        >
          <div className="h-full w-[284px]">{history()}</div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* With «Fuentes y pasos» open the bar shrinks to 48 px and its title to 14 px, leaving the room to the
          answers. The panel's own bar beside it (`StepsPanel`, `compact`) shrinks from the same 64 px at the same
          pace, so their hairlines are one line on every frame, not only once both have settled. */}
          <header
            data-chat-bar
            className={`ease-brand flex shrink-0 items-center gap-1 px-3 shadow-[inset_0_-1px_0_var(--color-hairline)] transition-[height,padding] duration-250 motion-reduce:transition-none lg:px-8 ${
              panelOpen ? 'h-12 lg:px-5' : 'h-14 lg:h-16'
            }`}
          >
            <Button
              className={`${iconButton} lg:hidden`}
              aria-label={words.history}
              onClick={() => {
                setDrawer(true);
              }}
            >
              <Icon name="panel-left" size={18} />
            </Button>
            <Button
              className={`${iconButton} max-lg:hidden`}
              aria-label={historyLabel}
              aria-expanded={!folded}
              title={historyLabel}
              onClick={toggleHistory}
            >
              <Icon name="panel-left" size={18} />
            </Button>
            <div
              className={`text-ink-2 ease-brand min-w-0 flex-1 truncate transition-[font-size] duration-250 motion-reduce:transition-none ${
                panelOpen ? 'text-[14px]' : 'text-[15px]'
              }`}
            >
              {heading}
            </div>
            {conversationKey && (
              <Button
                className={`${iconButton} ${panelOpen ? 'bg-ghost text-ink' : ''}`}
                aria-label={words.panelOpen}
                aria-expanded={panelOpen}
                title={words.panelOpen}
                onClick={() => {
                  setPanelFor(panelOpen ? null : ALL_ANSWERS);
                }}
              >
                {/* Not a mirror of the history's panel: what opens here is the list of what the assistant did. */}
                <Icon name="list-checks" size={18} />
              </Button>
            )}
            {conversationKey && onDownload && (
              <Button
                className={iconButton}
                aria-label={words.download}
                title={words.download}
                onClick={onDownload}
              >
                <Icon name="download" size={18} />
              </Button>
            )}
            {conversationKey && onNew && (
              <Button
                className={`${iconButton} ${folded ? '' : 'lg:hidden'}`}
                aria-label={words.newConversation}
                title={words.newConversation}
                onClick={startNew}
              >
                <Icon name="square-pen" size={18} />
              </Button>
            )}
            {actions}
          </header>
          {children}
        </div>

        <DrawerRoot open={drawer} onOpenChange={setDrawer} side="left">
          <DrawerBackdrop className="bg-ink/40 inset-0 lg:hidden" />
          <DrawerPanel
            aria-label={words.history}
            className="bg-paper mr-auto h-full w-[min(320px,86%)] lg:hidden"
          >
            {history(() => {
              setDrawer(false);
            })}
          </DrawerPanel>
        </DrawerRoot>
        <div ref={setSlot} className="contents" />
      </div>
    </ChatSideContext>
  );
}

/**
 * Saves a conversation as a Markdown file named after its title: what the page's download button does.
 *
 * @example
 * downloadTranscript(conversation.title ?? 'Arbi', chat.transcript);
 */
export function downloadTranscript(title: string, text: string, fallbackName = 'chat') {
  const name =
    title
      .replaceAll(/[^\p{L}\p{N} _-]/gu, '')
      .trim()
      .slice(0, 80) || fallbackName;
  const url = URL.createObjectURL(
    new Blob([`# ${title}\n\n${text}\n`], { type: 'text/markdown;charset=utf-8' })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}.md`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * The conversation as plain text, question by question: what `downloadTranscript` saves.
 *
 * @example
 * downloadTranscript(title, transcriptOf(chat.messages, { user: 'Tú', assistant: 'Arbi' }));
 */
export function transcriptOf(
  messages: readonly { role: 'user' | 'assistant'; text: string }[],
  names: { user: string; assistant: string }
): string {
  return messages
    .filter((message) => message.text.trim())
    .map((message) => `**${message.role === 'user' ? names.user : names.assistant}:** ${message.text.trim()}`)
    .join('\n\n');
}
