/**
 * The audio worklet `useAudioRecorder` loads to hand a product the sound as it is recorded: mono 16-bit PCM at 16 kHz,
 * in frames of a tenth of a second, posted as `{ type: 'pcm', samples }`. It averages the input down to 16 kHz, stops
 * posting while paused, and on `flush` posts what it holds and answers `flushed`. It runs in the AudioWorklet scope,
 * which has no imports and no DOM, so it is its own file, published as `@arbol-ai/guadua/audio/pcm-capture.worklet.js`.
 */
interface WorkletScope {
  sampleRate: number;
  registerProcessor: (name: string, processor: new () => unknown) => void;
  AudioWorkletProcessor: new () => { readonly port: MessagePort };
}

// The AudioWorklet global scope is not in TypeScript's DOM library; these are the three names this file uses.
// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- the worklet scope has no type of its own
const scope = globalThis as unknown as WorkletScope;

const TARGET_RATE = 16_000;
const FRAME_SAMPLES = TARGET_RATE / 10;

class PcmCapture extends scope.AudioWorkletProcessor {
  private readonly step = scope.sampleRate / TARGET_RATE;
  private frame = new Int16Array(FRAME_SAMPLES);
  private filled = 0;

  private position = 0;
  private sum = 0;
  private count = 0;
  private paused = false;

  constructor() {
    super();
    this.port.addEventListener('message', (event: MessageEvent<{ type?: string }>) => {
      const { type } = event.data;
      if (type === 'pause') {
        this.paused = true;
        this.post();
      } else if (type === 'resume') {
        this.paused = false;
      } else if (type === 'flush') {
        this.post();
        // eslint-disable-next-line unicorn/require-post-message-target-origin -- a MessagePort takes no origin
        this.port.postMessage({ type: 'flushed' });
      }
    });
    this.port.start();
  }

  process(inputs: Float32Array[][]): boolean {
    const channel = inputs[0]?.[0];
    if (!channel || this.paused) {
      return true;
    }
    for (const sample of channel) {
      this.sum += sample;
      this.count += 1;
      this.position += 1;
      if (this.position < this.step) {
        continue;
      }
      const mean = this.sum / this.count;
      this.sum = 0;
      this.count = 0;
      const clipped = Math.max(-1, Math.min(1, mean));
      // A device slower than 16 kHz gives fewer samples than the audio takes: each one fills its time.
      while (this.position >= this.step) {
        this.position -= this.step;
        this.frame[this.filled] = clipped < 0 ? clipped * 0x80_00 : clipped * 0x7f_ff;
        this.filled += 1;
        if (this.filled === FRAME_SAMPLES) {
          this.post();
        }
      }
    }
    return true;
  }

  private post(): void {
    if (this.filled === 0) {
      return;
    }
    const piece = this.frame.slice(0, this.filled);
    // eslint-disable-next-line unicorn/require-post-message-target-origin -- a MessagePort takes no origin
    this.port.postMessage({ type: 'pcm', samples: piece }, [piece.buffer]);
    this.frame = new Int16Array(FRAME_SAMPLES);
    this.filled = 0;
  }
}

scope.registerProcessor('guadua-pcm-capture', PcmCapture);
