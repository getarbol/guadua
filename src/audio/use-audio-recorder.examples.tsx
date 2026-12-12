import { useState } from 'react';

import { Button } from '../components/button/button';
import { button } from '../components/recipes';
import type { ComponentDocs } from '../docs/component-docs';
import { useAudioRecorder } from './use-audio-recorder';

const PHASES: Record<string, string> = {
  idle: 'Lista para grabar',
  asking: 'Pidiendo el micrófono…',
  recording: 'Grabando',
  paused: 'En pausa',
  denied: 'Sin permiso para el micrófono',
  missing: 'No hay micrófono',
  busy: 'Otro programa usa el micrófono',
  unavailable: 'Este navegador no puede grabar aquí',
};

function Recorder() {
  const [frames, setFrames] = useState(0);
  const [audio, setAudio] = useState<string | null>(null);
  const recorder = useAudioRecorder({
    onPcm: () => {
      setFrames((current) => current + 1);
    },
  });
  const recording = recorder.phase === 'recording' || recorder.phase === 'paused';
  return (
    <div className="grid max-w-[480px] gap-3 text-[14px]">
      <p>
        {PHASES[recorder.phase] ?? recorder.phase} · {recorder.seconds} s · {frames} trozos de PCM
      </p>
      <div className="flex flex-wrap gap-2">
        {!recording && (
          <Button className={button({ tone: 'ink', size: 'sm' })} onClick={() => void recorder.start()}>
            Grabar
          </Button>
        )}
        {recorder.phase === 'recording' && (
          <Button className={button({ size: 'sm' })} onClick={recorder.pause}>
            Pausar
          </Button>
        )}
        {recorder.phase === 'paused' && (
          <Button className={button({ size: 'sm' })} onClick={recorder.resume}>
            Seguir
          </Button>
        )}
        {recording && (
          <Button
            className={button({ size: 'sm' })}
            onClick={async () => {
              const done = await recorder.finish();
              setAudio(done ? URL.createObjectURL(done.audio) : null);
              setFrames(0);
            }}
          >
            Terminar
          </Button>
        )}
      </div>
      {audio && (
        <audio controls src={audio}>
          <track kind="captions" />
        </audio>
      )}
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'useAudioRecorder',
  category: 'Media',
  description:
    'Records a session from the microphone (and, in Chrome and Edge, another tab’s sound) into one file while handing the product live PCM. Every microphone problem is a phase, never an exception; a lost microphone is replaced and a closed tab pauses with the reason.',
  examples: [
    {
      title: 'Record, pause, finish',
      description:
        'Asks for the microphone. In Chrome and Edge, `prepareTabAudio` and `shareTabAudio` add a call’s sound before `start`.',
      render: () => <Recorder />,
    },
  ],
};
