import { useState } from 'react';

import { Button } from '../../components/button/button';
import { Modal } from '../../components/modal/modal';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { DialogActions } from './dialog-actions';

function Refused() {
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };
  return (
    <>
      <Button
        className={button()}
        onClick={() => {
          setOpen(true);
        }}
      >
        Renombrar sede
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Renombrar sede"
        footer={
          <DialogActions
            submitLabel="Guardar"
            onSubmit={close}
            onCancel={close}
            error="Ya hay una sede con ese nombre"
          />
        }
      >
        <p className="m-0 text-[15px]">Sede El Poblado</p>
      </Modal>
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'DialogActions',
  category: 'Overlays',
  description:
    'The foot of a dialog with a form: what the server refused, once, in coral, then «Cancelar» and the button that sends, the main one last. `FormDialog` and `FormSheet` draw it.',
  accessibility:
    'The refusal is an alert, heard as it appears; the send button is last and keeps its size while it shows its spinner. An irreversible send carries `data-agent-confirm` (`agentConfirm`).',
  examples: [{ title: 'A refused write', render: () => <Refused /> }],
};
