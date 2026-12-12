import { useState } from 'react';

import { Button } from '../components/button/button';
import { button } from '../components/recipes';
import type { ComponentDocs } from '../docs/component-docs';
import { useDictation } from './use-dictation';

function Dictate() {
  const [text, setText] = useState('');
  const dictation = useDictation({
    // A pretend transcriber: a product sends the audio to its own.
    transcribe: async (audio) => {
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });
      return `(${Math.round(audio.size / 1024)} kB de audio)`;
    },
    onText: (said) => {
      setText((current) => `${current} ${said}`.trim());
    },
  });
  const listening = dictation.state === 'listening';
  return (
    <div className="grid max-w-[480px] gap-2 text-[14px]">
      <p className="text-ink-2 min-h-6">{text || 'Lo que digas aparece aquí.'}</p>
      <Button
        className={button({ tone: listening ? 'ink' : 'line', size: 'sm' })}
        loading={dictation.state === 'writing'}
        onClick={listening ? dictation.stop : dictation.start}
      >
        {listening ? `Terminar de hablar · ${dictation.seconds} s` : 'Dictar'}
      </Button>
      {dictation.refusal && <p className="text-coral-ink text-[13px]">{dictation.refusal}</p>}
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'useDictation',
  category: 'Media',
  description:
    'Speaking instead of typing: listens on the microphone, sends what was said to the product’s transcriber and hands back the text. A refused microphone or silence is a sentence in `refusal`.',
  examples: [{ title: 'Dictate into a field', render: () => <Dictate /> }],
};
