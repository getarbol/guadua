/// <reference types="bun" />

/**
 * What a failure leaves for whoever looks for its cause, and what it never leaves. Every name, document and answer is
 * invented. A hook is drawn once on a server, which is enough to call what it returns.
 */
import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { useDictation } from './audio/use-dictation';
import { problemKindOf, ProblemState } from './blocks/problem-state/problem-state';
import { createDocuments } from './chat/assistant/documents';
import { useAttachments } from './chat/attachments/use-attachments';
import { ChatRequestError, createChatResources, evePaths } from './chat/eve/resources';
import { reportFailure } from './report';

const PRIVATE = 'Ana Paz 1234567';
let said: ReturnType<typeof spyOn<Console, 'warn'>>;
beforeEach(() => {
  said = spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  said.mockRestore();
});

/** What a hook returns, drawn once. */
function drawn<Value>(hook: () => Value): Value {
  const held: Value[] = [];
  function Probe() {
    held.push(hook());
    return null;
  }
  renderToStaticMarkup(<Probe />);
  const [value] = held;
  if (value === undefined) {
    throw new Error('The hook was not drawn.');
  }
  return value;
}

/** Work that fails for `reason`. */
const refused = (reason: Error) => async () => await Promise.reject(reason);

/** A server that always answers the same. */
const answers = (body: string, status: number) => async () =>
  await Promise.resolve(new Response(body, { status }));

const documents = (send: () => Promise<Response>) =>
  createDocuments({}, 'https://assistant.example.com/files', async () => await Promise.resolve({}), send);

describe('reportFailure', () => {
  it('says the class, status and code, and never the message', () => {
    reportFailure('step', new ChatRequestError(403, 'FORBIDDEN'));
    reportFailure('step', Object.assign(new TypeError(PRIVATE), { code: PRIVATE }));
    reportFailure('step', PRIVATE);
    expect(said.mock.calls).toEqual([
      ['[guadua] step failed', { name: 'ChatRequestError', status: 403, code: 'FORBIDDEN' }],
      ['[guadua] step failed', { name: 'TypeError', status: undefined, code: undefined }],
      ['[guadua] step failed', { name: 'string', status: undefined, code: undefined }],
    ]);
  });
});

describe('a hook that failed', () => {
  it('says why an attachment was not kept', async () => {
    const { add } = drawn(() => useAttachments({ upload: refused(new ChatRequestError(413, 'TOO_LARGE')) }));
    add([new File(['x'], `${PRIVATE}.pdf`, { type: 'application/pdf' })]);
    await Bun.sleep(0);
    expect(said.mock.calls).toEqual([
      ['[guadua] attachments.upload failed', { name: 'ChatRequestError', status: 413, code: 'TOO_LARGE' }],
    ]);
  });

  it('says why a dictation had no microphone', async () => {
    const before = {
      media: Object.getOwnPropertyDescriptor(navigator, 'mediaDevices'),
      recorder: Object.getOwnPropertyDescriptor(globalThis, 'MediaRecorder'),
    };
    const getUserMedia = refused(new DOMException(PRIVATE, 'NotFoundError'));
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
    Object.defineProperty(globalThis, 'MediaRecorder', { configurable: true, value: Object });
    try {
      const dictation = drawn(() =>
        useDictation({ transcribe: async () => await Promise.resolve(''), onText: () => {} })
      );
      dictation.start();
      await Bun.sleep(0);
    } finally {
      for (const [target, key, own] of [
        [navigator, 'mediaDevices', before.media],
        [globalThis, 'MediaRecorder', before.recorder],
      ] as const) {
        Reflect.deleteProperty(target, key);
        if (own) {
          Object.defineProperty(target, key, own);
        }
      }
    }
    expect(said.mock.calls[0]?.[0]).toBe('[guadua] dictation.microphone failed');
    expect(said.mock.calls[0]?.[1]).toMatchObject({ name: 'NotFoundError' });
    expect(JSON.stringify(said.mock.calls)).not.toContain(PRIVATE);
  });
});

describe('a refused request', () => {
  const place = Object.getOwnPropertyDescriptor(globalThis, 'location');
  beforeEach(() => {
    const value = new URL('https://clinic.example.com/');
    Object.defineProperty(globalThis, 'location', { configurable: true, value });
  });
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'location');
    if (place) {
      Object.defineProperty(globalThis, 'location', place);
    }
  });
  const file = new File(['x'], 'a.pdf', { type: 'application/pdf' });

  it("keeps the server's code for a document", async () => {
    await expect(documents(answers('{"code":"PAGE_LIMIT"}', 422)).keep(file)).rejects.toMatchObject({
      status: 422,
      code: 'PAGE_LIMIT',
    });
    await expect(documents(answers('<p>', 422)).keep(file)).rejects.toMatchObject({
      code: 'SERVICE_UNAVAILABLE',
    });
  });

  it('tells an answer without an address from a service that is down', async () => {
    await expect(documents(answers('{}', 200)).keep(file)).rejects.toMatchObject({
      status: 200,
      code: 'INVALID_RESPONSE',
    });
  });

  it('says why a request never left', async () => {
    const resources = createChatResources({
      origin: 'https://assistant.example.com',
      paths: evePaths('clinic'),
      headers: {},
      fetch: refused(new TypeError(PRIVATE)),
    });
    await expect(resources.listConversations()).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
    expect(said.mock.calls).toEqual([
      ['[guadua] chat.request failed', { name: 'TypeError', status: undefined, code: undefined }],
    ]);
  });
});

describe('ProblemState', () => {
  it('shows the reference of every kind', () => {
    for (const kind of ['notFound', 'forbidden', 'offline', 'session', 'server'] as const) {
      for (const full of [true, false]) {
        const html = renderToStaticMarkup(<ProblemState kind={kind} full={full} reference="req_fixture" />);
        expect(html).toContain('req_fixture');
      }
    }
  });

  it('is offline only when no server answered', () => {
    const own = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    try {
      expect(problemKindOf({ status: 500 })).toBe('server');
      expect(problemKindOf({ status: 403 })).toBe('forbidden');
      expect(problemKindOf(new Error('x'))).toBe('offline');
    } finally {
      Reflect.deleteProperty(navigator, 'onLine');
      if (own) {
        Object.defineProperty(navigator, 'onLine', own);
      }
    }
  });
});
