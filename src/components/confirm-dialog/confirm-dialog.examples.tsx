import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { ConfirmDialog } from './confirm-dialog';

export const docs: ComponentDocs = {
  title: 'ConfirmDialog',
  category: 'Overlays',
  description:
    'Asks before an action, in one quiet block: the serif title, the fact it needs, the answers. While `busy` nothing closes it, so a half-done deletion is never walked away from. What cannot be undone is answered in coral.',
  examples: [
    {
      title: 'Before something that cannot be undone',
      description:
        'Open with a `danger` button; answer with coral (`danger` on the dialog). `busy` blocks dismiss while the delete runs; `agentConfirm` names the irreversible step for ui-sdk agents.',
      render: () => <BeforeSomethingThatCannotBeUndoneExample />,
    },
  ],
};

const BeforeSomethingThatCannotBeUndoneExample = () => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const remove = () => {
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setOpen(false);
    }, 1400);
  };
  return (
    <>
      <Button
        className={button({ tone: 'danger' })}
        onClick={() => {
          setOpen(true);
        }}
      >
        Eliminar plantilla
      </Button>
      <ConfirmDialog
        open={open}
        title="¿Eliminar «Control de hipertensión»?"
        description="Las consultas que ya la usaron la conservan. No se puede deshacer."
        confirmLabel="Eliminar"
        danger
        busy={busy}
        agentConfirm="Elimina la plantilla Control de hipertensión"
        onConfirm={remove}
        onCancel={() => {
          setOpen(false);
        }}
      />
    </>
  );
};
