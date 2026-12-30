import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useChatSettings } from '../chat-context';
import { DocumentsDialog } from '../documents/documents-dialog';
import { chatErrorText } from '../eve/resources';
import { NotesDialog } from '../notes/notes-dialog';
import { saveFile } from '../save-file';
import { AssistantPermission } from './assistant-consent';
import { useAssistant } from './assistant-context';
import { FootButton } from './foot-button';

/**
 * What the assistant keeps, in rows under the history: the documents it made, once there is one, what it remembers and
 * the person's permission. An assistant whose server cannot answer one of them does not offer it.
 */
export function AssistantKeeps() {
  const { assistant, person } = useAssistant();
  const { labels } = useChatSettings();
  const client = useQueryClient();
  const [open, setOpen] = useState<'library' | 'notes' | null>(null);
  const documents = useQuery(assistant.library(person));
  const notes = useQuery({ ...assistant.notes(person), enabled: open === 'notes' });
  const close = () => {
    setOpen(null);
  };
  /** Deletes one and reads its list again; a refusal says why. */
  const remove = async (kept: 'library' | 'notes', work: Promise<void>) => {
    try {
      await work;
    } catch (error) {
      return chatErrorText(error);
    }
    await client.invalidateQueries({ queryKey: assistant[kept](person).queryKey });
    return true as const;
  };
  return (
    <div className="grid gap-0.5 p-3 pt-0">
      {(documents.data?.length ?? 0) > 0 && (
        <FootButton
          icon="file-text"
          onClick={() => {
            setOpen('library');
          }}
        >
          {labels.library}
        </FootButton>
      )}
      <FootButton
        icon="text-quote"
        onClick={() => {
          setOpen('notes');
        }}
      >
        {labels.memory}
      </FootButton>
      {assistant.consents !== false && <AssistantPermission />}
      <DocumentsDialog
        open={open === 'library'}
        onClose={close}
        documents={documents.data}
        failed={documents.isError}
        onDownload={async ({ id, name }) => {
          saveFile(await assistant.resources.readDocument(id), name);
        }}
        onDelete={async ({ id }) => await remove('library', assistant.resources.deleteDocument(id))}
      />
      <NotesDialog
        open={open === 'notes'}
        onClose={close}
        notes={notes.data}
        failed={notes.isError}
        onForget={async ({ id }) => await remove('notes', assistant.resources.forgetNote(id))}
      />
    </div>
  );
}
