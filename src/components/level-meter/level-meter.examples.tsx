import { useEffect, useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { LevelMeter, SpeakingBars } from './level-meter';

/** A voice played back from numbers, for the page: no microphone is asked for. */
function Talking() {
  const [level, setLevel] = useState(0.3);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setLevel(Math.random());
    }, 120);
    return () => {
      window.clearInterval(timer);
    };
  }, []);
  return <LevelMeter level={level} active label="El micrófono te escucha" />;
}

export const docs: ComponentDocs = {
  title: 'LevelMeter',
  category: 'Media',
  description:
    'How loud a microphone hears, as a small wave of five bars: the proof that it is recording. SpeakingBars are the gold bars of a voice read aloud.',
  examples: [
    {
      title: 'Recording and at rest',
      render: () => (
        <div className="flex items-center gap-6">
          <Talking />
          <LevelMeter level={0} active={false} />
        </div>
      ),
    },
    {
      title: 'A voice read aloud',
      render: () => (
        <div className="flex items-center gap-6">
          <SpeakingBars playing />
          <SpeakingBars playing={false} />
        </div>
      ),
    },
  ],
};
