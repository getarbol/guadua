import type { ComponentDocs } from '../docs/component-docs';
import { piecesOf, speakableText } from './use-speech';

const ANSWER = `## Control

La presión fue **148/92 mmHg** [MinSalud](https://www.minsalud.gov.co/guia.pdf).

- Losartán 50 mg cada 12 horas
- Creatinina de 1,1 mg/dL`;

export const docs: ComponentDocs = {
  title: 'useSpeech',
  category: 'Media',
  description:
    'Reads answers aloud through the product’s voice, sentence by sentence, while they are still being written. `speakableText` and `piecesOf` decide what is said and in which pieces.',
  examples: [
    {
      title: 'What a voice says of an answer',
      description: 'Marks, addresses and short citations are dropped; units are said in words.',
      render: () => (
        <div className="grid max-w-[640px] gap-3 text-[14px]">
          <pre className="bg-paper overflow-x-auto rounded-xl p-3 font-mono text-[13px]">{ANSWER}</pre>
          <ol className="list-decimal ps-5">
            {piecesOf(speakableText(ANSWER), true).map((piece) => (
              <li key={piece}>{piece}</li>
            ))}
          </ol>
        </div>
      ),
    },
  ],
};
