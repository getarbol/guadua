import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { useAsk } from './ask';

export const docs: ComponentDocs = {
  title: 'useAsk',
  category: 'Overlays',
  description:
    "Asks in an app dialog and waits for the answer, as `window.confirm` did, so the code that asks reads top to bottom: `if ((await ask(question)) !== 'yes') return;`. It can list what changes, offer a third way out, and do work before it closes.",
  accessibility:
    '`useAsk` opens the same alert dialog as `ConfirmDialog`: focus moves into it and returns to where it was, Escape answers «no», and the answering button carries `data-agent-confirm` when the question is irreversible.',
  examples: [
    {
      title: 'Leaving with unsaved changes',
      description:
        'Lists the dirty fields, offers «Guardar y salir» plus a third way out, and runs `work` before closing. The returned answer is `yes` | `no` | `other`.',
      render: () => <LeavingWithUnsavedChangesExample />,
    },
  ],
};

const LeavingWithUnsavedChangesExample = () => {
  const { ask, dialog } = useAsk();
  const [answer, setAnswer] = useState('');
  const leave = async () => {
    const said = await ask({
      title: '¿Salir sin guardar?',
      description: 'Estos campos tienen cambios que aún no se guardan.',
      details: ['Motivo de consulta', 'Plan'],
      confirmLabel: 'Guardar y salir',
      other: 'Salir sin guardar',
      work: async () => {
        await new Promise((resolve) => {
          window.setTimeout(resolve, 1200);
        });
        return null;
      },
    });
    setAnswer(said);
  };
  return (
    <div className="flex items-center gap-4">
      <Button className={button()} onClick={() => void leave()}>
        Volver a consultas
      </Button>
      {answer && <span className="text-muted text-[14px]">Respuesta: {answer}</span>}
      {dialog}
    </div>
  );
};
