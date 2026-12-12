import { useEffect, useState, useSyncExternalStore } from 'react';

/** Where the voice stands. */
export interface SpeechState {
  /** The answer being read, or null. */
  key: string | null;
  status: 'idle' | 'loading' | 'playing';
  /** Whether the next answers are read as they arrive. */
  following: boolean;
}

/**
 * The product's voice: the audio of one piece of text, given the text around it so the intonation joins up. Resolves
 * null (or rejects) when it cannot; that piece is skipped, never retried in a loop.
 */
export type Synthesize = (
  text: string,
  context: { previous?: string | undefined; next?: string | undefined }
) => Promise<Blob | null>;

/** What a {@link SpeechReader} needs. */
export interface SpeechOptions {
  synthesize: Synthesize;
}

/** Sentences kept in memory: a long conversation's worth. */
const CACHE_SIZE = 200;
/** Short sentences are joined, so the voice does not pause after every few words. */
const MIN_PIECE = 70;
const MAX_PIECE = 600;
/** How many sentences are asked for ahead of the one heard. */
const AHEAD = 2;

/** A twentieth of a second of silence, played on the person's tap so the browser lets the voice play after it. */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

/** A unit a voice should say in words, after a number: its pattern and its replacement. */
export type SpokenUnit = readonly [RegExp, string];

/** Units a doctor writes and a Spanish voice should say in words, after a number. */
export const SPANISH_UNITS: readonly SpokenUnit[] = [
  [/(\d)\s*mg\/dL\b/giu, '$1 miligramos por decilitro'],
  [/(\d)\s*g\/dL\b/giu, '$1 gramos por decilitro'],
  [/(\d)\s*mmHg\b/giu, '$1 milímetros de mercurio'],
  [/(\d)\s*mEq\/L\b/giu, '$1 miliequivalentes por litro'],
  [/(\d)\s*mcg\b/giu, '$1 microgramos'],
  [/(\d)\s*mg\b/giu, '$1 miligramos'],
  [/(\d)\s*kg\b/giu, '$1 kilos'],
  [/(\d)\s*ml\b/giu, '$1 mililitros'],
  [/(\d)\s*lpm\b/giu, '$1 latidos por minuto'],
];

/**
 * What a voice should say of a Markdown answer: words, without marks, links' addresses, images or code; a table read
 * row by row without its header; every line ended as a sentence; and units after a number said in words.
 *
 * @example
 * speakableText('**PA** 148/92 mmHg [MinSalud](https://minsalud.gov.co)');
 * // 'PA 148/92 milímetros de mercurio.'
 */
