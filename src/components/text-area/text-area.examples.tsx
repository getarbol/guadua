import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { TextArea } from './text-area';

export const docs: ComponentDocs = {
  title: 'TextArea',
  category: 'Forms',
  description:
    'A few lines outside a form. It takes the height of what is written, from rows to maxRows, and only then scrolls. In a form, field.TextAreaField does the same with a label and its message.',
  examples: [
    {
      title: 'Grows with what is written',
      render: () => <AreaExample />,
    },
  ],
};

const AreaExample = () => {
  const [text, setText] = useState('Paciente refiere cefalea occipital de tres días.');
  return (
    <div className="max-w-[520px]">
      <TextArea label="Nota rápida" value={text} onValueChange={setText} placeholder="Escribe una nota" />
    </div>
  );
};
