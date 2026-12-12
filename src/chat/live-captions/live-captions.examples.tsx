import { useEffect, useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { LiveCaptions } from './live-captions';

const SAID = [
  'Buenos días, ¿cómo ha seguido con la presión?',
  'Mejor, doctor, aunque en las mañanas me sigue doliendo la cabeza.',
  '¿Se ha tomado el losartán todos los días?',
  'Casi todos, se me olvidó el fin de semana.',
  'Bueno, vamos a tomarle la presión otra vez.',
];

function Heard() {
  const [count, setCount] = useState(1);
  useEffect(() => {
    const timer = setInterval(() => {
      setCount((current) => (current >= SAID.length ? 1 : current + 1));
    }, 1800);
    return () => {
      clearInterval(timer);
    };
  }, []);
  return (
    <div data-scroller className="h-56 max-w-[640px] overflow-y-auto">
      <LiveCaptions lines={SAID.slice(0, count - 1)} partial={SAID[count - 1]?.slice(0, 24)} />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'LiveCaptions',
  category: 'Media',
  description:
    'Everything heard so far, line by line, with the line still being heard fainter. It follows the newest words while the reader is at the end and stays still while they read higher up.',
  examples: [
    { title: 'While recording', render: () => <Heard /> },
    {
      title: 'Before anyone speaks, and when captions stop',
      render: () => (
        <div className="grid max-w-[640px] gap-6">
          <LiveCaptions lines={[]} />
          <LiveCaptions
            lines={['Buenos días.']}
            notice="Sin conexión: la grabación sigue, los subtítulos volverán."
          />
        </div>
      ),
    },
  ],
};
