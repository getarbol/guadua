import { useEffect, useState } from 'react';

/** How long a button says that it copied. */
const SAID_MS = 1600;

/**
 * Copies text to the clipboard, and says so for a moment (`copied`). A browser without a clipboard, or one that refuses
 * it, leaves the button as it was: the text can still be selected.
 *
 * @example
 * const { copied, copy } = useCopy();
 * <Button onClick={() => void copy(text)}>{copied ? 'Copiado' : 'Copiar'}</Button>
 */
export function useCopy() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => {
      setCopied(false);
    }, SAID_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Said by nothing changing.
    }
  };
  return { copied, copy };
}
