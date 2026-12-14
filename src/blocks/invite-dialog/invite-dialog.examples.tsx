import { useState } from 'react';

import { Button } from '../../components/button/button';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { InviteDialog } from './invite-dialog';

const GROUPS = [
  {
    key: 'organization',
    name: 'Toda la organización',
    items: [
      { value: 'member', label: 'Miembro', description: 'Entra a la organización' },
      { value: 'admin', label: 'Administrador', description: 'Todo, también quién entra' },
    ],
  },
  {
    key: 'historia',
    name: 'Historia clínica',
    items: [
      { value: 'clinician', label: 'Profesional', description: 'Atiende y escribe en la historia' },
      { value: 'front-desk', label: 'Recepción', description: 'Agenda y datos de contacto' },
    ],
  },
  {
    key: 'reportes',
    name: 'Reportes',
    items: [{ value: 'analyst', label: 'Analista', description: 'Lee los tableros' }],
  },
];

/** People the example organization already has: invented, never real. */
const KNOWN = [
  { email: 'marta@ejemplo.com', name: 'Marta Ruiz' },
  { email: 'paula@ejemplo.com', invitedUntil: '2026-12-20T00:00:00Z' },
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
        Agregar personas
      </Button>
      <InviteDialog
        open={open}
        onClose={close}
        groups={GROUPS}
        known={KNOWN}
        members={multiple ? 'add' : 'skip'}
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
    'People into an organization: the roles under the application each opens (AccessPicker), and each address a row that says what sending does to it. A member is never invited again: members="add" gives them the roles chosen, "skip" leaves them. onSubmit answers with the addresses it could not reach, which stay listed. From @arbol-ai/guadua/form. Try marta@ejemplo.com and paula@ejemplo.com.',
  examples: [
    { title: 'Several roles, members get them too', render: () => <Invite multiple /> },
    {
      title: 'One role, as an invitation carries; members are left',
      render: () => <Invite multiple={false} />,
    },
  ],
};