export function speakableText(markdown: string, units: readonly SpokenUnit[] = SPANISH_UNITS): string {
  const lines: string[] = [];
  let inCode = false;
  let inTable = false;
  for (const raw of markdown.split('\n')) {
    if (raw.trim().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      continue;
    }
    let line = raw.trim();
    if (/^\|?[\s:|-]+\|?$/u.test(line) && line.includes('-')) {
      continue;
    }
    if (line.startsWith('|')) {
      // A table is read row by row, without its header: «IECA o ARA II: primera línea en la mayoría».
      const header = !inTable;
      inTable = true;
      if (header) {
        continue;
      }
      const cells = line
        .split('|')
        .map((cell) => cell.trim())
        .filter(Boolean);
      line = cells.length === 2 ? `${cells[0]}: ${cells[1]}` : cells.join(', ');
    } else {
      inTable = false;
    }
    line = line
      .replaceAll(/!\[[^\]]*\]\([^)]*\)/gu, '')
      // A source cited by its short name («MinSalud») is a chip to look at, not words to hear.
      .replaceAll(/\s*\[([^\]\s]+(?:\s[^\]\s]+){0,2})\]\(https?:[^)]*\)/gu, '')
      .replaceAll(/\[([^\]]+)\]\([^)]*\)/gu, '$1')
      .replaceAll(/https?:\/\/\S+/gu, '')
      .replace(/^#{1,6}\s+/u, '')
      .replace(/^>\s?/u, '')
      .replace(/^(?:[-*+]|\d+[.)])\s+/u, '')
      .replaceAll(/[*_`~]+/gu, '')
      .trim();
    if (!line) {
      continue;
    }
    // A heading or an item without its own ending is said as a sentence.
    lines.push(/[.!?…:;,]$/u.test(line) ? line : `${line}.`);
  }
  let text = lines.join(' ');
  for (const [unit, words] of units) {
    text = text.replaceAll(unit, words);
  }
  return text.replaceAll(/\s+/gu, ' ').trim();
}

/**
 * The pieces a voice is asked for, each a sentence or a few (the first one short, so the voice starts soon); while the
 * text is still being written its last sentence is held back, because it may still grow.
 *
 * @example
 * piecesOf(speakableText(answer), done);
 */
export function piecesOf(text: string, done: boolean): string[] {
  const sentences = text.split(/(?<=[.!?…])\s+/u).filter(Boolean);
  if (!done) {
    // The last sentence may still be growing.
    sentences.pop();
  }
  const pieces: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    const joined = current ? `${current} ${sentence}` : sentence;
    // The first piece is short, so the voice starts as soon as it can.
    const room = pieces.length === 0 ? MIN_PIECE / 2 : MIN_PIECE;
    if (current && joined.length > MAX_PIECE) {
      pieces.push(current);
      current = sentence;
      continue;
    }
    current = joined;
    if (current.length >= room) {
      pieces.push(current);
      current = '';
    }
  }
  if (current && done) {
    pieces.push(current);
  }
  return pieces.map((piece) => piece.slice(0, MAX_PIECE));
}

/**
 * Reads answers aloud through a product's voice (`synthesize`), sentence by sentence: the first is heard while the next
 * ones are on their way, and an answer still being written is read as its sentences end, so listening never waits for
 * the whole answer. Each sentence's audio stays in memory (the last 200), so listening again costs nothing; nothing is
 * stored on the device. Once the person listens, it keeps reading the answers that follow until they stop it.
 *
 * Make one per product (`createSpeech`) when several answers share the voice, and read it with {@link useSpeech}.
 */
export class SpeechReader {
  state: SpeechState = { key: null, status: 'idle', following: false };
  /** The product's voice. Replaceable, so a hook can keep the latest one. */
  synthesize: Synthesize;
  private readonly listeners = new Set<() => void>();
  private readonly cache = new Map<string, Promise<Blob | null>>();
  private audio: HTMLAudioElement | null = null;
  private pieces: string[] = [];
  private done = false;
  private run = 0;
  private wake: (() => void) | null = null;
  /** The answer read last, so it is not read again when it reports itself complete. */
  private finished: string | null = null;

  constructor({ synthesize }: SpeechOptions) {
    this.synthesize = synthesize;
  }

  /** Replaces the voice; what is already cached stays. */
  setVoice(synthesize: Synthesize) {
    this.synthesize = synthesize;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  snapshot = () => this.state;

  /** The person asks for an answer to be read: from its start, and the next ones after it. */
  speak(key: string, markdown: string, done: boolean) {
    this.unlock();
    this.start(key, markdown, done);
    this.set({ following: true });
  }

  /** The person stops the voice, and with it the reading of the next answers. */
  stop() {
    this.run += 1;
    this.audio?.pause();
    this.wakeUp();
    this.set({ key: null, status: 'idle', following: false });
  }

  /**
   * Every answer reports what it says as it is written. The one being read gains its new sentences; a new answer is
   * read when the person asked to keep reading.
   */
  offer(key: string, markdown: string, done: boolean) {
    if (this.state.key === key) {
      this.pieces = piecesOf(speakableText(markdown), done);
      this.done = done;
      this.wakeUp();
      return;
    }
    if (this.state.following && !done && key !== this.finished) {
      this.start(key, markdown, done);
    }
  }

  private start(key: string, markdown: string, done: boolean) {
    this.run += 1;
    this.audio?.pause();
    this.wakeUp();
    this.pieces = piecesOf(speakableText(markdown), done);
    this.done = done;
    this.finished = null;
    this.set({ key, status: 'loading' });
    void this.read(this.run, key);
  }

  // Sentences are read one after another, each waiting for the one before: the awaits in this loop are the order.
  /* oxlint-disable eslint/no-await-in-loop */
  private async read(run: number, key: string) {
    let index = 0;
    while (run === this.run) {
      if (index >= this.pieces.length) {
        if (this.done) {
          this.finished = key;
          this.set({ key: null, status: 'idle' });
          return;
        }
        this.set({ status: 'loading' });
        await new Promise<void>((resolve) => {
          this.wake = resolve;
        });
        continue;
      }
      for (let ahead = 1; ahead <= AHEAD; ahead += 1) {
        const next = this.pieces[index + ahead];
        if (next) {
          void this.audioOf(next, this.pieces[index + ahead - 1]);
        }
      }
      const piece = this.pieces[index] ?? '';
      if (this.state.status !== 'playing') {
        this.set({ status: 'loading' });
      }
      const audio = await this.audioOf(piece, this.pieces[index - 1], this.pieces[index + 1]);
      if (run !== this.run) {
        return;
      }
      if (!audio) {
        // A sentence the voice could not read is skipped, not retried in a loop.
        index += 1;
        continue;
      }
      this.set({ status: 'playing' });
      await this.play(audio);
      index += 1;
    }
  }
  /* oxlint-enable eslint/no-await-in-loop */

  private async audioOf(text: string, previous?: string, next?: string): Promise<Blob | null> {
    const kept = this.cache.get(text);
    if (kept) {
      // Most recently used last, so the oldest leaves first.
      this.cache.delete(text);
      this.cache.set(text, kept);
      return await kept;
    }
    const context = { previous: previous?.slice(-600), next: next?.slice(0, 600) };
    const asked = this.synthesize(text, context)
      .catch(() => null)
      .then((blob) => {
        if (!blob) {
          this.cache.delete(text);
        }
        return blob;
      });
    this.cache.set(text, asked);
    if (this.cache.size > CACHE_SIZE) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) {
        this.cache.delete(oldest);
      }
    }
    return await asked;
  }

  private async play(blob: Blob): Promise<void> {
    const audio = this.element();
    const address = URL.createObjectURL(blob);
    audio.src = address;
    await new Promise<void>((resolve) => {
      const finish = () => {
        audio.removeEventListener('ended', finish);
        audio.removeEventListener('error', finish);
        audio.removeEventListener('pause', finish);
        URL.revokeObjectURL(address);
        resolve();
      };
      audio.addEventListener('ended', finish);
      audio.addEventListener('error', finish);
      // Stopping pauses the element, which ends this sentence at once.
      audio.addEventListener('pause', finish);
      audio.play().catch(finish);
    });
  }

  private element(): HTMLAudioElement {
    this.audio ??= new Audio();
    return this.audio;
  }

  /** Played inside the tap, so Safari and Chrome let the same element speak once the audio arrives. */
  private unlock() {
    const audio = this.element();
    audio.src = SILENCE;
    audio.play().catch(() => undefined);
  }

  private wakeUp() {
    this.wake?.();
    this.wake = null;
  }

  private set(change: Partial<SpeechState>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) {
      listener();
    }
  }
}

/** A reader with no voice yet: every piece is skipped. */
const noVoice: Synthesize = async () => await Promise.resolve(null);

/**
 * A voice for a product, shared by every answer that offers itself to it.
 *
 * @example
 * export const voice = createSpeech({ synthesize: (text, context) => api.speech({ text, ...context }) });
 */
export function createSpeech(options: SpeechOptions): SpeechReader {
  return new SpeechReader(options);
}

/**
 * Where a voice stands, and its controls. Given a {@link SpeechReader}, it follows that shared one; given options, it
 * makes one for this component, which stops when the component leaves.
 *
 * @example
 * const speech = useSpeech({ synthesize: (text) => api.speech(text) });
 * <Button onClick={() => speech.speak(turn.id, turn.text, turn.done)}>Escuchar</Button>
 * useEffect(() => speech.offer(turn.id, turn.text, turn.done), [turn.text, turn.done]);
 */
export function useSpeech(source: SpeechReader | SpeechOptions) {
  const shared = source instanceof SpeechReader ? source : null;
  const ownVoice = shared ? null : source.synthesize;
  const [own] = useState(() => new SpeechReader({ synthesize: ownVoice ?? noVoice }));
  // The component's own reader always asks the latest voice it was given.
  useEffect(() => {
    if (ownVoice) {
      own.setVoice(ownVoice);
    }
  }, [own, ownVoice]);
  useEffect(
    () => () => {
      own.stop();
    },
    [own]
  );
  const reader = shared ?? own;
  const state = useSyncExternalStore(reader.subscribe, reader.snapshot, reader.snapshot);
  return {
    ...state,
    /** The person asks for an answer to be read: from its start, and the next ones after it. */
    speak: (key: string, markdown: string, done: boolean) => {
      reader.speak(key, markdown, done);
    },
    /** The person stops the voice, and with it the reading of the next answers. */
    stop: () => {
      reader.stop();
    },
    /** Every answer reports what it says as it is written; the one being read gains its new sentences. */
    offer: (key: string, markdown: string, done: boolean) => {
      reader.offer(key, markdown, done);
    },
    reader,
  };
}
