/** The browser a page runs in, as far as recording cares: each one asks for the microphone in its own way. */
export type RecordingBrowser = 'safariMobile' | 'mobile' | 'edge' | 'firefox' | 'chrome' | 'safari' | 'other';

/**
 * The browser this page runs in, read from its user agent, so a product can say where its microphone setting is. An
 * iPad that reports itself as a Mac is found by its touch points; Chrome, Edge and Firefox on iOS are `mobile`.
 *
 * @example
 * const help = MICROPHONE_HELP[recordingBrowser()];
 */
export function recordingBrowser(): RecordingBrowser {
  const agent = navigator.userAgent;
  const ios =
    /iPad|iPhone|iPod/u.test(agent) || (agent.includes('Macintosh') && navigator.maxTouchPoints > 1);
  if (ios && !/CriOS|EdgiOS|FxiOS/u.test(agent)) {
    return 'safariMobile';
  }
  if (ios || agent.includes('Android')) {
    return 'mobile';
  }
  if (agent.includes('Edg/')) {
    return 'edge';
  }
  if (agent.includes('Firefox/')) {
    return 'firefox';
  }
  if (agent.includes('Chrome/')) {
    return 'chrome';
  }
  return agent.includes('Safari/') ? 'safari' : 'other';
}

/**
 * Whether this browser can share another tab's sound (a video call's) with the page: only Chrome and Edge on a desk
 * offer a tab's audio to `getDisplayMedia`.
 *
 * @example
 * {canShareTabAudio() && <Button onClick={recorder.prepareTabAudio}>Grabar una videollamada</Button>}
 */
export function canShareTabAudio(): boolean {
  const browser = recordingBrowser();
  return (
    (browser === 'chrome' || browser === 'edge') &&
    typeof navigator.mediaDevices?.getDisplayMedia === 'function'
  );
}
