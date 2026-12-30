import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Chrome's Document Picture-in-Picture (https://wicg.github.io/document-picture-in-picture/), as much of it as this
 * hook uses. Read through {@link pictureApi} rather than from `window`'s type, which not every TypeScript DOM has.
 */
interface PictureInPictureApi {
  requestWindow: (options?: { width?: number; height?: number }) => Promise<Window>;
  window: Window | null;
}

function isPictureApi(value: unknown): value is PictureInPictureApi {
  return typeof value === 'object' && value !== null && 'requestWindow' in value;
}

/** The browser's Document Picture-in-Picture, or undefined where it has none. */
function pictureApi(): PictureInPictureApi | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }
  const api: unknown = Reflect.get(window, 'documentPictureInPicture');
  return isPictureApi(api) ? api : undefined;
}

/** The size a floating window opens at when the caller names none: a narrow column, tall enough to read in. */
const DEFAULT_SIZE = { width: 420, height: 720 };

/** Whether this browser can float a window of the page over others (Chrome and Edge on a computer). */
export function canFloat(): boolean {
  return pictureApi() !== undefined;
}

/** How {@link useFloatingWindow} opens its window. */
export interface FloatingWindowOptions {
  /**
   * Also open by itself when the person leaves the tab, through the media session's `enterpictureinpicture`: Chrome
   * asks once whether the site may, and only while the page plays or records media. Default `false`.
   */
  automatic?: boolean;
  /** The window's first size in CSS pixels. Default 420 × 720. */
  size?: { width: number; height: number };
  /** The class of the window's `<body>`. Default `bg-white text-ink antialiased`. */
  bodyClassName?: string;
}

/**
 * A window of the page that floats over every other tab and application (Document Picture-in-Picture), so a person
 * keeps something in sight (a recording, a conversation) while working in another program. It opens from a press
 * (`open`), carries the page's stylesheets, base address and `<html>` attributes, and closes when the component that
 * holds it goes. What is drawn in it is the caller's, through a portal into `floating.document.body`; pair it with
 * {@link useMovingHost} to keep the same tree alive as it moves. Check {@link canFloat} before offering the button.
 *
 * @example
 * const { floating, open, close } = useFloatingWindow({ automatic: recording });
 * return floating ? createPortal(<Notes onClose={close} />, floating.document.body) : <Button onClick={open}>Flotar</Button>;
 */
export function useFloatingWindow({
  automatic = false,
  size = DEFAULT_SIZE,
  bodyClassName = 'bg-white text-ink antialiased',
}: FloatingWindowOptions = {}) {
  const [floating, setFloating] = useState<Window | null>(null);
  const opening = useRef(false);
  const { width, height } = size;

  const open = useCallback(async () => {
    const picture = pictureApi();
    if (!picture || opening.current) {
      return;
    }
    if (picture.window) {
      picture.window.focus();
      return;
    }
    opening.current = true;
    const opened = await picture.requestWindow({ width, height }).catch(() => null);
    opening.current = false;
    if (!opened) {
      return;
    }
    dressLike(opened.document, bodyClassName);
    opened.addEventListener(
      'pagehide',
      () => {
        setFloating(null);
      },
      { once: true }
    );
    setFloating(opened);
  }, [width, height, bodyClassName]);

  const close = useCallback(() => {
    pictureApi()?.window?.close();
    setFloating(null);
  }, []);

  // Chrome opens the window by itself when the tab is left while media plays, once the site may.
  useEffect(() => {
    if (!automatic || !canFloat() || !('mediaSession' in navigator)) {
      return;
    }
    // Not every TypeScript DOM lists the action yet; the browser that has the API takes it.
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    const action = 'enterpictureinpicture' as MediaSessionAction;
    try {
      navigator.mediaSession.setActionHandler(action, () => {
        void open();
      });
    } catch {
      // A browser without the action keeps the window to a press.
      return;
    }
    return () => {
      try {
        navigator.mediaSession.setActionHandler(action, null);
      } catch {
        // Nothing was set.
      }
    };
  }, [automatic, open]);

  // Leaving the page that holds the window closes it.
  useEffect(
    () => () => {
      pictureApi()?.window?.close();
    },
    []
  );

  return { floating, open, close };
}

/** The floating window is a blank document: it takes the page's stylesheets, base address and color scheme. */
function dressLike(target: Document, bodyClassName: string) {
  const base = target.createElement('base');
  base.href = document.baseURI;
  const nodes: HTMLElement[] = [base];
  for (const sheet of document.styleSheets) {
    const owner = sheet.ownerNode;
    if (owner instanceof HTMLLinkElement) {
      const link = target.createElement('link');
      link.rel = 'stylesheet';
      link.href = owner.href;
      nodes.push(link);
      continue;
    }
    const style = target.createElement('style');
    style.textContent = [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
    nodes.push(style);
  }
  target.head.replaceChildren(...nodes);
  for (const { name, value } of document.documentElement.attributes) {
    target.documentElement.setAttribute(name, value);
  }
  target.title = document.title;
  target.body.className = `in-window ${bodyClassName}`;
  // The window holds one screen that scrolls inside: no page scrollbar, and no room kept for one.
  target.documentElement.style.scrollbarGutter = 'auto';
  target.documentElement.style.overflow = 'hidden';
}
