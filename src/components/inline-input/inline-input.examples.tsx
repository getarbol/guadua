import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { InlineInput } from './inline-input';

export const docs: ComponentDocs = {
  title: 'InlineInput',
  category: 'Forms',
  description:
    "ui-sdk's input with no box: words written in place, on a line the screen draws. Every prop of the part reaches it.",
  accessibility:
    'A bare ui-sdk input: the screen that writes in place decides what Enter and Escape do. It has no visible label, so name it with `aria-label`.',
  examples: [
    {
      title: 'A name written in place',
      render: () => <NameExample />,
    },
  ],
};

const NameExample = () => {
  const [name, setName] = useState('Antecedentes');
  return (
    <InlineInput
      aria-label="Nombre de la sección"
      className="title-serif placeholder:text-faint hover:border-line-2 focus:border-ink border-b border-transparent bg-transparent text-[22px] leading-[1.2] outline-none"
      value={name}
      onValueChange={setName}
    />
  );
};
