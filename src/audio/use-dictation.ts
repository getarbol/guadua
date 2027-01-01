import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

import { reportFailure } from '../report';

/** The words dictation says on its own when it cannot write what was said. */
export interface DictationLabels {
  /** Transcribing failed. */
  failed: string;
  /** Nothing was heard. */
  silent: string;
  /** The microphone was refused. */
  denied: string;
  /** This browser cannot record. */
  unsupported: string;
}

/** The dictation's words in Spanish (Colombia), its default. */
export const DICTATION_SPANISH: DictationLabels = {
  failed: 'No se pudo transcribir el dictado',
  silent: 'No se detectó voz',
  denied: 'Sin permiso de micrófono',
  unsupported: 'Este navegador no permite grabar audio',
};

/** The dictation's words in English. */
export const DICTATION_ENGLISH: DictationLabels = {
  failed: 'The dictation could not be transcribed',
  silent: 'No speech detected',
  denied: 'No microphone permission',
  unsupported: 'This browser cannot record audio',
};

const MEDIA_TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];

/** Where dictation stands: waiting, hearing the person, or writing what they said. */
export type DictationState = 'idle' | 'listening' | 'writing';

type Listening = { recorder: MediaRecorder; stream: MediaStream; startedAt: number };

/** Lets the microphone go: its light turns off. */
function releaseListening(listening: RefObject<Listening | null>) {
  for (const track of listening.current?.stream.getTracks() ?? []) {
    track.stop();
  }
  listening.current = null;
}

/** Ends the listening; the recorder's `stop` event then writes what was said. */
function stopListening(listening: RefObject<Listening | null>) {
  const { current } = listening;
  if (!current || current.recorder.state === 'inactive') {
    return;
  }
  current.recorder.stop();
}

/**
 * Speaking instead of typing: `start` listens on the microphone, `stop` ends it, and what was said is sent to
 * `transcribe` and handed to `onText`. It stops by itself at `maxSeconds`. A microphone refused, a browser that cannot
 * record, a failed transcription or silence end in `refusal`, a sentence to show by the field, never an exception.
 * Leaving the page mid-sentence drops what was heard.
 *
 * @example
 * const dictation = useDictation({
 *   transcribe: (audio) => api.transcribe(audio),
 *   onText: (text) => form.setFieldValue('question', (current) => `${current} ${text}`.trim()),
 * });
 * <Button onClick={dictation.state === 'listening' ? dictation.stop : dictation.start}>…</Button>
 */
export function useDictation({
  transcribe,
  onText,
  maxSeconds = 240,
  labels,
}: {
  /** Writes what was said; resolves the text, or rejects when it cannot. */
  transcribe: (audio: Blob) => Promise<string>;
  /** Receives what was said, trimmed and never empty. */
  onText: (text: string) => void;
  /** The longest a person may speak at once. Default four minutes. */
  maxSeconds?: number;
  /** The refusals' words. Default Spanish (Colombia). */
  labels?: Partial<DictationLabels>;
}) {
  const words = { ...DICTATION_SPANISH, ...labels };
  const listening = useRef<Listening | null>(null);
  const dropped = useRef(false);
  const transcriber = useRef(transcribe);
  const receiver = useRef(onText);
  useEffect(() => {
    transcriber.current = transcribe;
    receiver.current = onText;
  });
  const [state, setState] = useState<DictationState>('idle');
  const [seconds, setSeconds] = useState(0);
  const [refusal, setRefusal] = useState<string | null>(null);

  const release = () => {
    releaseListening(listening);
  };

  const write = async (audio: Blob) => {
    const text = await transcriber.current(audio).catch((error: unknown) => {
      reportFailure('dictation.transcribe', error);
      return null;
    });
    setState('idle');
    if (text === null) {
      setRefusal(words.failed);
      return;
    }
    const said = text.trim();
    if (!said) {
      setRefusal(words.silent);
      return;
    }
    receiver.current(said);
  };

  const stop = () => {
    stopListening(listening);
  };

  const start = async () => {
    setRefusal(null);
    const devices = navigator.mediaDevices;
    if (!devices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRefusal(words.unsupported);
      return;
    }
    const stream = await devices
      .getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      .catch((error: unknown) => {
        reportFailure('dictation.microphone', error);
        return null;
      });
    if (!stream) {
      setRefusal(words.denied);
      return;
    }
    const mimeType = MEDIA_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: Blob[] = [];
    recorder.addEventListener('dataavailable', (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    });
    recorder.addEventListener('stop', () => {
      release();
      if (dropped.current) {
        return;
      }
      setState('writing');
      void write(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
    });
    listening.current = { recorder, stream, startedAt: Date.now() };
    recorder.start();
    setSeconds(0);
    setState('listening');
  };

  useEffect(() => {
    if (state !== 'listening') {
      return;
    }
    const timer = setInterval(() => {
      const startedAt = listening.current?.startedAt ?? Date.now();
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(elapsed);
      if (elapsed >= maxSeconds) {
        stopListening(listening);
      }
    }, 250);
    return () => {
      clearInterval(timer);
    };
  }, [state, maxSeconds]);

  useEffect(
    () => () => {
      const { current } = listening;
      dropped.current = true;
      if (current && current.recorder.state !== 'inactive') {
        current.recorder.stop();
      }
      releaseListening(listening);
    },
    []
  );

  return {
    state,
    /** Seconds the person has been speaking. */
    seconds,
    /** Why the last attempt wrote nothing, or null. */
    refusal,
    start: () => void start(),
    stop,
  };
}
