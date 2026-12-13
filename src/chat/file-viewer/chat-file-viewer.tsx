import { useEffect, useRef, useState } from 'react';

import { Button } from '../../components/button/button';
import { FileViewerDialog } from '../../components/file-viewer-dialog/file-viewer-dialog';
import { Icon } from '../../components/icon/icon';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import type { ChatFile } from '../types';

/**
 * A document of the chat, shown in place over the conversation, as ChatGPT and Claude do: a photograph at its size, a
 * PDF as its pages one under the other (`renderPages`, such as `drawPages` from `@arbol-ai/guadua/pdf`). From there it
 * can be asked about again (`onAskAbout`): it goes back in the field, so a document sent earlier needs no second upload.
 *
 * The product reads the file (`readFile`); Guadua never fetches.
 *
 * @example
 * <ChatFileViewer file={viewing} onClose={() => setViewing(null)} readFile={(file) => api.document(file.id)} />
 */
export function ChatFileViewer({
  file,
  onClose,
  readFile,
  renderPages,
  onAskAbout,
  labels,
}: {
  /** The document shown, or null when the viewer is closed. */
  file: ChatFile | null;
  onClose: () => void;
  /** Reads a document's bytes; rejects when it cannot. */
  readFile: (file: ChatFile) => Promise<Blob>;
  /** Draws a PDF's pages as images. Without it, a PDF shows the browser's own reader. */
  renderPages?: ((data: Blob) => Promise<Blob[]>) | undefined;
  /** Puts a kept document back in the field with the next question. */
  onAskAbout?: ((file: ChatFile) => void) | undefined;
  /** The viewer's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  const [read, setRead] = useState<{ file: ChatFile; data: Blob | null; failed: boolean } | null>(null);
  // The viewer reads again only when another document is opened, with the product's latest reader.
  const reader = useRef(readFile);
  useEffect(() => {
    reader.current = readFile;
  });
  useEffect(() => {
    if (!file) {
      setRead(null);
      return;
    }
    let current = true;
    setRead({ file, data: null, failed: false });
    const load = async () => {
      const data = await reader.current(file).catch(() => null);
      if (current) {
        setRead({ file, data, failed: data === null });
      }
    };
    void load();
    return () => {
      current = false;
    };
  }, [file]);
  const data = read?.file === file ? read.data : null;
  const failed = read?.file === file && read.failed;
  return (
    <FileViewerDialog
      open={file !== null}
      onOpenChange={(next) => {
        if (!next) {
          onClose();
        }
      }}
      file={data}
      name={file?.name ?? ''}
      mediaType={file?.mediaType}
      loading={data === null && !failed}
      failed={failed}
      renderPages={renderPages}
      actions={
        file?.id &&
        onAskAbout && (
          // A round icon on a phone's narrow header, its words beside it from a tablet on.
          <Button
            aria-label={words.askAbout}
            onClick={() => {
              onAskAbout(file);
              onClose();
            }}
            className="inline-flex size-9 items-center justify-center gap-2 rounded-full bg-white text-[14px] font-medium text-black transition-opacity hover:opacity-90 sm:h-9 sm:w-auto sm:px-4"
          >
            <Icon name="message-circle" />
            <span className="hidden sm:inline">{words.askAbout}</span>
          </Button>
        )
      }
      labels={{
        close: words.close,
        download: words.viewerDownload,
        unavailable: words.viewerUnavailable,
        page: words.viewerPage,
      }}
    />
  );
}
