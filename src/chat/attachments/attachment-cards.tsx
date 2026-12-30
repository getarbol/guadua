import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { Spinner } from '../../components/spinner/spinner';
import type { Attachment, KeptDocument } from './use-attachments';

/** The words a document's thumbnail says on its own. */
export interface DocumentThumbLabels {
  /** The list's name for a screen reader. */
  list: string;
  /** The corner × of one document. */
  remove: (name: string) => string;
  /** Opening one document. */
  open: (name: string) => string;
  uploading: string;
  failed: string;
  /** What a PDF says under its name once kept. */
  pdf: string;
}

/** A thumbnail's words in Spanish (Colombia), its default. */
export const THUMB_SPANISH: DocumentThumbLabels = {
  list: 'Documentos',
  remove: (name) => `Quitar ${name}`,
  open: (name) => `Ver ${name}`,
  uploading: 'Subiendo…',
  failed: 'No se pudo subir',
  pdf: 'PDF',
};

/** A thumbnail's words in English. */
export const THUMB_ENGLISH: DocumentThumbLabels = {
  list: 'Documents',
  remove: (name) => `Remove ${name}`,
  open: (name) => `View ${name}`,
  uploading: 'Uploading…',
  failed: 'Could not upload',
  pdf: 'PDF',
};

/**
 * The documents in a question's field, each a {@link DocumentThumb} removed with its corner ×. `renderThumb` draws one
 * itself, when a product reads a kept document back to draw it (a PDF's first page, a sent photograph): it receives the
 * attachment and the remove handler, and usually returns a `DocumentThumb` with its `thumbnail`.
 *
 * @example
 * <AttachmentCards attachments={files.attachments} onRemove={files.remove} />
 */
