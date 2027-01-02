import { useEffect, useRef, useState } from 'react';

import { reportFailure } from '../report';
import { microphoneProblem } from './microphone';
import type { MicrophoneProblem } from './microphone';
import { canShareTabAudio } from './recording-browser';

/** Speech at 32 kbit/s in Opus: clear for a transcriber, an hour in about 15 MB. */
const BITS_PER_SECOND = 32_000;
const MAX_SECONDS = 60 * 60;
const MAX_BYTES = 15 * 1024 * 1024;

/**
 * The PCM worklet, published beside this module. Bundlers (Vite, Rollup, webpack, esbuild) copy a file named this way
 * into the build; a product whose dev server pre-bundles Guadua passes `workletUrl` instead.
 *
 * Resolved only when recording starts (never at module load): Cloudflare Workers and other SSR hosts reject
 * `new URL(…, import.meta.url)` for this relative asset while rendering docs.
 */
const defaultWorkletUrl = (): URL => new URL('pcm-capture.worklet.js', import.meta.url);

const MICROPHONE = { audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } } as const;

const MEDIA_TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];

const TAB_CAPTURE = {
  video: { displaySurface: 'browser', frameRate: 1 },
  audio: true,
  selfBrowserSurface: 'exclude',
  surfaceSwitching: 'exclude',
  monitorTypeSurfaces: 'exclude',
  systemAudio: 'exclude',
  windowAudio: 'exclude',
} as const;

/** Asking for the microphone, or why it could not be used. */
export type MicrophonePhase = 'asking' | MicrophoneProblem;
/**
 * Where sharing another tab's sound stands: `tab-prepare` before the browser's picker, `tab-choosing` while it is open,
 * `tab-ready` with a tab that has sound, or why it failed (no support, refused, a window or screen instead of a tab, a
 * tab without sound, the tab closed, anything else).
 */
export type TabPhase =
  | 'tab-prepare'
  | 'tab-choosing'
  | 'tab-ready'
  | 'tab-unsupported'
  | 'tab-denied'
  | 'tab-wrong-source'
  | 'tab-no-audio'
  | 'tab-ended'
  | 'tab-failed';
/** Where the recorder stands. */
export type RecorderPhase = 'idle' | 'recording' | 'paused' | MicrophonePhase | TabPhase;

/**
 * Why a recording stopped on its own and holds what it has: the length or size limit (`full`), the microphone gone
 * with no other to take its place (`lost`), the shared tab closed (`tab-lost`), or the browser's recorder failed.
 */
export type RecorderEnd = 'full' | 'lost' | 'tab-lost' | 'recorder-error';

interface Setup {
  tab: MediaStream | null;
  microphone: MediaStream | null;
  context: AudioContext | null;
}

/** A finished recording: its audio, and whether it holds the whole session (no microphone was replaced). */
export interface FinishedRecording {
  audio: Blob;
  whole: boolean;
}

interface Session {
  microphone: MediaStream;

  input: MediaStreamAudioSourceNode;

  localEnded: boolean;
  recorder: MediaRecorder;
  context: AudioContext;

  capture: AudioWorkletNode | null;
  stopped: Promise<void>;
  chunks: Blob[];
  bytes: number;

  recordedMs: number;
  since: number | null;
  timer: number;
  ended: boolean;
}

function elapsedMs(session: Session): number {
  const running = session.since === null ? 0 : performance.now() - session.since;
  return session.recordedMs + running;
}

function stopTracks(stream: MediaStream | null): void {
  for (const track of stream?.getTracks() ?? []) {
    track.stop();
  }
}

function closeAudio(context: AudioContext | null): void {
  if (context && context.state !== 'closed') {
    void context.close().catch(() => undefined);
  }
}

function releasePendingMicrophone(setup: Setup): void {
  stopTracks(setup.microphone);
  setup.microphone = null;
  closeAudio(setup.context);
  setup.context = null;
}

function releaseTab(setup: Setup): void {
  stopTracks(setup.tab);
  setup.tab = null;
}

