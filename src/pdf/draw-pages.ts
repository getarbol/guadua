/** How {@link drawPages} draws a PDF. */
export interface DrawPagesOptions {
  /**
   * The address of pdf.js's worker, served from the product's own origin (as a page's Content-Security-Policy
   * requires). With Vite: `import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`.
   */
  workerSrc: string;
  /** The width each page is drawn for, in CSS pixels; drawn at up to twice that for a sharp screen. Default 900. */
  width?: number;
  /** The most pages drawn: a long report is read in its own app. Default 40. */
  limit?: number;
}

/**
 * Pages of a PDF as pictures (PNG blobs), drawn in the browser by pdf.js (Mozilla's renderer, the one Firefox uses).
 * A product draws its own pages rather than handing the file to the browser's viewer, which phones such as Android's
 * Chrome do not have. pdf.js loads only when a PDF is first drawn, so it costs nothing until then, and pdf.js 6 never
 * evaluates code from a document. Needs `pdfjs-dist` 6.
 *
 * @example
 * import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
 * const pages = await drawPages(file, { workerSrc, width: 900, limit: 40 });
 */
export async function drawPages(
  data: Blob,
  { workerSrc, width = 900, limit = 40 }: DrawPagesOptions
): Promise<Blob[]> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
  const bytes = new Uint8Array(await data.arrayBuffer());
  const loading = pdfjs.getDocument({ data: bytes });
  try {
    const document = await loading.promise;
    const count = Math.min(document.numPages, limit);
    const pages: Blob[] = [];
    for (let number = 1; number <= count; number += 1) {
      // Pages are drawn one after another: pdf.js shares one worker, and memory stays at one canvas.
      // oxlint-disable-next-line no-await-in-loop
      const page = await document.getPage(number);
      const natural = page.getViewport({ scale: 1 });
      const scale = (width * Math.min(window.devicePixelRatio || 1, 2)) / natural.width;
      const viewport = page.getViewport({ scale });
      const canvas = window.document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      // oxlint-disable-next-line no-await-in-loop
      await page.render({ canvas, viewport }).promise;
      // oxlint-disable-next-line no-await-in-loop
      const picture = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/png');
      });
      if (picture) {
        pages.push(picture);
      }
    }
    return pages;
  } finally {
    await loading.destroy();
  }
}

/**
 * The first page alone, for a thumbnail of a PDF.
 *
 * @example
 * const thumbnail = await drawFirstPage(file, { workerSrc, width: 160 });
 */
export async function drawFirstPage(
  data: Blob,
  options: Omit<DrawPagesOptions, 'limit'>
): Promise<Blob | null> {
  const pages = await drawPages(data, { ...options, limit: 1 });
  return pages[0] ?? null;
}

/**
 * A `renderPages` for {@link FileViewerDialog}, bound to the product's worker, so the dialog shows a PDF's pages
 * without the root entry ever importing pdf.js.
 *
 * @example
 * const renderPages = pdfPageRenderer({ workerSrc });
 * <FileViewerDialog renderPages={renderPages} … />
 */
export function pdfPageRenderer(options: DrawPagesOptions): (data: Blob) => Promise<Blob[]> {
  return async (data) => await drawPages(data, options);
}
