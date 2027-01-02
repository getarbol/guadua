import { useEffect, useRef, useState } from 'react';

import { reportFailure } from '../../report';

/** The words the attachments say on their own when a file is refused. */
export interface AttachmentRefusals {
  /** More files than the field takes. */
  tooMany: (max: number) => string;
  /** A kind of file the field does not take. */
  type: (name: string) => string;
  /** A file over the size limit. */
  size: (name: string, megabytes: number) => string;
}

/** Why a file was not taken, in Spanish (Colombia), its default. */
export const REFUSALS_SPANISH: AttachmentRefusals = {
  tooMany: (max) => `Hasta ${max} documentos por pregunta`,
  type: (name) => `«${name}»: tipo de archivo no admitido`,
  size: (name, megabytes) => `«${name}» supera ${megabytes} MB`,
};

/** Why a file was not taken, in English. */
export const REFUSALS_ENGLISH: AttachmentRefusals = {
  tooMany: (max) => `Up to ${max} documents per question`,
  type: (name) => `“${name}”: this kind of file is not taken`,
  size: (name, megabytes) => `“${name}” is larger than ${megabytes} MB`,
};

const TEN_MEGABYTES = 10 * 1024 * 1024;

/** PDFs and photographs: what an assistant usually reads. */
export const DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] as const;

/** The kinds a browser leaves unsaid where the computer has no program for them, by how the file's name ends. */
const KINDS_BY_ENDING: Readonly<Record<string, string>> = {
  csv: 'text/csv',
  m4a: 'audio/x-m4a',
  md: 'text/plain',
  txt: 'text/plain',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

/** A file with its kind said: as the browser named it, or by how its name ends. */
function named(file: File): File {
  const type = file.type || KINDS_BY_ENDING[file.name.split('.').at(-1)?.toLowerCase() ?? ''];
  return type === file.type || !type ? file : new File([file], file.name, { type });
}

/** A document kept by the product: its id and, for one attached again, its name and kind. */
export interface KeptDocument {
  id: string;
  name?: string;
  mediaType?: string;
}

/** A document in the field before the question is sent: while it is kept, once kept, or refused. */
export interface Attachment<Document extends KeptDocument = KeptDocument> {
  key: string;
  name: string;
  mediaType: string;
  state: 'uploading' | 'ready' | 'failed';
  /** What `upload` answered, once kept. */
  document?: Document;
  /** A photograph's own pixels, from the file picked, so its thumbnail shows before it is kept. */
  preview?: string;
  /** The file picked, so a PDF's first page can be drawn before it is kept. */
  file?: File;
}

/**
 * The documents a question will carry. Each one is kept by the product (`upload`) the moment it is picked, dropped or
 * pasted, so sending waits for nothing; a file of another kind, too large, or past `max` is named in `refusal` and never
 * uploaded. A photograph's preview address is let go when it is removed or cleared.
 *
 * @example
 * const files = useAttachments({ upload: (file) => api.uploadDocument(file) });
 * <FilePicker accept={files.accept} onPick={files.add} />
 * <AttachmentCards attachments={files.attachments} onRemove={files.remove} />
 */
export function useAttachments<Document extends KeptDocument>({
  upload,
  accept = DOCUMENT_TYPES,
  max = 5,
  maxBytes = TEN_MEGABYTES,
  labels,
}: {
  /** Keeps one file; resolves what was kept, or null (or rejects) when it could not be. */
  upload: (file: File) => Promise<Document | null>;
  /** The media types taken. Default PDFs and JPEG, PNG and WebP photographs. */
  accept?: readonly string[];
  /** The most documents one question carries. Default 5. */
  max?: number;
  /** The largest file taken, in bytes. Default 10 MB. */
  maxBytes?: number;
  /** The refusals' words. Default Spanish (Colombia). */
  labels?: Partial<AttachmentRefusals>;
}) {
  const words = { ...REFUSALS_SPANISH, ...labels };
  const [attachments, setAttachments] = useState<Attachment<Document>[]>([]);
  const [refusal, setRefusal] = useState<string | null>(null);
  // The previews still on screen, so they are let go when the field leaves the page.
  const previews = useRef(new Set<string>());
  useEffect(
    () => () => {
      for (const preview of previews.current) {
        URL.revokeObjectURL(preview);
      }
    },
    []
  );

  const update = (key: string, change: Partial<Attachment<Document>>) => {
    setAttachments((current) => current.map((item) => (item.key === key ? { ...item, ...change } : item)));
  };

  const keep = async (file: File, key: string) => {
    const document = await upload(file).catch((error: unknown) => {
      reportFailure('attachments.upload', error);
      return null;
    });
    if (!document) {
      update(key, { state: 'failed' });
      return;
    }
    update(key, { state: 'ready', document });
  };

  const add = (files: readonly File[]) => {
    setRefusal(null);
    const room = max - attachments.length;
    if (files.length > room) {
      setRefusal(words.tooMany(max));
    }
    for (const file of files.slice(0, Math.max(0, room)).map(named)) {
      if (!accept.includes(file.type)) {
        setRefusal(words.type(file.name));
        continue;
      }
      if (file.size > maxBytes) {
        setRefusal(words.size(file.name, Math.round(maxBytes / (1024 * 1024))));
        continue;
      }
      const key = crypto.randomUUID();
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      if (preview) {
        previews.current.add(preview);
      }
      setAttachments((current) => [
        ...current,
        { key, name: file.name, mediaType: file.type, state: 'uploading', file, preview },
      ]);
      void keep(file, key);
    }
  };

  /** A document kept earlier goes with the next question again, as it is: nothing is uploaded. */
  const attachKept = (document: Document & { name: string; mediaType: string }) => {
    setRefusal(null);
    setAttachments((current) => {
      if (current.some((item) => item.document?.id === document.id) || current.length >= max) {
        return current;
      }
      return [
        ...current,
        { key: document.id, name: document.name, mediaType: document.mediaType, state: 'ready', document },
      ];
    });
  };

  const letGo = (item: Attachment<Document>) => {
    if (item.preview) {
      URL.revokeObjectURL(item.preview);
      previews.current.delete(item.preview);
    }
  };

  const remove = (key: string) => {
    setAttachments((current) => {
      const removed = current.find((item) => item.key === key);
      if (removed) {
        letGo(removed);
      }
      return current.filter((item) => item.key !== key);
    });
  };

  /** Empties the field once the question is sent: the kept documents are shown again from the product. */
  const clear = () => {
    for (const item of attachments) {
      letGo(item);
    }
    setAttachments([]);
    setRefusal(null);
  };

  const uploading = attachments.some((item) => item.state === 'uploading');
  const documents = attachments.flatMap((item) =>
    item.state === 'ready' && item.document ? [item.document] : []
  );
  return {
    attachments,
    /** What was kept, ready to send with the question. */
    documents,
    /** Some file is still on its way: sending waits. */
    uploading,
    /** Why the last file picked was not taken, or null. */
    refusal,
    /** The `accept` attribute of a file input that takes what this field takes. */
    accept: accept.join(','),
    add,
    attachKept,
    remove,
    clear,
  };
}
