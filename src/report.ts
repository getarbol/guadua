/** A word of a contract, such as `NotAllowedError` or `SERVICE_UNAVAILABLE`: with no digits, so never a document. */
const WORD = /^[A-Za-z_]{1,64}$/u;

const wordOf = (value: unknown) => (typeof value === 'string' && WORD.test(value) ? value : undefined);

/**
 * Leaves in the browser's console which step failed and why, where the screen says it only in the person's words: the
 * error's class, status and code. Never its message, which a product or a server writes and may name a patient.
 *
 * @example
 * const kept = await upload(file).catch((error: unknown) => {
 *   reportFailure('attachments.upload', error);
 *   return null;
 * });
 */
export function reportFailure(step: string, error: unknown): void {
  const held = typeof error === 'object' && error !== null ? error : {};
  console.warn(`[guadua] ${step} failed`, {
    name: 'name' in held ? wordOf(held.name) : typeof error,
    status: 'status' in held && typeof held.status === 'number' ? held.status : undefined,
    code: 'code' in held ? wordOf(held.code) : undefined,
  });
}
