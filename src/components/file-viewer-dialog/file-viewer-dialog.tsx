import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from '@ui-sdk/react/dialog';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { Orbit } from '../working-indicator/working-indicator';

/** The words of a {@link FileViewerDialog}, in Spanish by default. */
export interface FileViewerLabels {
  close: string;
  download: string;
  /** The file could not be read or drawn. */
  unavailable: string;
  /** A kind of file the viewer cannot show. */
  downloadOnly: string;
  /** What a screen reader hears while the file arrives. */
  loading: string;
  /** A PDF page's description. */
  page: (name: string, page: number) => string;
}

const LABELS: FileViewerLabels = {
  close: 'Cerrar',
  download: 'Descargar',
  unavailable: 'No se pudo abrir el documento. Inténtalo de nuevo en un momento.',
  downloadOnly: 'Este documento no se puede mostrar aquí. Descárgalo para abrirlo.',
  loading: 'Abriendo el documento',
  page: (name, page) => `${name}, página ${page}`,
};

const PDF = 'application/pdf';

type Pages =
  | { state: 'idle' }
  | { state: 'drawing' }
  | { state: 'drawn'; pages: Blob[] }
  | { state: 'failed' };

/** An address for a blob while it is shown, revoked when it goes. */
function useObjectUrl(blob: Blob | null): string | null {
  const [address, setAddress] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) {
      setAddress(null);
      return;
    }
    const created = URL.createObjectURL(blob);
    setAddress(created);
    return () => {
      URL.revokeObjectURL(created);
    };
  }, [blob]);
  return address;
}

/** A PDF's pages drawn by `renderPages`, again whenever the file changes. */
function usePages(blob: Blob | null, renderPages: ((data: Blob) => Promise<Blob[]>) | undefined): Pages {
  const [pages, setPages] = useState<Pages>({ state: 'idle' });
  useEffect(() => {
    if (!blob || !renderPages) {
      setPages({ state: 'idle' });
      return;
    }
    let current = true;
    setPages({ state: 'drawing' });
    const draw = async () => {
      try {
        const drawn = await renderPages(blob);
        if (current) {
          setPages({ state: 'drawn', pages: drawn });
        }
      } catch {
        if (current) {
          setPages({ state: 'failed' });
        }
      }
    };
    void draw();
    return () => {
      current = false;
    };
  }, [blob, renderPages]);
  return pages;
}

/**
 * A file shown in place, over the page, as a photo viewer shows it: an image at its size, a PDF's pages one under the
 * other, on a dark ground with its name, its download and the product's own actions above it. A click on the dark
 * space, Escape or the X close it. The file arrives as a `Blob` (from memory or the API); while it is on its way,
 * `loading` shows the orbit. PDF pages are drawn by `renderPages` (`pdfPageRenderer` from `@arbol-ai/guadua/pdf`),
 * so the root entry never loads pdf.js; without it a PDF opens in the browser's own viewer. The last file stays while
 * the dialog closes, so it fades out with it.
 *
 * @example
 * <FileViewerDialog
 *   open={viewed !== null}
 *   onOpenChange={(open) => !open && setViewed(null)}
 *   file={viewed?.file ?? null}
 *   name={viewed?.name ?? ''}
 *   renderPages={renderPages}
 *   actions={<Button className={button({ size: 'sm' })}>Preguntar sobre esto</Button>}
 * />
 */
