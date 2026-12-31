/**
 * @arbol-ai/guadua/audio: the browser's microphone, made calm to use. `useAudioRecorder` records a session (and, in
 * Chrome and Edge, another tab's sound) while handing the product live PCM; `useDictation` turns a few spoken sentences
 * into text; `useSpeech` reads answers aloud through the product's voice. No peers beyond React; the product brings
 * the transcriber and the voice as functions. The PCM worklet is published beside it as
 * `@arbol-ai/guadua/audio/pcm-capture.worklet.js`.
 */
export { useAudioRecorder } from './audio/use-audio-recorder';
export type {
  AudioRecorderOptions,
  FinishedRecording,
  MicrophonePhase,
  RecorderEnd,
  RecorderPhase,
  TabPhase,
} from './audio/use-audio-recorder';
export { isMicrophoneProblem, microphoneProblem } from './audio/microphone';
export type { MicrophoneProblem } from './audio/microphone';
export { canShareTabAudio, recordingBrowser } from './audio/recording-browser';
export type { RecordingBrowser } from './audio/recording-browser';

export { DICTATION_ENGLISH, DICTATION_SPANISH, useDictation } from './audio/use-dictation';
export type { DictationLabels, DictationState } from './audio/use-dictation';

export {
  SPANISH_UNITS,
  SpeechReader,
  createSpeech,
  piecesOf,
  speakableText,
  useSpeech,
} from './audio/use-speech';
export type { SpeechOptions, SpeechState, SpokenUnit, Synthesize } from './audio/use-speech';
