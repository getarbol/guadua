import { queryOptions } from '@tanstack/react-query';

import { drawPages } from '../../pdf/draw-pages';
import { DOCUMENT_TYPES } from '../attachments/use-attachments';
import { ChatRequestError, refusalOf } from '../eve/resources';
import type { ChatSentDocument } from '../eve/use-eve-chat';

/** The documents a question carries. The assistant reads them back as the person, from where they are kept. */
export interface AssistantDocuments {
  /**
   * Where the product keeps them: a path of the page's own origin (`/api/v1/arbi/documents`), or a whole address where
   * the chat lives elsewhere, as in a browser extension. A file is posted there with its name, percent-encoded, in
   * `x-file-name`; one is read at its id. Both with the person's token. Without it the assistant keeps them itself,
   * and takes spreadsheets, text and audio too, up to 20 MB: the page's Content-Security-Policy then lets it connect
   * to where the assistant's server says to leave them.
   */
  address?: string | undefined;
  /**
   * pdf.js's worker, served from the product's own origin as its policy requires; it loads with the first PDF drawn.
   * With Vite: `() => import('pdfjs-dist/build/pdf.worker.min.mjs?url')`. Without it, a PDF shows its icon.
   */
  pdfWorker?: (() => Promise<{ default: string }>) | undefined;
  /** How many pages a file has, sent in `x-page-count` to a product whose server does not open it. */
  countPages?: ((file: File) => Promise<number | undefined>) | undefined;
}

/** What the assistant keeps by itself, beside what a product's own usually takes. */
const KEPT_BY_ASSISTANT = {
  accept: [
    ...DOCUMENT_TYPES,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    // How a computer with Excel names a CSV file.
    'application/vnd.ms-excel',
    'text/csv',
    'text/plain',
    'audio/mp4',
    'audio/mpeg',
    'audio/ogg',
    'audio/wav',
    'audio/webm',
    'audio/x-m4a',
  ],
  maxBytes: 20 * 1024 * 1024,
} as const;
/** The longest name the assistant's server keeps. */
const NAME_LENGTH = 200;

/** The largest photograph a model is shown, and a side on which a sheet still reads. */
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const PHOTO_SIDE = 3000;
/** The first page as a thumbnail, and a page to read in place; a longer document is read in its own app. */
const THUMBNAIL = { width: 80, limit: 1 };
const PAGES = { width: 900, limit: 40 };

/** A phone's photograph as a model can look at it: a larger one is drawn again, smaller, before it is kept. */
async function readablePhoto(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= MAX_PHOTO_BYTES) {
    return file;
  }
  const photo = await createImageBitmap(file);
  const scale = Math.min(1, PHOTO_SIDE / Math.max(photo.width, photo.height));
  const canvas = new OffscreenCanvas(Math.round(photo.width * scale), Math.round(photo.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    return file;
  }
  // JPEG has no transparency: without a sheet behind it, black ink would be drawn on black.
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(photo, 0, 0, canvas.width, canvas.height);
  const smaller = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.85 });
  return new File([smaller], file.name, { type: smaller.type });
}

/** The fields of what a server answered. */
const fieldsOf = (answer: unknown): Record<string, unknown> =>
  typeof answer === 'object' && answer !== null ? { ...answer } : {};

/** What was answered of a file that was kept, when it is one. */
function keptOf(answer: unknown): ChatSentDocument | null {
  const { id, name, mediaType } = fieldsOf(answer);
  return typeof id === 'string' && typeof name === 'string' && typeof mediaType === 'string'
    ? { id, name, mediaType }
    : null;
}

/**
 * A question's documents as the chat asks for them, with the person's own token: in the product, or in `own`, the
 * assistant's, where the product keeps none.
 */
export function createDocuments(
  { address: product, pdfWorker, countPages }: AssistantDocuments,
  own: string,
  headers: () => Promise<Readonly<Record<string, string>>>,
  send: Window['fetch'] = fetch
) {
  const address = product ?? own;
  // Read when it is used: a page drawn first on a server has no origin there.
  const kept = () => new URL(address, globalThis.location.href);
  const request = async (
    url: string,
    { headers: more, ...init }: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> }
  ) => {
    const person = await headers();
    const response = await send(url, { ...init, headers: { ...person, ...more } });
    if (!response.ok) {
      throw await refusalOf(response);
    }
    return response;
  };
  const urlOf = ({ id }: Pick<ChatSentDocument, 'id'>) => `${kept().href}/${encodeURIComponent(id)}`;
  /** The product takes the file itself. */
  const giveToProduct = async (file: File) => {
    const pages = await countPages?.(file).catch(() => undefined);
    const response = await request(kept().href, {
      method: 'POST',
      body: file,
      headers: {
        'content-type': file.type,
        'x-file-name': encodeURIComponent(file.name),
        ...(pages === undefined ? {} : { 'x-page-count': String(pages) }),
      },
    });
    return keptOf(await response.json());
  };
  /** The assistant says where to leave it: an address for that one file, for a few minutes, which asks for no token. */
  const leaveForAssistant = async (file: File) => {
    const response = await request(kept().href, {
      method: 'POST',
      body: JSON.stringify({
        mediaType: file.type,
        name: file.name.slice(0, NAME_LENGTH),
        sizeBytes: file.size,
      }),
      headers: { 'content-type': 'application/json' },
    });
    const answer: unknown = await response.json();
    const { uploadUrl } = fieldsOf(answer);
    if (typeof uploadUrl !== 'string') {
      throw new ChatRequestError(200, 'INVALID_RESPONSE');
    }
    const left = await send(uploadUrl, { method: 'PUT', body: file });
    if (!left.ok) {
      throw new ChatRequestError(left.status, 'SERVICE_UNAVAILABLE');
    }
    return keptOf(answer);
  };
  const draw =
    pdfWorker &&
    (async (data: Blob, size: typeof PAGES) => {
      const { default: workerSrc } = await pdfWorker();
      return await drawPages(data, { workerSrc, ...size });
    });
  return {
    /** What the field takes, where it is not Guadua's default. */
    takes: product === undefined ? KEPT_BY_ASSISTANT : undefined,
    /** The address the assistant reads one from. */
    urlOf,
    /** A document's id in the address a message carries, whatever its host: undefined when it is not one of these. */
    idOf: (url: string | undefined) => {
      const path = url && URL.canParse(url) ? new URL(url).pathname : '';
      const folder = `${kept().pathname}/`;
      return path.startsWith(folder) ? path.slice(folder.length) || undefined : undefined;
    },
    /** Keeps a file the moment it is picked, so sending the question waits for nothing. */
    keep: async (file: File) => {
      const sent = await readablePhoto(file).catch(() => file);
      return await (product === undefined ? leaveForAssistant(sent) : giveToProduct(sent));
    },
    /** One's bytes, read once as its owner. */
    bytes: (id: string) =>
      queryOptions({
        queryKey: ['assistant', address, id],
        queryFn: async ({ signal }) => {
          const response = await request(urlOf({ id }), { signal });
          return await response.blob();
        },
        staleTime: Infinity,
      }),
    /** A picture of one: a photograph is its own, and a PDF's is its first page. */
    thumbnailOf: draw
      ? async (data: Blob) => {
          const [first] = data.type.startsWith('image/') ? [data] : await draw(data, THUMBNAIL);
          return first;
        }
      : undefined,
    /** A PDF's pages, to read it in place. */
    pagesOf: draw && (async (data: Blob) => await draw(data, PAGES)),
  };
}

/** What `createDocuments` answers. */
export type KeptDocuments = ReturnType<typeof createDocuments>;
