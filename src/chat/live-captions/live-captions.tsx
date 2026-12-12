import { createStickToBottom } from '@ui-sdk/core';
import { useEffect, useRef } from 'react';

/** The words live captions say on their own. */
export interface LiveCaptionsLabels {
  /** The region's name for a screen reader. */
  region: string;
  /** Before anyone has been heard. */
  waiting: string;
}

const SPANISH: LiveCaptionsLabels = {
  region: 'Lo que se oye',
  waiting: 'Los subtítulos aparecen cuando alguien habla.',
};

/** The nearest ancestor that scrolls: the page's marked scroller first, then any element that scrolls on its own. */
function scrollerOf(element: HTMLElement): HTMLElement | null {
  const marked = element.closest<HTMLElement>('[data-scroller]');
  if (marked) {
    return marked;
  }
  let parent = element.parentElement;
  while (parent) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === 'auto' || overflowY === 'scroll') {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

/**
 * Everything heard so far, line by line, the latest at the end, with the line still being heard in a fainter ink. It
 * follows the newest words while the reader is at the end, and stays still while they read higher up (ui-sdk's
 * stick-to-bottom, on the nearest scroller: an ancestor marked `data-scroller`, or the first that scrolls). A `notice`
 * (captions stopped, the connection dropped) shows above the lines in amber.
 *
 * @example
 * <div data-scroller className="h-80 overflow-y-auto">
 *   <LiveCaptions lines={captions.lines} partial={captions.partial} />
 * </div>
 */
export function LiveCaptions({
  lines,
  partial = '',
  notice,
  labels,
}: {
  /** The final lines heard so far, oldest first. Lines only grow at the end. */
  lines: readonly string[];
  /** The line being heard now, which may still change. */
  partial?: string;
  /** Why the captions are not arriving, when they are not. */
  notice?: string | null | undefined;
  /** The captions' words. Default Spanish (Colombia). */
  labels?: Partial<LiveCaptionsLabels>;
}) {
  const words = { ...SPANISH, ...labels };
  const end = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const element = end.current;
    const scroller = element ? scrollerOf(element) : null;
    if (!scroller) {
      return;
    }
    return createStickToBottom({ threshold: 80 }).connect(scroller);
  }, []);
  return (
    <section className="grid gap-4 text-[16px] leading-[1.65]" aria-label={words.region}>
      {notice && <p className="text-amber-ink text-[14px]">{notice}</p>}
      {lines.length === 0 && !partial ? (
        <p className="text-faint">{words.waiting}</p>
      ) : (
        lines.map((line, index) => (
          // Lines only grow at the end: their place is who they are.
          // oxlint-disable-next-line react/no-array-index-key
          <p key={index} className="text-ink-2">
            {line}
          </p>
        ))
      )}
      {partial && <p className="text-faint">{partial}</p>}
      <div ref={end} />
    </section>
  );
}
