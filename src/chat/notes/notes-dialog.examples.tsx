import { useState } from 'react';

import { Button } from '../../components/button/button';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_NOTES, later } from '../sample-conversation';
import { NotesDialog } from './notes-dialog';

function Memory() {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(SAMPLE_NOTES);
  return (
    <>
      <Button
        className={button({ tone: 'line' })}
        onClick={() => {
          setOpen(true);
        }}
      >
        Memoria
      </Button>
      <NotesDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        notes={notes}
        onForget={async (note) => {
          setNotes((current) => current.filter((item) => item.id !== note.id));
          return await later(true as const);
        }}
      />
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'NotesDialog',
  category: 'Chat',
  description:
    'What the assistant remembers because the person asked it to: their own notes and their organization’s, each one forgotten after asking.',
  examples: [{ title: 'What it remembers', render: () => <Memory /> }],
};
