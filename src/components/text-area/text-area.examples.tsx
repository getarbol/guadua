import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { TextArea } from './text-area';

export const docs: ComponentDocs = {
  title: 'TextArea',
  category: 'Forms',
  description:
    'A few lines outside a form. It takes the height of what is written, from rows to maxRows, and only then scrolls. In a form, field.TextAreaField does the same with a label and its message.',
  accessibility:
    'A text area named by its label (a placeholder is an example, never its name). `InlineTextArea` and `TextAreaRoot` leave the keyboard to the screen that uses them.',
  examples: [
    {
      title: 'Grows with what is written',
      render: () => <AreaExample />,
    },
    {
      title: 'Plain, inside a cell',
      render: () => <PlainExample />,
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

const PlainExample = () => {
  const [text, setText] = useState('');
  return (
    <div className="border-hairline max-w-[320px] rounded-xl border p-3">
      <TextArea
        variant="plain"
        label="Ejemplo 1"
        value={text}
        onValueChange={setText}
        placeholder="Un ejemplo de lo que se escribe aquí"
      />
    </div>
  );
};
