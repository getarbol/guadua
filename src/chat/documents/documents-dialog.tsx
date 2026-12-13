import { useId, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';
import { Icon } from '../../components/icon/icon';
import { Modal } from '../../components/modal/modal';
import { SkeletonRows } from '../../components/skeleton/skeleton';
import { shortDate } from '../../format/dates';
import { sizeOf } from '../../format/numbers';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import type { ChatDocument } from '../types';

/**
 * The person's document library: the documents the assistant made for them (its reports), which it reads again when
 * asked about them. Their own are theirs alone; the organization's are shared with everyone in it. Each one downloads
 * and deletes; deleting asks first, with `data-agent-confirm` on the button that confirms, and a refusal stays in that
 * confirmation, where the person asked.
 *
 * The product lists, downloads and deletes; Guadua draws.
 *
 * @example
 * <DocumentsDialog open={open} onClose={close} documents={list.data} onDownload={download} onDelete={remove} />
 */
export function DocumentsDialog({
  open,
  onClose,
  documents,
  failed = false,
  onDownload,
  onDelete,
  labels,
}: {
  open: boolean;
  onClose: () => void;
  /** The documents, newest first; undefined while they load. */
  documents: readonly ChatDocument[] | undefined;
  /** The list could not be read. Default false. */
  failed?: boolean;
  /** Downloads one; rejects when it cannot. */
  onDownload: (document: ChatDocument) => Promise<void>;
  /** Deletes one; resolves whether it was deleted, or a sentence saying why not. */
  onDelete: (document: ChatDocument) => Promise<true | string>;
  /** The dialog's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words, locale } = useChatSettings(labels);
  const [pending, setPending] = useState<ChatDocument | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const download = async (document: ChatDocument) => {
    setDownloadFailed(false);
    await onDownload(document).catch(() => {
      setDownloadFailed(true);
    });
  };
  const sections = [
    { scope: 'personal', title: words.libraryMine, detail: words.libraryMineDetail },
    { scope: 'organization', title: words.libraryShared, detail: words.librarySharedDetail },
  ] as const;
  let listing: ReactNode = <SkeletonRows rows={2} widths={['60%', '40%']} />;
  if (failed) {
    listing = (
      <p role="alert" className="text-coral-ink text-[14px]">
        {words.libraryUnavailable}
      </p>
    );
  } else if (documents) {
    listing = (
      <div className="grid gap-6">
        {sections.map((section) => (
          <DocumentSection
            key={section.scope}
            title={section.title}
            detail={section.detail}
            documents={documents.filter((item) => item.scope === section.scope)}
            locale={locale}
            onDownload={(item) => void download(item)}
            onDelete={(item) => {
              setRefusal(null);
              setPending(item);
            }}
            labels={words}
          />
        ))}
      </div>
    );
  }
  /** Deletes the document waiting for confirmation; a refusal stays on the dialog. */
  const remove = async () => {
    if (!pending) {
      return;
    }
    setDeleting(true);
    const answer = await onDelete(pending).catch(() => words.viewerUnavailable);
    setDeleting(false);
    if (answer === true) {
      setPending(null);
      return;
    }
    setRefusal(answer);
  };

  return (
    <>
      <Modal open={open && pending === null} onClose={onClose} title={words.library}>
        {downloadFailed && (
          <p role="alert" className="text-coral-ink mb-3 text-[14px]">
            {words.viewerUnavailable}
          </p>
        )}
        {listing}
      </Modal>
      <ConfirmDialog
        open={open && pending !== null}
        title={words.deleteDocumentTitle}
        description={refusal ?? words.deleteDocumentBody(pending?.name ?? '')}
        confirmLabel={words.delete}
        cancelLabel={words.cancel}
        agentConfirm={words.deleteDocumentAgent}
        danger
        busy={deleting}
        onCancel={() => {
          setRefusal(null);
          setPending(null);
        }}
        onConfirm={() => void remove()}
      />
    </>
  );
}

function DocumentSection({
  title,
  detail,
  documents,
  locale,
  onDownload,
  onDelete,
  labels,
}: {
  title: string;
  detail: string;
  documents: readonly ChatDocument[];
  locale: string;
  onDownload: (document: ChatDocument) => void;
  onDelete: (document: ChatDocument) => void;
  labels: ChatLabels;
}) {
  const headingId = useId();
  return (
    // Named by its heading: each list is a region a screen reader can jump to.
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="text-ink text-[14px] font-medium">
        {title}
      </h3>
      <p className="text-faint mb-2 text-[13px]">{detail}</p>
      {documents.length === 0 ? (
        <p className="text-faint shadow-hairline rounded-2xl px-4 py-4 text-center text-[13px]">
          {labels.libraryEmpty}
        </p>
      ) : (
        <ul className="shadow-hairline rounded-2xl">
          {documents.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 px-4 py-3 [&+&]:shadow-[inset_0_1px_0_var(--color-hairline)]"
            >
              <Icon
                name={item.mediaType === 'application/pdf' ? 'file-text' : 'file'}
                className="text-muted shrink-0"
              />
              <div className="min-w-0 flex-1">
                {/* A name people chose: shown as text only. */}
                <p className="text-ink truncate text-[14px] font-medium">{item.name}</p>
                {item.summary && <p className="text-muted truncate text-[13px]">{item.summary}</p>}
                <p className="text-faint text-[12px]">
                  {sizeOf(item.sizeBytes, locale)} · {shortDate(item.createdAt, { locale })}
                </p>
              </div>
              <Button
                aria-label={labels.downloadDocument(item.name)}
                onClick={() => {
                  onDownload(item);
                }}
                className="text-muted hover:text-ink hover:bg-ghost grid size-8 shrink-0 place-items-center rounded-lg transition-colors"
              >
                <Icon name="download" size={16} />
              </Button>
              <Button
                aria-label={labels.deleteDocument(item.name)}
                onClick={() => {
                  onDelete(item);
                }}
                className="text-muted hover:text-coral-ink hover:bg-ghost grid size-8 shrink-0 place-items-center rounded-lg transition-colors"
              >
                <Icon name="trash-2" size={16} />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
