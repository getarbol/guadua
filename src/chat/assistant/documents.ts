import { queryOptions } from '@tanstack/react-query';

import { ChatRequestError } from '../eve/resources';
import type { ChatSentDocument } from '../eve/use-eve-chat';

/** The documents a question carries: the product keeps them, and the assistant reads them there as the person. */
export interface AssistantDocuments {
  /**
   * Where the product keeps them: a path of the page's own origin (`/api/v1/arbi/documents`), or a whole address where
   * the chat lives elsewhere, as in a browser extension. A file is posted there with its name, percent-encoded, in
   * `x-file-name`; one is read at its id. Both with the person's token.
   */
  address: string;
  /** Draws a PDF's pages (`drawPages` with the product's worker). Without it, a PDF shows its icon. */
  drawPages?: ((data: Blob, options: { width: number; limit: number }) => Promise<Blob[]>) | undefined;
  /** How many pages a file has, sent in `x-page-count` to a product whose server does not open it. */
  countPages?: ((file: File) => Promise<number | undefined>) | undefined;
}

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

/** What the product answered of a file it kept, when it is one. */
function keptOf(answer: unknown): ChatSentDocument | null {
  if (typeof answer !== 'object' || answer === null) {
    return null;
  }
  const { id, name, mediaType }: Record<string, unknown> = { ...answer };
  return typeof id === 'string' && typeof name === 'string' && typeof mediaType === 'string'
    ? { id, name, mediaType }
    : null;
}

/** The product's documents as the chat asks for them, with the person's own token. */
export function createDocuments(
  { address, drawPages, countPages }: AssistantDocuments,
  headers: () => Promise<Readonly<Record<string, string>>>,
  send: typeof fetch = fetch
) {
  // Read when it is used: a page drawn first on a server has no origin there.
  const kept = () => new URL(address, globalThis.location.href);
  const request = async (
    url: string,
    { headers: more, ...init }: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> }
  ) => {
    const own = await headers();
    const response = await send(url, { ...init, headers: { ...own, ...more } });
    if (!response.ok) {
      throw new ChatRequestError(response.status, 'SERVICE_UNAVAILABLE');
    }
    return response;
  };
  const urlOf = ({ id }: Pick<ChatSentDocument, 'id'>) => `${kept().href}/${encodeURIComponent(id)}`;
  return {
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
      const pages = await countPages?.(sent).catch(() => undefined);
      const response = await request(kept().href, {
        method: 'POST',
        body: sent,
        headers: {
          'content-type': sent.type,
          'x-file-name': encodeURIComponent(file.name),
          ...(pages === undefined ? {} : { 'x-page-count': String(pages) }),
        },
      });
      return keptOf(await response.json());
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
    thumbnailOf: drawPages
      ? async (data: Blob) => {
          const [first] = data.type.startsWith('image/') ? [data] : await drawPages(data, THUMBNAIL);
          return first;
        }
      : undefined,
    /** A PDF's pages, to read it in place. */
    pagesOf: drawPages && (async (data: Blob) => await drawPages(data, PAGES)),
  };
}

/** What `createDocuments` answers. */
export type KeptDocuments = ReturnType<typeof createDocuments>;
