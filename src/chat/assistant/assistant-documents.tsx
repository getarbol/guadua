import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { DocumentThumb } from '../attachments/attachment-cards';
import { useChatSettings } from '../chat-context';
import type { ChatAttachOptions } from '../composer/chat-composer';
import type { ChatSentDocument } from '../eve/use-eve-chat';
import type { ChatFile } from '../types';
import { useAssistant } from './assistant-context';
import type { KeptDocuments } from './documents';

/** How the field takes documents, in the chat's words; a document of the conversation is asked about again by its id. */
export function attachOptions(
  documents: KeptDocuments,
  words: Pick<ChatAttachOptions, 'labels' | 'thumbLabels'>
): ChatAttachOptions<ChatSentDocument> {
  return {
    upload: documents.keep,
    ...documents.takes,
    ...words,
    fromFile: ({ id, name, mediaType }) => (id === undefined ? undefined : { id, name, mediaType }),
  };
}

/** A document of the conversation as a thumbnail: a photograph shows itself and a PDF its first page, read back once. */
export function KeptThumb({ file, onRemove }: { file: ChatFile; onRemove?: (() => void) | undefined }) {
  const { assistant, words } = useAssistant();
  const { openFile } = useChatSettings();
  const { documents } = assistant;
  const id = file.id ?? '';
  const shown =
    file.mediaType.startsWith('image/') ||
    (file.mediaType === 'application/pdf' && documents?.thumbnailOf !== undefined);
  const bytes = documents?.bytes(id);
  const stored = useQuery({
    queryKey: bytes?.queryKey ?? ['assistant', 'no-document'],
    queryFn: bytes?.queryFn,
    staleTime: Infinity,
    enabled: documents !== undefined && id !== '' && shown,
  });
  const thumbnail = useThumbnail(stored.data, documents?.thumbnailOf);
  return (
    <DocumentThumb
      name={file.name}
      mediaType={file.mediaType}
      thumbnail={thumbnail}
      onOpen={
        openFile && id
          ? () => {
              openFile(file);
            }
          : undefined
      }
      onRemove={onRemove}
      labels={words.attach?.thumbLabels}
    />
  );
}

/** The address of a document's picture; the one before is let go when it changes or leaves. */
function useThumbnail(data: Blob | undefined, draw: KeptDocuments['thumbnailOf']) {
  const [address, setAddress] = useState<string>();
  useEffect(() => {
    if (!data) {
      return;
    }
    let url: string | undefined;
    let gone = false;
    const show = async () => {
      const picture = await (draw ? draw(data) : data);
      if (picture && !gone) {
        url = URL.createObjectURL(picture);
        setAddress(url);
      }
    };
    show().catch(() => undefined);
    return () => {
      gone = true;
      if (url) {
        URL.revokeObjectURL(url);
      }
      setAddress(undefined);
    };
  }, [data, draw]);
  return address;
}
