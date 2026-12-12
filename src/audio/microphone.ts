/**
 * Why the microphone could not be used, from the error `getUserMedia` threw: `denied` (the person or the site's
 * settings refused it), `missing` (no input, or none matching), `busy` (another program holds it) or `unavailable`
 * (anything else, an insecure page included). A product words each one; the recorder reports them as its phase.
 */
export type MicrophoneProblem = 'denied' | 'missing' | 'busy' | 'unavailable';

/**
 * Whether a recorder's phase is one of the microphone's problems.
 *
 * @example
 * if (isMicrophoneProblem(recorder.phase)) showHelp(recorder.phase);
 */
export function isMicrophoneProblem(phase: string): phase is MicrophoneProblem {
  return phase === 'denied' || phase === 'missing' || phase === 'busy' || phase === 'unavailable';
}

/**
 * Classifies the error `getUserMedia` threw, by the DOMException names browsers use for each cause.
 *
 * @example
 * const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch((error) => {
 *   setProblem(microphoneProblem(error));
 *   return null;
 * });
 */
export function microphoneProblem(error: unknown): MicrophoneProblem {
  const name = error instanceof DOMException ? error.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError': {
      return 'denied';
    }
    case 'NotFoundError':
    case 'OverconstrainedError': {
      return 'missing';
    }
    case 'NotReadableError':
    case 'AbortError': {
      return 'busy';
    }
    default: {
      return 'unavailable';
    }
  }
}