function release(session: Session): void {
  window.clearInterval(session.timer);
  session.capture?.disconnect();
  stopTracks(session.microphone);
  stopTracks(session.recorder.stream);
  closeAudio(session.context);
}

function mediaError(error: unknown): string {
  return error instanceof DOMException ? error.name : '';
}

async function connectCapture(
  context: AudioContext,
  source: AudioNode,
  workletUrl: string | URL,
  onPcm: (samples: Int16Array) => void
): Promise<AudioWorkletNode | null> {
  try {
    await context.audioWorklet.addModule(workletUrl);

    const capture = new AudioWorkletNode(context, 'guadua-pcm-capture', {
      numberOfInputs: 1,
      numberOfOutputs: 0,
      channelCount: 1,
      channelCountMode: 'explicit',
    });
    capture.port.addEventListener(
      'message',
      (event: MessageEvent<{ type?: string; samples?: Int16Array }>) => {
        if (event.data.type === 'pcm' && event.data.samples) {
          onPcm(event.data.samples);
        }
      }
    );
    capture.port.start();
    source.connect(capture);
    return capture;
  } catch {
    return null;
  }
}

async function flushCapture(capture: AudioWorkletNode | null): Promise<void> {
  if (!capture) {
    return;
  }
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, 500);
    capture.port.addEventListener('message', (event: MessageEvent<{ type?: string }>) => {
      if (event.data.type === 'flushed') {
        window.clearTimeout(timer);
        resolve();
      }
    });
    // eslint-disable-next-line unicorn/require-post-message-target-origin -- a MessagePort takes no origin
    capture.port.postMessage({ type: 'flush' });
  });
}

/** Whether this browser has what recording needs: the microphone, a recorder and the Web Audio API. */
function canRecordHere(): boolean {
  return (
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof AudioContext !== 'undefined'
  );
}

/** A new audio graph, or null when the browser refuses one. */
function openAudio(): AudioContext | null {
  try {
    return new AudioContext();
  } catch {
    return null;
  }
}

/** Why a session with a tab's sound cannot start now: the audio would not run, or the tab already closed. */
function tabProblem(
  ready: boolean,
  context: AudioContext,
  tab: MediaStream
): 'unavailable' | 'tab-ended' | null {
  if (!ready || context.state !== 'running') {
    return 'unavailable';
  }
  if (tab.getTracks().some((track) => track.readyState === 'ended')) {
    return 'tab-ended';
  }
  return null;
}

function connectMeter(context: AudioContext, source: AudioNode): AnalyserNode {
  const analyser = context.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);
  return analyser;
}

/** What a product asks of the recorder. Every option may be left out. */
export interface AudioRecorderOptions {
  /** Receives the sound as it is recorded: mono 16-bit PCM at 16 kHz, a tenth of a second at a time. */
  onPcm?: (samples: Int16Array) => void;
  /** The browser suspended the audio for a moment (a call, the system): the PCM has a gap there. */
  onGap?: () => void;
  /** The input the person chose, when they chose one; the system's own when it is gone. */
  microphoneId?: () => string | null;
  /** The longest recording, in seconds. Default one hour. */
  maxSeconds?: number;
  /** The largest recording, in bytes. Default 15 MB. */
  maxBytes?: number;
  /** The audio's bit rate. Default 32 kbit/s. */
  bitsPerSecond?: number;
  /** Where the PCM worklet is served from, when the default address next to this module does not reach it. */
  workletUrl?: string | URL;
}

/** The microphone's constraints, with the chosen input preferred, never required: a missing one falls back. */
function microphoneConstraints(id: string | null | undefined): MediaStreamConstraints {
  if (!id) {
    return MICROPHONE;
  }
  return { audio: { ...MICROPHONE.audio, deviceId: { ideal: id } } };
}

