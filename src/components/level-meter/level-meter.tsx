import { useEffect, useState } from 'react';

/** How much of the loudness each bar takes: the middle one moves most, as a voice's wave does. */
const BARS = [0.45, 0.8, 1, 0.65, 0.35];

/** How often the meter reads the microphone, in milliseconds: often enough to follow a voice, rarely enough to rest. */
const READ_EVERY_MS = 90;

/**
 * How loud a microphone hears, as a small wave of five bars that moves with the voice: the proof that it is
 * recording. It reads an `AnalyserNode` the product connected to its stream, or a loudness (0 to 1) it measured
 * elsewhere. At rest the bars keep the shape of a wave, so the meter reads as one; inactive they turn grey.
 *
 * @example
 * <LevelMeter analyser={analyser} active={state === 'recording'} label="El micrófono te escucha" />
 */
export function LevelMeter({
  analyser,
  level,
  active,
  label,
}: {
  /** The microphone's analyser; read every 90 ms while `active`. */
  analyser?: AnalyserNode | null;
  /** The loudness already measured elsewhere (0 to 1), used when there is no analyser. */
  level?: number;
  /** Recording now: the bars are ink and move. */
  active: boolean;
  /** What the meter hears, for a pointer that rests on it. */
  label?: string;
}) {
  const [measured, setLoudness] = useState(0);
  let loudness = measured;
  if (!analyser && level !== undefined) {
    loudness = active ? Math.min(1, Math.max(0, level)) : 0;
  }
  useEffect(() => {
    if (!analyser || !active) {
      setLoudness(0);
      return;
    }
    const samples = new Uint8Array(analyser.fftSize);
    const timer = window.setInterval(() => {
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) {
        const offset = (sample - 128) / 128;
        sum += offset * offset;
      }
      // Speech at arm's length is quiet for a microphone: its loudness is stretched to fill the bars.
      setLoudness(Math.min(1, Math.sqrt(sum / samples.length) * 6));
    }, READ_EVERY_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [analyser, active]);
  return (
    <span
      className="flex h-10 w-9 shrink-0 items-center justify-center gap-[3px]"
      aria-hidden="true"
      title={label}
    >
      {BARS.map((share, index) => (
        <span
          // The bars have no identity: each place takes its share of the loudness.
          // oxlint-disable-next-line react/no-array-index-key
          key={index}
          className={`w-[2.5px] rounded-full transition-[height] duration-100 ${active ? 'bg-ink' : 'bg-line-2'}`}
          style={{ height: `${Math.round(4 + share * 8 + loudness * share * 10)}px` }}
        />
      ))}
    </span>
  );
}

/**
 * Three gold bars for a voice read aloud: they move while it is heard (`playing`) and breathe while the next sentence
 * arrives. Decoration beside a control that says what it does.
 *
 * @example
 * <Button aria-label="Detener la lectura">{reading ? <SpeakingBars playing={playing} /> : <Icon name="volume-2" />}</Button>
 */
export function SpeakingBars({ playing }: { playing: boolean }) {
  return (
    <span className="flex h-3 items-center gap-[2px]" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <span
          key={bar}
          className={`bg-bloom w-[2.5px] rounded-full ${
            playing ? 'motion-safe:animate-voice-bar h-3' : 'h-1 motion-safe:animate-pulse'
          }`}
          style={{ animationDelay: `${bar * 140}ms` }}
        />
      ))}
    </span>
  );
}
