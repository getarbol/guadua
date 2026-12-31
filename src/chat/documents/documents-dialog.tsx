import { useState } from 'react';

import { shortDate } from '../../format/dates';
import { sizeOf } from '../../format/numbers';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import type { ChatDocument } from '../types';
import { KeptDialog, RowButton } from './kept-dialog';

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
  const [downloadFailed, setDownloadFailed] = useState(false);
  const download = async (document: ChatDocument) => {
    setDownloadFailed(false);
    await onDownload(document).catch(() => {
      setDownloadFailed(true);
    });
  };
  let problem = downloadFailed ? words.viewerUnavailable : undefined;
  if (failed) {
    problem = words.libraryUnavailable;
  }
  return (
    <KeptDialog
      open={open}
      onClose={onClose}
      title={words.library}
      sections={[
        { scope: 'personal', title: words.libraryMine, detail: words.libraryMineDetail },
        { scope: 'organization', title: words.libraryShared, detail: words.librarySharedDetail },
      ]}
      empty={words.libraryEmpty}
      items={failed ? undefined : documents}
      problem={problem}
      renderRow={(item) => ({
        icon: item.mediaType === 'application/pdf' ? 'file-text' : 'file',
        text: (
          <>
            {/* A name people chose: shown as text only. */}
            <p className="text-ink truncate text-[14px] font-medium">{item.name}</p>
            {item.summary && <p className="text-muted truncate text-[13px]">{item.summary}</p>}
            <p className="text-faint text-[12px]">
              {sizeOf(item.sizeBytes, locale)} · {shortDate(item.createdAt, { locale })}
            </p>
          </>
        ),
        actions: (
          <RowButton
            icon="download"
            label={words.downloadDocument(item.name)}
            onClick={() => void download(item)}
          />
        ),
      })}
      deletion={({ name }) => ({
        label: words.deleteDocument(name),
        title: words.deleteDocumentTitle,
        body: words.deleteDocumentBody(name),
        confirm: words.delete,
        agent: words.deleteDocumentAgent,
      })}
      onDelete={onDelete}
      labels={words}
    />
  );
}
