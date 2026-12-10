import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { MarkdownEditor } from './markdown-editor';

export const docs: ComponentDocs = {
  title: 'MarkdownEditor',
  category: 'Forms',
  description:
    'Where a long text is written: the person sees it formatted as they type (#  a title, -  a list, >  a quote) and the value is Markdown. From @arbol-ai/guadua/markdown; the editor loads on its own and the text shows as it will look until it arrives.',
  examples: [
    {
      title: 'Card',
      description:
        'The default: a framed field with its toolbar always above. Pasted Markdown arrives formatted, and an agent can replace, add to or empty the text through ui-sdk like a person typing.',
      render: () => <CardExample />,
    },
    {
      title: 'Inline, with a caption and a limit',
      description:
        'A card that names itself; its toolbar docks at its foot only while it is written in, so a page of many fields stays quiet. Near `maxLength` it counts the characters, in coral closer still.',
      render: () => <InlineExample />,
    },
    {
      title: 'Written times',
      description:
        'With `clock`, each line keeps the second of a recording in which it was first written; `showTimes` draws them in a gutter. Type a few lines to see them.',
      render: () => <TimesExample />,
    },
  ],
};

const CARD_TEXT = `## Plan

Control en **4 semanas** con resultados de laboratorio.

- Losartán 50 mg cada 12 horas
- Dieta baja en sodio
- Caminar 30 minutos al día

> Consultar antes si aparece dolor de cabeza intenso o mareo.`;

const CardExample = () => {
  const [text, setText] = useState(CARD_TEXT);
  return (
    <div className="max-w-[560px]">
      <MarkdownEditor label="Indicaciones" value={text} onChange={setText} lang="es" />
    </div>
  );
};

const InlineExample = () => {
  const [text, setText] = useState(
    'Paciente de 58 años que consulta por tos seca de tres semanas, sin fiebre. Refiere empeoramiento nocturno.'
  );
  return (
    <div className="max-w-[560px]">
      <MarkdownEditor
        label="Motivo de consulta"
        caption="Motivo de consulta"
        variant="inline"
        value={text}
        onChange={setText}
        maxLength={140}
        lang="es"
        placeholder="Qué trae al paciente hoy"
      />
    </div>
  );
};

const TimesExample = () => {
  const [text, setText] = useState('');
  // The recording started when the example was drawn: each line takes the second it was first written.
  const [startedAt] = useState(() => Date.now());
  return (
    <div className="max-w-[560px]">
      <MarkdownEditor
        label="Notas de la consulta"
        variant="inline"
        value={text}
        onChange={setText}
        clock={() => (Date.now() - startedAt) / 1000}
        showTimes
        lang="es"
        placeholder="Escribe lo que el paciente cuenta"
      />
    </div>
  );
};
