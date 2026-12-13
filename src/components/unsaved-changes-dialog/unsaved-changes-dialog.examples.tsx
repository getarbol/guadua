import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { UnsavedChangesDialog } from './unsaved-changes-dialog';

function Example({ withSave }: { withSave: boolean }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <>
      <Button
        className={button()}
        onClick={() => {
          setOpen(true);
        }}
      >
        Salir de la plantilla
      </Button>
      <UnsavedChangesDialog
        open={open}
        saving={saving}
        changed={['El nombre de la plantilla', 'La sección «Examen físico»']}
        onLeave={() => {
          setOpen(false);
        }}
        onStay={() => {
          setOpen(false);
        }}
        {...(withSave
          ? {
              onSave: () => {
                setSaving(true);
                window.setTimeout(() => {
                  setSaving(false);
                  setOpen(false);
                }, 1200);
              },
            }
          : {})}
      />
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'UnsavedChangesDialog',
  category: 'Overlays',
  description:
    'Asks before leaving a page with unsaved work: leave and lose it, keep editing, or save and leave. The product blocks the navigation with its router and answers it from the dialog.',
  accessibility:
    'An alert dialog: focus moves into it and returns to where it was, Escape stays on the page, and the button that leaves without saving carries `data-agent-confirm`, so an agent asks a person first.',
  examples: [
    { title: 'Save, leave or stay', render: () => <Example withSave /> },
    { title: 'Leave or stay', render: () => <Example withSave={false} /> },
  ],
};