export function FileViewerDialog({
  open,
  onOpenChange,
  file,
  name,
  mediaType,
  loading = false,
  failed = false,
  actions,
  renderPages,
  labels,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The file, or `null` while it arrives. */
  file: Blob | null;
  /** Its name: the title, the download's name and the pages' description. */
  name: string;
  /** Its media type when the blob has none (a file read back from storage). Default: the blob's own. */
  mediaType?: string;
  /** The file is on its way. */
  loading?: boolean;
  /** The file could not be read. */
  failed?: boolean;
  /** The product's actions on the file, before the download (light buttons on the dark ground). */
  actions?: ReactNode;
  /** Draws a PDF's pages as pictures (`pdfPageRenderer`). Without it a PDF shows in the browser's viewer. */
  renderPages?: (data: Blob) => Promise<Blob[]>;
  labels?: Partial<FileViewerLabels>;
}) {
  const words = { ...LABELS, ...labels };
  const [shown, setShown] = useState<{ file: Blob | null; name: string; mediaType: string }>({
    file,
    name,
    mediaType: mediaType ?? file?.type ?? '',
  });
  useEffect(() => {
    if (open) {
      setShown({ file, name, mediaType: mediaType ?? file?.type ?? '' });
    }
  }, [open, file, name, mediaType]);
  const [kind = ''] = shown.mediaType.split(';');
  // A blob read back without a type keeps the one given, so the browser shows it for what it is.
  const blob = useMemo(
    () => (shown.file && !shown.file.type && kind ? new Blob([shown.file], { type: kind }) : shown.file),
    [shown.file, kind]
  );
  const address = useObjectUrl(blob);
  const image = kind.startsWith('image/');
  const pdf = kind === PDF;
  const pages = usePages(pdf ? blob : null, renderPages);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogContent className="on-shell ease-brand fixed inset-0 z-50 flex flex-col transition-[opacity,scale] duration-250 outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
        <header className="flex h-14 shrink-0 items-center gap-2 px-3 text-white sm:px-5">
          <Icon name={image ? 'file' : 'file-text'} className="shrink-0 text-white/70" />
          <DialogTitle className="min-w-0 flex-1 truncate text-[15px] font-medium">{shown.name}</DialogTitle>
          {actions}
          {address && (
            <a
              href={address}
              download={shown.name}
              aria-label={words.download}
              className="grid size-9 place-items-center rounded-full text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white"
            >
              <Icon name="download" size={18} />
            </a>
          )}
          <DialogClose
            aria-label={words.close}
            className="grid size-9 place-items-center rounded-full text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white"
          >
            <Icon name="x" size={18} />
          </DialogClose>
        </header>
        {/* A click on the dark space around the file closes it, as on a photo viewer; Escape and the X are its
            keyboard ways out. */}
        <div
          role="presentation"
          className="grid min-h-0 flex-1 place-items-center px-3 pb-3 sm:px-8 sm:pb-8"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onOpenChange(false);
            }
          }}
        >
          <FileBody
            address={address}
            name={shown.name}
            kind={kind}
            pages={pages}
            loading={loading}
            failed={failed}
            drawsPages={renderPages !== undefined}
            words={words}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** What the dark ground holds: the orbit while the file arrives, the file, or why it cannot be shown. */
function FileBody({
  address,
  name,
  kind,
  pages,
  loading,
  failed,
  drawsPages,
  words,
}: {
  address: string | null;
  name: string;
  kind: string;
  pages: Pages;
  loading: boolean;
  failed: boolean;
  drawsPages: boolean;
  words: FileViewerLabels;
}) {
  const image = kind.startsWith('image/');
  const pdf = kind === PDF;
  if (failed || pages.state === 'failed') {
    return <p className="text-[14px] text-white/80">{words.unavailable}</p>;
  }
  const drawing = pdf && drawsPages && pages.state !== 'drawn';
  if (loading || !address || drawing) {
    return (
      <span role="status" aria-label={words.loading}>
        <Orbit className="size-6" />
      </span>
    );
  }
  if (image) {
    return (
      <img src={address} alt={name} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
    );
  }
  if (pages.state === 'drawn') {
    return <PdfPages pages={pages.pages} name={name} describe={words.page} />;
  }
  if (pdf) {
    // Without drawn pages a PDF opens in the browser's own viewer; where there is none, its words say to download.
    return (
      <object data={address} type={PDF} className="size-full rounded-lg bg-white" aria-label={name}>
        <p className="p-6 text-center text-[15px]">{words.downloadOnly}</p>
      </object>
    );
  }
  return <p className="max-w-[44ch] text-center text-[15px] text-white/80">{words.downloadOnly}</p>;
}

function PdfPages({
  pages,
  name,
  describe,
}: {
  pages: Blob[];
  name: string;
  describe: (name: string, page: number) => string;
}) {
  const [addresses, setAddresses] = useState<string[]>([]);
  useEffect(() => {
    const created = pages.map((page) => URL.createObjectURL(page));
    setAddresses(created);
    return () => {
      for (const address of created) {
        URL.revokeObjectURL(address);
      }
    };
  }, [pages]);
  return (
    <div className="size-full overflow-y-auto overscroll-contain">
      <div className="mx-auto flex max-w-[900px] flex-col gap-3 pb-2">
        {addresses.map((address, index) => (
          <img
            key={address}
            src={address}
            alt={describe(name, index + 1)}
            className="w-full rounded-md bg-white shadow-2xl"
          />
        ))}
      </div>
    </div>
  );
}
