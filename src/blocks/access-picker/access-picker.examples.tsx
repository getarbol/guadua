import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { AccessPicker } from './access-picker';
import type { AccessGroup } from './access-picker';

const ROLES: AccessGroup[] = [
  {
    key: 'roles',
    items: [
      { value: 'admin', label: 'Administrador', description: 'Todo, también quién entra' },
      { value: 'clinician', label: 'Profesional', description: 'Atiende y escribe en la historia' },
      { value: 'front-desk', label: 'Recepción', description: 'Agenda y datos de contacto' },
    ],
  },
];

const tile = (letter: string) => (
  <span
    aria-hidden="true"
    className="bg-paper text-ink-2 grid size-6 shrink-0 place-items-center rounded-md text-[12px] font-medium"
  >
    {letter}
  </span>
);

const PERMISSIONS: AccessGroup[] = [
  {
    key: 'agenda',
    name: 'Agenda',
    mark: tile('A'),
    items: [
      { value: 'agenda:appointments:read', label: 'Ver citas', code: 'agenda:appointments:read' },
      {
        value: 'agenda:appointments:write',
        label: 'Agendar y mover citas',
        code: 'agenda:appointments:write',
      },
      { value: 'agenda:professionals:read', label: 'Ver profesionales', code: 'agenda:professionals:read' },
    ],
  },
  {
    key: 'records',
    name: 'Historia clínica',
    mark: tile('H'),
    items: [
      { value: 'records:patients:read', label: 'Ver pacientes', code: 'records:patients:read' },
      {
        value: 'records:notes:write',
        label: 'Escribir notas',
        description: 'Firmadas por quien las escribe',
        code: 'records:notes:write',
      },
      { value: 'records:labs:read', label: 'Ver laboratorios', code: 'records:labs:read' },
      { value: 'records:files:read', label: 'Ver documentos', code: 'records:files:read' },
      { value: 'records:files:write', label: 'Subir documentos', code: 'records:files:write' },
      { value: 'records:export', label: 'Exportar la historia', code: 'records:export' },
    ],
  },
];

function Roles() {
  const [chosen, setChosen] = useState(['clinician']);
  return <AccessPicker label="Roles" groups={ROLES} value={chosen} onChange={setChosen} />;
}

function Permissions() {
  const [chosen, setChosen] = useState<string[]>([]);
  return <AccessPicker label="Permisos" groups={PERMISSIONS} value={chosen} onChange={setChosen} />;
}

function OnePerApplication() {
  const [chosen, setChosen] = useState<string[]>([]);
  return <AccessPicker label="Roles" groups={PERMISSIONS} oneEach value={chosen} onChange={setChosen} />;
}

function One() {
  const [chosen, setChosen] = useState('front-desk');
  return <AccessPicker label="Rol" groups={ROLES} multiple={false} value={chosen} onChange={setChosen} />;
}

export const docs: ComponentDocs = {
  title: 'AccessPicker',
  category: 'Forms',
  description:
    'Roles or permissions to give, under the application each opens: each row its control, with what it is for under it. Past eight a search finds one by name, purpose, code or application; a group takes all or none of its own. Several at once, or one with multiple={false}.',
  examples: [
    { title: 'Roles of an organization', render: () => <Roles /> },
    { title: 'Permissions under their applications', render: () => <Permissions /> },
    { title: 'One of each application', render: () => <OnePerApplication /> },
    { title: 'One role', render: () => <One /> },
  ],
};
