import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { ApprovalAnswered, ApprovalCard, ApprovalDock } from './approval-card';
import type { PendingApproval } from './approval-card';
import { fieldsOf } from './describe';

const NAMES = { label: 'Medicamento', dosage: 'Cómo lo toma', startedOn: 'Desde', notes: 'Notas' };

const MEDICATION = fieldsOf(
  {
    patientId: 'pat_1',
    body: { label: 'Losartán 50 mg', dosage: 'Una tableta cada 12 horas', startedOn: '2026-12-04' },
  },
  { names: NAMES }
);

const PENDING: PendingApproval[] = [
  { id: 'a', title: 'Agregar un medicamento', fields: MEDICATION },
  {
    id: 'b',
    title: 'Agregar un problema',
    fields: fieldsOf(
      { label: 'Hipertensión arterial', coding: 'I10X' },
      { names: { label: 'Problema', coding: 'Código' } }
    ),
  },
  {
    id: 'c',
    title: 'Actualizar la consulta',
    fields: fieldsOf({ notes: 'Control en un mes' }, { names: NAMES }),
  },
];

function Single() {
  const [busy, setBusy] = useState<false | 'approve' | 'reject'>(false);
  const [answer, setAnswer] = useState<boolean | null>(null);
  if (answer !== null) {
    return <ApprovalAnswered title="Agregar un medicamento" approved={answer} />;
  }
  const answerWith = (approve: boolean) => {
    setBusy(approve ? 'approve' : 'reject');
    setTimeout(() => {
      setAnswer(approve);
    }, 800);
  };
  return (
    <div className="shadow-control max-w-[440px] rounded-[22px] bg-white px-4 py-3">
      <ApprovalCard
        title="Agregar un medicamento"
        fields={MEDICATION}
        busy={busy}
        onApprove={() => {
          answerWith(true);
        }}
        onReject={() => {
          answerWith(false);
        }}
      />
    </div>
  );
}

function Dock() {
  const [pending, setPending] = useState(PENDING);
  return (
    <div className="max-w-[440px]">
      <ApprovalDock
        approvals={pending}
        onAnswer={async (ids) => {
          await new Promise((resolve) => {
            setTimeout(resolve, 700);
          });
          setPending((current) => current.filter((item) => !ids.includes(item.id)));
          return true;
        }}
      />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'ApprovalCard',
  category: 'Chat',
  description:
    'A change an assistant asks to make, waiting for the person’s answer: what it does, the values it saves in words, and the two answers. `ApprovalDock` docks several above the message field.',
  accessibility:
    "Each change waits in a region named for it; its approving button carries `data-agent-confirm` with the change's title, so another agent waits for a person. A refused answer is an alert.",
  examples: [
    {
      title: 'One change',
      description:
        '`fieldsOf` turns a tool call’s input into fields, with the product’s own `names` and `values`.',
      render: () => <Single />,
    },
    {
      title: 'A dock of changes',
      description: 'Several changes answer one by one or all at once; the dock fades out when nothing waits.',
      render: () => <Dock />,
    },
  ],
};
