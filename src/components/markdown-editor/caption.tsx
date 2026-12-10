import { useEffect, useRef } from 'react';

/**
 * The name a field shows of itself, inside its card. A press on it puts the caret in the text, as a label would; screen
 * readers hear the field's own label instead, so this one is hidden from them, and the text itself is the keyboard's
 * way in. The press is heard by a native listener because the caption is not a control: it only widens the pointer's
 * target, and giving it a role would announce a second, redundant way into the same field.
 */
export function Caption({ caption, onPress }: { caption: string; onPress?: () => void }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = element.current;
    if (!node) {
      return;
    }
    // Keeps the caret where it is until the press ends, so the text never blurs and focuses again.
    const keepFocus = (event: MouseEvent) => {
      event.preventDefault();
    };
    const focusText = () => {
      onPress?.();
    };
    node.addEventListener('mousedown', keepFocus);
    node.addEventListener('click', focusText);
    return () => {
      node.removeEventListener('mousedown', keepFocus);
      node.removeEventListener('click', focusText);
    };
  }, [onPress]);

  return (
    <div ref={element} className="md-caption" aria-hidden="true">
      {caption}
    </div>
  );
}
