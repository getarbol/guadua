import { useEffect, useEffectEvent, useState } from 'react';

export type SearchText = {
  text: string;
  setText: (text: string) => void;
  flush: () => void;
  clear: () => void;
};

export function useSearchText(
  committed: string | undefined,
  commit: (text: string | undefined) => void,
  delayMs = 300
): SearchText {
  const current = committed ?? '';
  const [text, setText] = useState(current);
  const [sent, setSent] = useState(current);
  const [seen, setSeen] = useState(current);
  if (current !== seen) {
    setSeen(current);
    if (current !== sent) {
      setSent(current);
      setText(current);
    }
  }

  const send = (wanted: string) => {
    setSent(wanted);
    commit(wanted || undefined);
  };
  const sendLater = useEffectEvent(send);

  const wanted = text.trim();
  useEffect(() => {
    if (wanted === current) {
      return;
    }
    const timer = window.setTimeout(() => {
      sendLater(wanted);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [wanted, current, delayMs]);

  const flush = () => {
    if (wanted !== current) {
      send(wanted);
    }
  };
  const clear = () => {
    setText('');
    if (current) {
      send('');
    }
  };
  return { text, setText, flush, clear };
}
