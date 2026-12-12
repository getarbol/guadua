import { useEffect, useState } from 'react';

import { Button } from '../../components/button/button';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { AnswerSources, AnswerText } from './answer-text';

const ANSWER = `La meta de presión arterial para un adulto con hipertensión y diabetes es **menor de 130/80 mmHg** [MinSalud](https://www.minsalud.gov.co/guia-hta.pdf).

| Grupo | Primera línea |
| --- | --- |
| IECA o ARA II | Con albuminuria |
| Tiazida | Sin albuminuria |

- Revisa la creatinina a las 2 semanas.
- Repite la toma en la próxima consulta.

\`\`\`
I10X  Hipertensión esencial
\`\`\``;

const SOURCES = [
  {
    title: 'Guía de práctica clínica de hipertensión arterial primaria',
    url: 'https://www.minsalud.gov.co/guia-hta.pdf',
    date: '2023',
  },
];

function Streaming() {
  const [run, setRun] = useState(0);
  return (
    <Writing
      key={run}
      onAgain={() => {
        setRun((current) => current + 1);
      }}
    />
  );
}

function Writing({ onAgain }: { onAgain: () => void }) {
  const [length, setLength] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setLength((current) => {
        if (current >= ANSWER.length) {
          clearInterval(timer);
          return current;
        }
        return current + 24;
      });
    }, 80);
    return () => {
      clearInterval(timer);
    };
  }, []);
  return (
    <div className="grid max-w-[640px] gap-4">
      <AnswerSources.Provider value={SOURCES}>
        <AnswerText text={ANSWER.slice(0, length)} streaming={length < ANSWER.length} />
      </AnswerSources.Provider>
      <Button className={button({ size: 'sm' })} onClick={onAgain}>
        Escribir de nuevo
      </Button>
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'AnswerText',
  category: 'Chat',
  description:
    'An assistant’s answer in Markdown, as a person reads it: tables, lists, code with a copy button and every link a citation pill. While it streams, words flow in and each paragraph fades in once.',
  examples: [
    {
      title: 'A finished answer',
      description:
        'Wrap it in `AnswerSources.Provider` so a citation previews the page’s title and date. Raw HTML, images and non-web links are never drawn.',
      render: () => (
        <div className="max-w-[640px]">
          <AnswerSources.Provider value={SOURCES}>
            <AnswerText text={ANSWER} />
          </AnswerSources.Provider>
        </div>
      ),
    },
    {
      title: 'Streaming',
      description: '`streaming` while text is still arriving.',
      render: () => <Streaming />,
    },
  ],
};
