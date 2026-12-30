import { useId, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import {
  MenuContent,
  MenuItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '../../components/action-menu/action-menu';
import { BulkBar } from '../../components/bulk-bar/bulk-bar';
import { Button } from '../../components/button/button';
import {
  CollapsiblePanel,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '../../components/collapsible/collapsible';
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';
import { EmptyState } from '../../components/empty-state/empty-state';
import { Icon } from '../../components/icon/icon';
import { InlineInput } from '../../components/inline-input/inline-input';
import { Modal } from '../../components/modal/modal';
import { MoreRows } from '../../components/more-rows/more-rows';
import { NO_AUTOFILL } from '../../components/no-autofill';
import { button } from '../../components/recipes';
import { Skeleton } from '../../components/skeleton/skeleton';
import { say } from '../../components/toast/toast';
import { FormProblem, useAppForm } from '../../form/form';
import { groupByAge } from '../../format/groups';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import type { ChatConversation } from '../types';
import { ChatHistorySkeleton } from '../working/chat-working';

const DAY = 24 * 60 * 60 * 1000;

/** How many conversations the list draws at first and adds each time the end comes into view. */
const PAGE = 50;

/** How long what was just archived or deleted is said, with the way back when there is one. */
const UNDO_MS = 5000;

/** Which conversations a deletion takes: some, or all of them. */
export type ConversationDeletion = { ids: readonly string[] } | { all: true };

/** The history as drawn: the search's matches or the active ones, the pinned ones apart, and the page drawn so far. */
function arrangeHistory(
  conversations: readonly ChatConversation[],
  query: string,
  drawn: number,
  titleOf: (conversation: ChatConversation) => string
) {
  const searched = query.trim().toLocaleLowerCase('es');
  const active = conversations.filter((conversation) => !conversation.archivedAt);
  const archivedList = conversations.filter((conversation) => conversation.archivedAt);
  if (searched) {
    // A search finds archived conversations too: archiving takes them out of the list, not out of reach.
    const matching = conversations.filter((conversation) =>
      titleOf(conversation).toLocaleLowerCase('es').includes(searched)
    );
    return {
      searched,
      active,
      archivedList,
      matching,
      pinnedList: [],
      unpinned: matching,
      shown: matching.slice(0, drawn),
    };
  }
  const pinnedList = active
    .filter((conversation) => conversation.pinnedAt)
    .toSorted((a, b) => Date.parse(b.pinnedAt ?? '') - Date.parse(a.pinnedAt ?? ''));
  const unpinned = active.filter((conversation) => !conversation.pinnedAt);
  return {
    searched,
    active,
    archivedList,
    matching: active,
    pinnedList,
    unpinned,
    shown: unpinned.slice(0, drawn),
  };
}

/**
 * The history of conversations with the assistant: a button for a new one, a search that finds archived ones too, the
 * pinned ones on top and the rest by age («Hoy», «Ayer»…), drawn fifty at a time. Each row opens its conversation
 * (`hrefOf`, through the product's router; `onOpen` where it opens in place) and has a menu to pin, rename, archive or delete it; «⋯» beside the search
 * selects several at once or opens the history's settings (archive old ones, delete everything).
 *
 * Archiving and pinning move the list at once and say so, with a way back; a refusal is said in the same place.
 * Deleting waits for the product's answer and asks first, with `data-agent-confirm` on the button that confirms.
 *
 * @example
 * <ConversationList conversations={list} activeId={id} hrefOf={(c) => `/arbi?c=${c.id}`} onNew={start} … />
 */
export function ConversationList({
  conversations,
  activeId,
  hrefOf,
  onOpen,
  onNew,
  creating = false,
  naming,
  loading = false,
  failed = false,
  onRetry,
  onPin,
  onArchive,
  onRename,
  onDelete,
  showArchived,
  onShowArchived,
  onNavigate,
  before,
  labels,
}: {
  /** Every conversation, archived ones included, most recent first. */
  conversations: readonly ChatConversation[];
  /** The conversation open now. A conversation whose `family` holds it is open too. */
  activeId?: string | undefined;
  /** Where a conversation opens. */
  hrefOf: (conversation: ChatConversation) => string;
  /** Opens one here, as a docked panel does, instead of going to its address. */
  onOpen?: ((conversation: ChatConversation) => void) | undefined;
  /** Starts a new conversation. */
  onNew: () => void;
  /** A new conversation is being made. Default false. */
  creating?: boolean;
  /** The conversation whose title is still being written: its row waits. */
  naming?: string | undefined;
  loading?: boolean;
  failed?: boolean;
  /** Loads the history again after it failed. */
  onRetry?: (() => void) | undefined;
  /** Pins or unpins one; resolves whether it was done. */
  onPin: (id: string, pinned: boolean) => Promise<boolean>;
  /** Archives or brings back some; resolves whether it was done. */
  onArchive: (ids: readonly string[], archived: boolean) => Promise<boolean>;
  /** Renames one; resolves whether it was done. */
  onRename: (id: string, title: string) => Promise<boolean>;
  /** Deletes some or all; resolves how many went, or null when refused. The product leaves a deleted open one. */
  onDelete: (target: ConversationDeletion) => Promise<number | null>;
  /** The archived ones are open. Default the list's own. */
  showArchived?: boolean | undefined;
  onShowArchived?: ((open: boolean) => void) | undefined;
  /** A row was followed, so a phone's drawer can close. */
  onNavigate?: (() => void) | undefined;
  /** What sits above the history, such as the reminders. */
  before?: ReactNode;
  /** The list's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  const [query, setQuery] = useState('');
  const [renaming, setRenaming] = useState<ChatConversation | null>(null);
  const [deleting, setDeleting] = useState<ChatConversation | null>(null);
  const [ownArchived, setOwnArchived] = useState(false);
  const archivedOpen = showArchived ?? ownArchived;
  const setArchivedOpen = onShowArchived ?? setOwnArchived;
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState<string[] | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [deleteRefused, setDeleteRefused] = useState(false);
  const [drawn, setDrawn] = useState(PAGE);
  const searchId = useId();
  const titleOf = (conversation: ChatConversation) => conversation.title ?? words.untitled;
  const tell = (text: string, restore: (() => void) | null) => {
    say(text, {
      duration: UNDO_MS,
      closeLabel: words.close,
      ...(restore ? { action: { label: words.undo, onClick: restore } } : {}),
    });
  };
  const unlessRefused = async (done: Promise<boolean>, refusal: string) => {
    const reached = await done.catch(() => false);
    if (!reached) {
      tell(refusal, null);
    }
  };
  const { searched, active, archivedList, matching, pinnedList, unpinned, shown } = arrangeHistory(
    conversations,
    query,
    drawn,
    titleOf
  );
  const groups = groupByAge(shown, (conversation) => conversation.updatedAt, {
    labels: {
      today: words.today,
      yesterday: words.yesterday,
      week: words.week,
      month: words.month,
      older: words.older,
    },
  });
  const isActive = (conversation: ChatConversation) =>
    conversation.id === activeId || Boolean(activeId && conversation.family?.includes(activeId));

  const togglePin = (conversation: ChatConversation) => {
    void unlessRefused(
      onPin(conversation.id, !conversation.pinnedAt),
      conversation.pinnedAt ? words.unpinFailed : words.pinFailed
    );
  };
  const unarchive = (ids: readonly string[]) => {
    void unlessRefused(onArchive(ids, false), words.unarchiveFailed);
  };
  const archive = (ids: readonly string[]) => {
    if (ids.length === 0) {
      return;
    }
    void unlessRefused(onArchive(ids, true), words.archiveFailed);
    tell(ids.length === 1 ? words.archivedOne : words.archivedMany(ids.length), () => {
      unarchive(ids);
    });
  };
  const remove = async (target: ConversationDeletion) => {
    setBulkDeleting(true);
    setDeleteRefused(false);
    const count = await onDelete(target).catch(() => null);
    setBulkDeleting(false);
    if (count === null) {
      setDeleteRefused(true);
      return false;
    }
    tell(count === 1 ? words.deletedOne : words.deletedMany(count), null);
    return true;
  };
  const stopSelecting = () => {
    setSelecting(false);
    setPicked(new Set());
  };
  const deletePicked = async () => {
    if (!confirmingDelete) {
      return;
    }
    const done = await remove({ ids: confirmingDelete });
    if (done) {
      setConfirmingDelete(null);
      stopSelecting();
    }
  };
  const deleteOne = async () => {
    if (!deleting) {
      return;
    }
    const done = await remove({ ids: [deleting.id] });
    if (done) {
      setDeleting(null);
    }
  };
  const toggle = (id: string) => {
    const next = new Set(picked);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setPicked(next);
  };
  const row = (conversation: ChatConversation, place: 'pinned' | 'listed' | 'archived') => (
    <ConversationRow
      key={conversation.id}
      title={titleOf(conversation)}
      href={hrefOf(conversation)}
      onOpen={
        onOpen &&
        (() => {
          onOpen(conversation);
        })
      }
      active={place === 'archived' ? conversation.id === activeId : isActive(conversation)}
      naming={conversation.id === naming || conversation.title === null}
      pinned={place === 'pinned'}
      archived={place === 'archived'}
      selecting={place !== 'archived' && selecting}
      picked={picked.has(conversation.id)}
      onPick={() => {
        toggle(conversation.id);
      }}
      onNavigate={onNavigate}
      onRename={() => {
        setRenaming(conversation);
      }}
      onPin={() => {
        togglePin(conversation);
      }}
      onArchive={() => {
        if (place === 'archived') {
          unarchive([conversation.id]);
          return;
        }
        archive([conversation.id]);
      }}
      onDelete={() => {
        setDeleting(conversation);
      }}
      labels={words}
    />
  );

  return (
    // 12 px above the 40 px button put its middle at 32 px, the middle of the conversation's 64 px bar beside it and of
    // the sidebar's top row: the top of the assistant's page reads as one line.
    <div className="relative flex h-full min-h-0 flex-col px-3 pt-3 pb-3">
      <Button className={button({ tone: 'ink', wide: true })} disabled={creating} onClick={onNew}>
        <Icon name="square-pen" />
        {words.newConversation}
      </Button>
      <label
        htmlFor={searchId}
        className="shadow-control focus-within:shadow-control-focus text-faint mt-3 flex h-10 items-center gap-2 rounded-xl bg-white pr-1 pl-3 transition-shadow"
      >
        <Icon name="search" />
        <span className="sr-only">{words.search}</span>
        <InlineInput
          {...NO_AUTOFILL}
          id={searchId}
          type="search"
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            setDrawn(PAGE);
          }}
          placeholder={words.searchCount(active.length)}
          className="text-ink placeholder:text-faint min-w-0 flex-1 bg-transparent text-[15px] outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <MenuRoot
          onAction={(value) => {
            if (value === 'select') {
              setSelecting(true);
              return;
            }
            setSettingsOpen(true);
          }}
        >
          <MenuTrigger
            aria-label={words.historyMore}
            className={`text-muted hover:text-ink hover:bg-ghost-hover data-open:bg-ghost-hover -mr-0.5 grid size-8 shrink-0 place-items-center rounded-lg transition-colors ${selecting ? 'bg-ghost-hover text-ink' : ''}`}
          >
            <Icon name="ellipsis" size={16} />
          </MenuTrigger>
          <MenuContent align="end" className="min-w-[200px]">
            <MenuItem value="select">
              <Icon name="list-checks" />
              {words.select}
            </MenuItem>
            <MenuItem value="settings">
              <Icon name="settings" />
              {words.settings}
            </MenuItem>
          </MenuContent>
        </MenuRoot>
      </label>

      <HistoryNav
        before={selecting ? null : before}
        loading={loading}
        failed={failed}
        onRetry={onRetry}
        searched={searched !== ''}
        pinned={pinnedList}
        groups={groups}
        shown={shown.length}
        total={unpinned.length}
        onMore={() => {
          setDrawn((count) => count + PAGE);
        }}
        archived={archivedList}
        archivedOpen={archivedOpen}
        onArchivedOpen={setArchivedOpen}
        row={row}
        labels={words}
      />

      <BulkBar
        open={selecting}
        count={picked.size}
        actions={[
          {
            label: words.all,
            needsSelection: false,
            onClick: () => {
              setPicked(new Set(matching.map((conversation) => conversation.id)));
            },
          },
          {
            label: words.archive,
            onClick: () => {
              archive([...picked]);
              stopSelecting();
            },
          },
          {
            label: words.delete,
            tone: 'danger',
            onClick: () => {
              setConfirmingDelete([...picked]);
            },
          },
        ]}
        onClose={stopSelecting}
        labels={{ close: words.cancel }}
      />

      <HistorySettings
        open={settingsOpen}
        active={active.length}
        archivedCount={archivedList.length}
        onClose={() => {
          setSettingsOpen(false);
        }}
        // Pinned conversations stay where they are.
        onArchiveOld={() => {
          const old = active.filter(
            (conversation) =>
              !conversation.pinnedAt && Date.now() - Date.parse(conversation.updatedAt) > 30 * DAY
          );
          archive(old.map((conversation) => conversation.id));
          setSettingsOpen(false);
        }}
        onArchiveAll={() => {
          archive(
            active.filter((conversation) => !conversation.pinnedAt).map((conversation) => conversation.id)
          );
          setSettingsOpen(false);
        }}
        deleting={bulkDeleting}
        deleteFailed={deleteRefused}
        onDeleteAll={async () => {
          const done = await remove({ all: true });
          if (done) {
            setSettingsOpen(false);
          }
          return done;
        }}
        labels={words}
      />
      <ConfirmDialog
        open={confirmingDelete !== null}
        title={words.deleteSomeTitle(confirmingDelete?.length ?? 0)}
        description={deleteRefused ? words.deleteFailed : words.deleteSomeBody}
        confirmLabel={words.delete}
        agentConfirm={words.deleteSomeAgent}
        cancelLabel={words.cancel}
        danger
        busy={bulkDeleting}
        onCancel={() => {
          setDeleteRefused(false);
          setConfirmingDelete(null);
        }}
        onConfirm={() => void deletePicked()}
      />
      <RenameDialog
        key={renaming?.id ?? 'closed'}
        conversation={renaming}
        onRename={onRename}
        onClose={() => {
          setRenaming(null);
        }}
        labels={words}
      />
      <ConfirmDialog
        open={deleting !== null}
        title={words.deleteTitle}
        description={deleteRefused ? words.deleteFailed : words.deleteBody(deleting ? titleOf(deleting) : '')}
        confirmLabel={words.delete}
        agentConfirm={words.deleteAgent}
        cancelLabel={words.cancel}
        danger
        busy={bulkDeleting}
        onCancel={() => {
          setDeleteRefused(false);
          setDeleting(null);
        }}
        onConfirm={() => void deleteOne()}
      />
    </div>
  );
}

/** The rows of the history: the pinned ones, the rest by age, the way to more, and the archived ones folded. */
function HistoryNav({
  before,
  loading,
  failed,
  onRetry,
  searched,
  pinned,
  groups,
  shown,
  total,
  onMore,
  archived,
  archivedOpen,
  onArchivedOpen,
  row,
  labels: words,
}: {
  before: ReactNode;
  loading: boolean;
  failed: boolean;
  onRetry: (() => void) | undefined;
  /** A search is on: its matches have no pinned or archived part. */
  searched: boolean;
  pinned: readonly ChatConversation[];
  groups: readonly { span: string; label: string; items: readonly ChatConversation[] }[];
  shown: number;
  total: number;
  onMore: () => void;
  archived: readonly ChatConversation[];
  archivedOpen: boolean;
  onArchivedOpen: (open: boolean) => void;
  row: (conversation: ChatConversation, place: 'pinned' | 'listed' | 'archived') => ReactElement;
  labels: ChatLabels;
}) {
  return (
    <nav aria-label={words.history} className="-mx-1 mt-5 min-h-0 flex-1 overflow-y-auto px-1 pb-16">
      {before}
      {loading && <ChatHistorySkeleton />}
      {failed && (
        <EmptyState
          compact
          tone="error"
          icon="circle-alert"
          title={words.historyUnavailable}
          actions={
            onRetry && (
              <Button className={button({ tone: 'ink', size: 'sm' })} onClick={onRetry}>
                {words.retry}
              </Button>
            )
          }
        />
      )}
      {!loading && !failed && groups.length === 0 && pinned.length === 0 && (
        <p className="text-faint px-2 py-4 text-[14px]">{searched ? words.noMatches : words.empty}</p>
      )}
      {pinned.length > 0 && (
        <section className="mb-4">
          <h2 className="text-faint mb-1 px-2.5 text-[12px]">{words.pinned}</h2>
          <ul>{pinned.map((conversation) => row(conversation, 'pinned'))}</ul>
        </section>
      )}
      {groups.map((group) => (
        <section key={group.span} className="mb-4">
          <h2 className="text-faint mb-1 px-2.5 text-[12px]">{group.label}</h2>
          <ul>{group.items.map((conversation) => row(conversation, 'listed'))}</ul>
        </section>
      ))}
      {shown < total && (
        <MoreRows shown={shown} total={total} onReach={onMore} labels={{ shownOf: words.shownOf }} />
      )}
      {archived.length > 0 && !searched && (
        <CollapsibleRoot
          render={<section />}
          className="mt-2"
          open={archivedOpen}
          onOpenChange={onArchivedOpen}
        >
          <CollapsibleTrigger className="text-muted! hover:bg-ghost flex! h-9 min-h-9! w-full gap-2! rounded-[10px]! px-2.5 text-[14px]!">
            <Icon
              name="chevron-right"
              className={`transition-transform duration-250 ${archivedOpen ? 'rotate-90' : ''}`}
            />
            <Icon name="archive" />
            {words.archived(archived.length)}
          </CollapsibleTrigger>
          <CollapsiblePanel>
            <ul>{archived.map((conversation) => row(conversation, 'archived'))}</ul>
          </CollapsiblePanel>
        </CollapsibleRoot>
      )}
    </nav>
  );
}

function HistorySettings({
  open,
  active,
  archivedCount,
  onClose,
  onArchiveOld,
  onArchiveAll,
  deleting,
  deleteFailed,
  onDeleteAll,
  labels,
}: {
  open: boolean;
  active: number;
  archivedCount: number;
  onClose: () => void;
  onArchiveOld: () => void;
  onArchiveAll: () => void;
  deleting: boolean;
  /** The last «delete all» was refused: the confirmation stays open and says so. */
  deleteFailed: boolean;
  onDeleteAll: () => Promise<boolean>;
  labels: ChatLabels;
}) {
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');
  const total = active + archivedCount;
  const row = 'flex items-center gap-3 px-4 py-3.5 [&+&]:shadow-[inset_0_1px_0_var(--color-hairline)]';
  return (
    <>
      <Modal open={open && !confirming} onClose={onClose} title={labels.settings}>
        <div className="grid gap-6">
          <div className="grid grid-cols-2 gap-2">
            <HistoryStat value={active} label={labels.statActive} />
            <HistoryStat value={archivedCount} label={labels.statArchived} />
          </div>
          <section>
            <h3 className="text-faint mb-2 text-[12px] font-normal">{labels.tidy}</h3>
            <div className="shadow-hairline rounded-2xl">
              <div className={row}>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px]">{labels.archiveOld}</p>
                  <p className="text-faint text-[13px]">{labels.archiveKept}</p>
                </div>
                <Button className={button({ tone: 'line' })} onClick={onArchiveOld}>
                  {labels.archive}
                </Button>
              </div>
              <div className={row}>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px]">{labels.archiveAll}</p>
                  <p className="text-faint text-[13px]">{labels.archiveKept}</p>
                </div>
                <Button className={button({ tone: 'line' })} onClick={onArchiveAll}>
                  {labels.archive}
                </Button>
              </div>
            </div>
          </section>
          <section>
            <h3 className="text-faint mb-2 text-[12px] font-normal">{labels.careful}</h3>
            <div className="shadow-hairline rounded-2xl">
              <div className={row}>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px]">{labels.deleteAll}</p>
                  <p className="text-faint text-[13px]">{labels.deleteAllDetail}</p>
                </div>
                <Button
                  className={button({ tone: 'danger' })}
                  disabled={total === 0}
                  onClick={() => {
                    setTyped('');
                    setConfirming(true);
                  }}
                >
                  {labels.delete}
                </Button>
              </div>
            </div>
          </section>
        </div>
      </Modal>
      <Modal
        open={open && confirming}
        onClose={() => {
          setConfirming(false);
        }}
        variant="alert"
        busy={deleting}
        title={labels.deleteAllTitle(total)}
        description={deleteFailed ? labels.deleteFailed : labels.deleteAllBody}
        footer={
          <>
            <Button
              className={button({ tone: 'line' })}
              disabled={deleting}
              onClick={() => {
                setConfirming(false);
              }}
            >
              {labels.cancel}
            </Button>
            <Button
              className={button({ tone: 'destructive' })}
              data-agent-confirm={labels.deleteAllAgent}
              loading={deleting}
              disabled={typed.trim().toLocaleLowerCase('es') !== labels.deleteWord}
              onClick={async () => {
                const done = await onDeleteAll();
                if (done) {
                  setConfirming(false);
                }
              }}
            >
              {deleting ? labels.deleting : labels.deleteAllConfirm}
            </Button>
          </>
        }
      >
        <label className="grid gap-1.5 text-[13px]">
          <span className="text-muted">{labels.typeToConfirm(labels.deleteWord)}</span>
          <InlineInput
            {...NO_AUTOFILL}
            disabled={deleting}
            value={typed}
            onValueChange={setTyped}
            className="ui-input"
            aria-label={labels.typeToConfirm(labels.deleteWord)}
          />
        </label>
      </Modal>
    </>
  );
}

function HistoryStat({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-paper rounded-xl px-3.5 py-3">
      <b className="title-serif block text-[22px] leading-none font-light">{value}</b>
      <span className="text-faint text-[12px]">{label}</span>
    </div>
  );
}

function ConversationRow({
  title,
  href,
  onOpen,
  active,
  naming,
  archived,
  pinned,
  selecting,
  picked,
  onPick,
  onNavigate,
  onRename,
  onPin,
  onArchive,
  onDelete,
  labels,
}: {
  title: string;
  href: string;
  onOpen: (() => void) | undefined;
  active: boolean;
  naming: boolean;
  archived: boolean;
  pinned: boolean;
  selecting: boolean;
  picked: boolean;
  onPick: () => void;
  onNavigate: (() => void) | undefined;
  onRename: () => void;
  onPin: () => void;
  onArchive: () => void;
  onDelete: () => void;
  labels: ChatLabels;
}) {
  const { renderLink } = useChatSettings();
  if (selecting) {
    return (
      <li>
        <Button
          role="checkbox"
          aria-checked={picked}
          className={`flex h-10 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] transition-colors duration-150 ${picked ? 'bg-ghost text-ink' : 'text-ink-2 hover:bg-ghost'}`}
          onClick={onPick}
        >
          <span
            className={`grid size-4 shrink-0 place-items-center rounded-[5px] transition-colors ${picked ? 'bg-ink text-white' : 'shadow-[inset_0_0_0_1.5px_var(--color-line-2)]'}`}
          >
            <Icon
              name="check"
              size={12}
              className={`transition-transform ${picked ? 'scale-100' : 'scale-0'}`}
            />
          </span>
          <span className="min-w-0 flex-1 truncate">{title}</span>
        </Button>
      </li>
    );
  }
  const opener = {
    'aria-current': active ? ('page' as const) : undefined,
    className: `min-w-0 flex-1 truncate py-2 pr-9 pl-2.5 text-start text-[15px] outline-none focus-visible:underline ${
      active ? 'text-ink' : 'text-ink-2'
    }`,
    children: naming ? (
      <>
        <Skeleton width="72%" />
        <span className="sr-only">{title}</span>
      </>
    ) : (
      <span key={title} className="motion-safe:animate-field-note block truncate">
        {title}
      </span>
    ),
  };
  return (
    <li
      className={`group motion-safe:animate-field-note relative flex h-10 items-center rounded-[10px] transition-colors duration-150 ${
        active ? 'shadow-hairline bg-white' : 'hover:bg-ghost'
      }`}
    >
      {onOpen ? (
        <Button {...opener} onClick={onOpen} />
      ) : (
        renderLink({ ...opener, href, onClick: onNavigate })
      )}
      {pinned && !active && (
        <span
          aria-hidden
          className="text-faint pointer-events-none absolute right-3 transition-opacity group-focus-within:opacity-0 group-hover:opacity-0"
        >
          <Icon name="pin" size={14} />
        </span>
      )}
      <MenuRoot
        onAction={(value) => {
          if (value === 'rename') {
            onRename();
            return;
          }
          if (value === 'pin') {
            onPin();
            return;
          }
          if (value === 'archive') {
            onArchive();
            return;
          }
          onDelete();
        }}
      >
        <MenuTrigger
          aria-label={labels.options(title)}
          className={`text-muted hover:text-ink hover:bg-ghost-hover data-open:bg-ghost-hover absolute right-1 grid size-8 place-items-center rounded-lg transition-opacity focus-visible:opacity-100 data-open:opacity-100 ${
            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <Icon name="ellipsis" size={16} />
        </MenuTrigger>
        <MenuContent align="start" className="min-w-[200px]">
          {!archived && (
            <MenuItem value="pin">
              <Icon name="pin" />
              {pinned ? labels.unpin : labels.pin}
            </MenuItem>
          )}
          <MenuItem value="rename">
            <Icon name="pencil" />
            {labels.rename}
          </MenuItem>
          <MenuItem value="archive">
            <Icon name="archive" />
            {archived ? labels.unarchive : labels.archive}
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="delete" className="text-coral-ink">
            <Icon name="trash-2" />
            {labels.delete}
          </MenuItem>
        </MenuContent>
      </MenuRoot>
    </li>
  );
}

function RenameDialog({
  conversation,
  onRename,
  onClose,
  labels,
}: {
  conversation: ChatConversation | null;
  onRename: (id: string, title: string) => Promise<boolean>;
  onClose: () => void;
  labels: ChatLabels;
}) {
  // Mounted again for each conversation (its `key`), so the field opens on its own name.
  const formId = useId();
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState(false);
  const close = () => {
    setRefused(false);
    onClose();
  };
  const form = useAppForm({
    defaultValues: { title: conversation?.title ?? '' },
    onSubmit: async ({ value }) => {
      if (!conversation) {
        return;
      }
      setBusy(true);
      const done = await onRename(conversation.id, value.title.trim()).catch(() => false);
      setBusy(false);
      if (!done) {
        setRefused(true);
        return;
      }
      close();
    },
  });
  return (
    <Modal
      open={conversation !== null}
      busy={busy}
      onClose={close}
      title={labels.renameTitle}
      footer={
        <>
          <FormProblem>{refused ? labels.renameFailed : null}</FormProblem>
          <Button className={button({ tone: 'line' })} disabled={busy} onClick={close}>
            {labels.cancel}
          </Button>
          <form.AppForm>
            <form.SubmitButton form={formId}>{labels.save}</form.SubmitButton>
          </form.AppForm>
        </>
      }
    >
      <form.AppForm>
        <form.Form id={formId}>
          <form.AppField
            name="title"
            validators={{
              onChange: ({ value }) => (value.trim() ? undefined : labels.titleRequired),
            }}
          >
            {(field) => <field.TextField label={labels.titleLabel} maxLength={120} />}
          </form.AppField>
        </form.Form>
      </form.AppForm>
    </Modal>
  );
}