export function AttachmentCards<Document extends KeptDocument>({
  attachments,
  onRemove,
  onOpen,
  renderThumb,
  labels,
}: {
  attachments: readonly Attachment<Document>[];
  onRemove: (key: string) => void;
  /** Opens a kept document, over the conversation or in a tab of its own. Default: thumbnails do not open. */
  onOpen?: (attachment: Attachment<Document>) => void;
  /** Draws one document instead of the default thumbnail. */
  renderThumb?: (attachment: Attachment<Document>, remove: () => void) => ReactNode;
  /** The thumbnails' words. Default Spanish (Colombia). */
  labels?: Partial<DocumentThumbLabels>;
}) {
  if (attachments.length === 0) {
    return null;
  }
  const words = { ...THUMB_SPANISH, ...labels };
  return (
    <ul aria-label={words.list} className="flex flex-wrap gap-2 pt-2 pb-1">
      {attachments.map((item) => {
        const remove = () => {
          onRemove(item.key);
        };
        return (
          <li key={item.key} className="motion-safe:animate-[ui-enter_250ms_var(--ease)]">
            {renderThumb ? (
              renderThumb(item, remove)
            ) : (
              <DocumentThumb
                name={item.name}
                mediaType={item.mediaType}
                thumbnail={item.preview}
                state={item.state}
                onOpen={
                  onOpen && item.state === 'ready'
                    ? () => {
                        onOpen(item);
                      }
                    : undefined
                }
                onRemove={remove}
                labels={labels}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * A document as a small thumbnail: a photograph shows itself, a PDF its first page (when the product drew it), its
 * name and how it stands. Kept, it opens with `onOpen` or at `href`; uploading, it turns `working` (a spinner unless the
 * product passes its own mark); failed, it says so.
 *
 * @example
 * <DocumentThumb name="laboratorio.pdf" mediaType="application/pdf" thumbnail={firstPage} href={url} />
 */
export function DocumentThumb({
  name,
  mediaType,
  thumbnail,
  state = 'ready',
  href,
  onOpen,
  onRemove,
  working,
  labels,
}: {
  name: string;
  mediaType: string;
  /** An address the page can draw: a photograph's pixels or a PDF's first page. Default: the kind's icon. */
  thumbnail?: string | undefined;
  /** Default `ready`. */
  state?: Attachment['state'];
  /** Where the kept document opens in a tab of its own, when it has no `onOpen`. */
  href?: string | undefined;
  /** Opens the kept document over the page. */
  onOpen?: (() => void) | undefined;
  /** Shows the corner × that removes it. */
  onRemove?: (() => void) | undefined;
  /** What turns while it uploads. Default a spinner. */
  working?: ReactNode;
  /** The thumbnail's words. Default Spanish (Colombia). */
  labels?: Partial<DocumentThumbLabels>;
}) {
  const words = { ...THUMB_SPANISH, ...labels };
  const image = mediaType.startsWith('image/');
  const failed = state === 'failed';
  const turning = state === 'uploading' && (working ?? <Spinner />);
  const body = image ? (
    <span
      className={`bg-paper relative grid size-16 place-items-center overflow-hidden rounded-md shadow-[inset_0_0_0_1px_var(--color-hairline)] ${failed ? 'opacity-60' : ''}`}
    >
      {thumbnail ? (
        <img src={thumbnail} alt={name} className="size-full object-cover" />
      ) : (
        <Icon name="file" size={22} className="text-muted" />
      )}
      {turning && <span className="absolute inset-0 grid place-items-center bg-white/60">{turning}</span>}
    </span>
  ) : (
    <span
      className={`flex h-16 w-[200px] items-center gap-2.5 rounded-md ps-2 pe-3 shadow-[inset_0_0_0_1px_var(--color-hairline)] ${failed ? 'bg-paper' : 'bg-white'}`}
    >
      <span className="bg-coral-ink relative grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded-sm text-white shadow-[inset_0_0_0_1px_var(--color-hairline)]">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt=""
            className="absolute inset-0 size-full bg-white object-cover object-top"
          />
        ) : (
          <Icon name="file-text" size={18} />
        )}
        {turning && (
          <span className="text-ink absolute inset-0 grid place-items-center bg-white/60">{turning}</span>
        )}
      </span>
      <span className="min-w-0 text-start">
        <span className="text-ink block truncate text-[13px] font-medium">{name}</span>
        <span className={`block text-[12px] ${failed ? 'text-coral-ink' : 'text-faint'}`}>
          {stateLabel(state, mediaType, words)}
        </span>
      </span>
    </span>
  );
  return (
    <span className="group/thumb relative inline-block">
      <ThumbFrame
        name={name}
        title={failed ? words.failed : name}
        openLabel={words.open(name)}
        href={state === 'ready' ? href : undefined}
        onOpen={state === 'ready' ? onOpen : undefined}
      >
        {body}
      </ThumbFrame>
      {onRemove && (
        <Button
          aria-label={words.remove(name)}
          onClick={onRemove}
          className="bg-ink hover:bg-hover-ink absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-white shadow-sm ring-2 ring-white transition-colors"
        >
          <Icon name="x" size={12} />
        </Button>
      )}
    </span>
  );
}

/** What a thumbnail does when touched: it opens over the page, or in a tab of its own; one not kept only names itself. */
function ThumbFrame({
  name,
  title,
  openLabel,
  href,
  onOpen,
  children,
}: {
  name: string;
  title: string;
  openLabel: string;
  href?: string | undefined;
  onOpen?: (() => void) | undefined;
  children: ReactNode;
}) {
  if (onOpen) {
    return (
      <Button
        aria-label={openLabel}
        title={name}
        onClick={onOpen}
        className="block cursor-zoom-in rounded-md transition-opacity hover:opacity-90"
      >
        {children}
      </Button>
    );
  }
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={name}
        className="block transition-opacity hover:opacity-90"
      >
        {children}
      </a>
    );
  }
  return (
    <span title={title} className="block">
      {children}
    </span>
  );
}

function stateLabel(state: Attachment['state'], mediaType: string, words: DocumentThumbLabels): string {
  if (state === 'failed') {
    return words.failed;
  }
  if (state === 'uploading') {
    return words.uploading;
  }
  return mediaType === 'application/pdf' ? words.pdf : (mediaType.split('/').at(1)?.toUpperCase() ?? '');
}