/**
 * Records from the microphone, and optionally from another tab's sound mixed in (a video call shared from Chrome or
 * Edge), into one compressed file, while handing the sound to the product as PCM for live captions. It keeps what was
 * recorded when something goes wrong: a microphone unplugged mid-session is replaced by the system's own, a closed tab
 * or the length limit pauses the recording with `ended` saying why, and `finish` returns the audio either way.
 *
 * Plain recording: `start`, `pause`/`resume`, `finish`. With a tab's sound: `prepareTabAudio` (the product explains
 * what to choose), `shareTabAudio` (the browser's picker, inside the person's tap), then `start`. Every microphone
 * problem is a phase (`denied`, `missing`, `busy`, `unavailable`), never an exception.
 *
 * @example
 * const recorder = useAudioRecorder({ onPcm: (samples) => socket.send(samples) });
 * <Button onClick={() => void recorder.start()}>Grabar</Button>
 * const done = await recorder.finish(); // { audio, whole }
 */
export function useAudioRecorder({
  onPcm,
  onGap,
  microphoneId,
  maxSeconds = MAX_SECONDS,
  maxBytes = MAX_BYTES,
  bitsPerSecond = BITS_PER_SECOND,
  workletUrl,
}: AudioRecorderOptions = {}) {
  const resolveWorkletUrl = () => workletUrl ?? defaultWorkletUrl();
  const [phase, setPhase] = useState<RecorderPhase>('idle');
  const [tabAudio, setTabAudio] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [ended, setEnded] = useState<RecorderEnd | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [tabAnalyser, setTabAnalyser] = useState<AnalyserNode | null>(null);
  const [microphoneChanged, setMicrophoneChanged] = useState(false);
  const setup = useRef<Setup>({ tab: null, microphone: null, context: null });
  const session = useRef<Session | null>(null);

  const attempt = useRef(0);
  const pcm = useRef(onPcm);
  const gap = useRef(onGap);
  useEffect(() => {
    pcm.current = onPcm;
    gap.current = onGap;
  });

  useEffect(
    () => () => {
      attempt.current += 1;
      releasePendingMicrophone(setup.current);
      releaseTab(setup.current);
      if (session.current) {
        release(session.current);
        session.current = null;
      }
    },
    []
  );

  const hold = (reason?: RecorderEnd) => {
    const { current } = session;
    if (!current || current.ended) {
      return;
    }
    if (current.since !== null) {
      current.recordedMs += performance.now() - current.since;
      current.since = null;
    }
    if (current.recorder.state === 'recording') {
      current.recorder.pause();
    }
    // eslint-disable-next-line unicorn/require-post-message-target-origin -- a MessagePort takes no origin
    current.capture?.port.postMessage({ type: 'pause' });
    setPhase('paused');
    if (reason) {
      current.ended = true;
      window.clearInterval(current.timer);
      releaseTab(setup.current);

      if (current.recorder.stream !== current.microphone) {
        stopTracks(current.microphone);
      }
      setEnded(reason);
    }
  };

  const prepareTabAudio = () => {
    if (session.current) {
      return;
    }
    attempt.current += 1;
    releasePendingMicrophone(setup.current);
    releaseTab(setup.current);
    setTabAudio(true);
    setPhase(canShareTabAudio() ? 'tab-prepare' : 'tab-unsupported');
  };

  const shareTabAudio = async () => {
    if (phase === 'tab-choosing' || session.current) {
      return;
    }
    if (!canShareTabAudio()) {
      setPhase('tab-unsupported');
      return;
    }
    const pending = setup.current;
    attempt.current += 1;
    const mine = attempt.current;
    setPhase('tab-choosing');
    let tab: MediaStream;
    try {
      tab = await navigator.mediaDevices.getDisplayMedia(TAB_CAPTURE);
    } catch (error) {
      if (attempt.current === mine) {
        setPhase(mediaError(error) === 'NotAllowedError' ? 'tab-denied' : 'tab-failed');
      }
      return;
    }
    if (attempt.current !== mine) {
      stopTracks(tab);
      return;
    }
    const [surface] = tab.getVideoTracks();
    const [audio] = tab.getAudioTracks();

    if (surface?.getSettings().displaySurface !== 'browser') {
      stopTracks(tab);
      setPhase('tab-wrong-source');
      return;
    }
    if (!audio || audio.readyState !== 'live') {
      stopTracks(tab);
      setPhase('tab-no-audio');
      return;
    }
    if (surface.readyState !== 'live') {
      stopTracks(tab);
      setPhase('tab-ended');
      return;
    }
    pending.tab = tab;
    const lostTab = () => {
      if (pending.tab !== tab) {
        return;
      }
      releaseTab(pending);
      if (session.current) {
        hold('tab-lost');
        return;
      }
      attempt.current += 1;
      releasePendingMicrophone(pending);
      setPhase('tab-ended');
    };
    surface.addEventListener('ended', lostTab, { once: true });
    audio.addEventListener('ended', lostTab, { once: true });
    setPhase('tab-ready');
  };

  const start = async () => {
    if (session.current) {
      return;
    }
    const pending = setup.current;
    attempt.current += 1;
    const mine = attempt.current;
    releasePendingMicrophone(pending);
    const call = pending.tab;
    if (tabAudio && !call) {
      setPhase('tab-ended');
      return;
    }
    const devices = navigator.mediaDevices;
    const context = canRecordHere() ? openAudio() : null;
    if (!context) {
      setPhase('unavailable');
      return;
    }
    setPhase('asking');
    pending.context = context;
    const resumed = context
      .resume()
      .then(() => true)
      .catch(() => false);
    let microphone: MediaStream;
    try {
      microphone = await devices.getUserMedia(microphoneConstraints(microphoneId?.()));
    } catch (error) {
      if (attempt.current === mine) {
        releasePendingMicrophone(pending);
        setPhase(microphoneProblem(error));
      }
      return;
    }
    if (attempt.current !== mine) {
      stopTracks(microphone);
      return;
    }
    pending.microphone = microphone;
    if (call) {
      const ready = await resumed;
      if (attempt.current !== mine) {
        return;
      }
      const problem = tabProblem(ready, context, call);
      if (problem) {
        releasePendingMicrophone(pending);
        if (problem === 'tab-ended') {
          releaseTab(pending);
        }
        setPhase(problem);
        return;
      }
    }
    if (!microphone.getAudioTracks().some((track) => track.readyState === 'live')) {
      releasePendingMicrophone(pending);
      setPhase('missing');
      return;
    }
    try {
      const input = context.createMediaStreamSource(microphone);
      const meter = connectMeter(context, input);
      let stream = microphone;
      let tabMeter: AnalyserNode | null = null;
      let mix: GainNode | null = null;
      if (call) {
        const tabInput = context.createMediaStreamSource(call);
        mix = context.createGain();
        mix.gain.value = 0.5;
        const output = context.createMediaStreamDestination();
        output.channelCount = 1;
        input.connect(mix);
        tabInput.connect(mix);
        mix.connect(output);
        ({ stream } = output);
        tabMeter = connectMeter(context, tabInput);
      }

      const capture = await connectCapture(context, mix ?? input, resolveWorkletUrl(), (samples) =>
        pcm.current?.(samples)
      );
      if (attempt.current !== mine) {
        capture?.disconnect();
        stopTracks(microphone);
        closeAudio(context);
        return;
      }
      const mimeType = MEDIA_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: bitsPerSecond });
      const current: Session = {
        microphone,
        input,
        localEnded: false,
        recorder,
        context,
        capture,
        stopped: new Promise((resolve) => {
          recorder.addEventListener(
            'stop',
            () => {
              resolve();
            },
            { once: true }
          );
        }),
        chunks: [],
        bytes: 0,
        recordedMs: 0,
        since: performance.now(),
        timer: 0,
        ended: false,
      };
      recorder.addEventListener('dataavailable', (event) => {
        current.chunks.push(event.data);
        current.bytes += event.data.size;
      });
      const end = (reason: RecorderEnd) => {
        if (session.current === current) {
          hold(reason);
        }
      };
      recorder.addEventListener(
        'error',
        (event) => {
          reportFailure('audio.record', 'error' in event ? event.error : event);
          end('recorder-error');
        },
        { once: true }
      );
      const watchMicrophone = (heard: MediaStream) => {
        for (const track of heard.getAudioTracks()) {
          track.addEventListener('ended', () => void replaceMicrophone(heard), { once: true });
        }
      };

      const replaceMicrophone = async (gone: MediaStream) => {
        if (session.current !== current || current.ended || current.microphone !== gone) {
          return;
        }
        if (!capture) {
          end('lost');
          return;
        }
        const next = await devices.getUserMedia(MICROPHONE).catch((error: unknown) => {
          reportFailure('audio.replaceMicrophone', error);
          return null;
        });
        if (session.current !== current || current.ended) {
          stopTracks(next);
          return;
        }
        if (!next?.getAudioTracks().some((track) => track.readyState === 'live')) {
          stopTracks(next);
          end('lost');
          return;
        }
        const source = context.createMediaStreamSource(next);
        current.input.disconnect();
        source.connect(meter);
        source.connect(mix ?? capture);
        stopTracks(gone);
        current.input = source;
        current.microphone = next;

        // eslint-disable-next-line react-hooks/todo -- the recorder works without React Compiler optimization.
        current.localEnded ||= !mix;
        watchMicrophone(next);
        setMicrophoneChanged(true);
      };
      watchMicrophone(microphone);
      context.addEventListener('statechange', () => {
        if (context.state === 'running' || session.current !== current || current.ended) {
          return;
        }
        if (call) {
          end('recorder-error');
          return;
        }

        gap.current?.();
        void context.resume().catch(() => undefined);
      });
      recorder.start(1000);
      current.timer = window.setInterval(() => {
        const elapsed = elapsedMs(current);
        setSeconds(Math.floor(elapsed / 1000));
        if (elapsed >= maxSeconds * 1000 || current.bytes >= maxBytes) {
          hold('full');
        }
      }, 500);
      session.current = current;
      pending.context = null;
      pending.microphone = null;
      setSeconds(0);
      setEnded(null);
      setMicrophoneChanged(false);
      setAnalyser(meter);
      setTabAnalyser(tabMeter);
      setPhase('recording');
    } catch {
      releasePendingMicrophone(pending);
      setPhase('unavailable');
    }
  };

  const resume = () => {
    const { current } = session;
    if (!current || ended || current.since !== null) {
      return;
    }
    if (current.recorder.state === 'paused') {
      current.recorder.resume();
    } else if (!current.localEnded) {
      return;
    }

    void current.context.resume().catch(() => undefined);
    // eslint-disable-next-line unicorn/require-post-message-target-origin -- a MessagePort takes no origin
    current.capture?.port.postMessage({ type: 'resume' });
    current.since = performance.now();
    setPhase('recording');
  };

  const stop = () => {
    attempt.current += 1;
    const { current } = session;
    session.current = null;
    if (current) {
      release(current);
    }
    releasePendingMicrophone(setup.current);
    releaseTab(setup.current);
    setAnalyser(null);
    setTabAnalyser(null);
    setTabAudio(false);
    setPhase('idle');
  };

  const finish = async (): Promise<FinishedRecording | null> => {
    const { current } = session;
    if (!current) {
      return null;
    }
    const { recorder } = current;
    await flushCapture(current.capture);
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }

    await current.stopped;
    const audio = new Blob(current.chunks, { type: recorder.mimeType });
    const whole = !current.localEnded;
    stop();
    return { audio, whole };
  };

  return {
    phase,
    /** Seconds recorded, pauses left out. */
    seconds,
    /** Why the recording stopped on its own, or null. */
    ended,
    /** The microphone's level, for a meter; null while not recording. */
    analyser,
    /** The shared tab's level, when one is mixed in. */
    tabAnalyser,
    /** The microphone was replaced mid-session: the product may say so. */
    microphoneChanged,
    /** A tab's sound is part of this session. */
    tabAudio,
    prepareTabAudio,
    shareTabAudio,
    start,
    pause: () => {
      hold();
    },
    resume,
    cancel: stop,
    finish,
  };
}
