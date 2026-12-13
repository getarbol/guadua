import { useState } from 'react';

import { Button } from '../../components/button/button';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_DOCUMENTS, later } from '../sample-conversation';
import { DocumentsDialog } from './documents-dialog';

function Library() {
  const [open, setOpen] = useState(false);
  const [documents, setDocuments] = useState(SAMPLE_DOCUMENTS);
  return (
    <>
      <Button
        className={button({ tone: 'line' })}
        onClick={() => {
          setOpen(true);
        }}
      >
        Documentos
      </Button>
      <DocumentsDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        documents={documents}
        onDownload={async () => {
          await later(undefined);
        }}
        onDelete={async (document) => {
          setDocuments((current) => current.filter((item) => item.id !== document.id));
          return await later(true as const);
        }}
      />
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'DocumentsDialog',
  category: 'Chat',
  description:
    'The documents the assistant made: the person’s own and their organization’s, each one downloaded or deleted after asking.',
  examples: [{ title: 'The library', render: () => <Library /> }],
};
