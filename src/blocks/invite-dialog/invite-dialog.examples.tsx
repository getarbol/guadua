import { useState } from 'react';

import { Button } from '../../components/button/button';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { InviteDialog } from './invite-dialog';

const GROUPS = [
  {
    key: 'roles',
    items: [
      { value: 'admin', label: 'Administrador', description: 'Todo, también quién entra' },
      { value: 'clinician', label: 'Profesional', description: 'Atiende y escribe en la historia' },
      { value: 'front-desk', label: 'Recepción', description: 'Agenda y datos de contacto' },
    ],
  },
];

async function wait() {
  return await new Promise((resolve) => {
    setTimeout(resolve, 600);
  });
}

function Invite({ multiple }: { multiple: boolean }) {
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
        Invitar personas
      </Button>
      <InviteDialog
        open={open}
        onClose={close}
        groups={GROUPS}
        multiple={multiple}
        defaultAccess={multiple ? [] : ['front-desk']}
        onSubmit={async () => {
          await wait();
          close();
          return [];
        }}
      />
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'InviteDialog',
  category: 'Forms',
  description:
    'People into an organization: their addresses, as many as are pasted, and the roles they start with (AccessPicker). onSubmit answers with the addresses it could not invite, which stay written. From @arbol-ai/guadua/form.',
  examples: [
    { title: 'Several roles', render: () => <Invite multiple /> },
    { title: 'One role, as an invitation carries', render: () => <Invite multiple={false} /> },
  ],
};
