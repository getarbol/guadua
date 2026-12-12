import { createResizableController } from '@ui-sdk/react/resizable';
import type { ResizableController, ResizableSize } from '@ui-sdk/react/resizable';
import { useEffect, useRef, useState } from 'react';

/** How long a fold glides: the `ui-split-glide` transition, 400 ms. */
const GLIDE_MS = 400;

/** Where a split's side panel starts, how small and how large it may be, and on which side it is. */
export interface SplitOptions {
  /** Its width the first time, before the person moves it: `'360px'` or a percent (`30`). */
  defaultSize?: ResizableSize;
  /** The least it takes while shown. */
  min?: ResizableSize;
  /** The most it takes. */
  max?: ResizableSize;
  /** Whether it folds away: a drag past half its least width, a double click or Enter on the line, or `toggle`. */
  collapsible?: boolean;
  /** Which panel is the side one: the last (`end`, the default) or the first. */
  side?: 'start' | 'end';
}

/** What {@link useSplit} gives: the state, the actions, and the props for the split and its side panel. */
export interface SplitState {
  controller: ResizableController;
  /** Which panel is the side one. */
  side: 'start' | 'end';
  /** Whether the side panel shows (not folded). */
  shown: boolean;
  /** Whether a fold is gliding now: the split wears `ui-split-glide` while it does. */
  gliding: boolean;
  toggle: () => void;
  show: () => void;
  hide: () => void;
  /** For the root (`ResizableRoot`): its controller, the key it keeps its layout under, and the glide. */
  rootProps: {
    controller: ResizableController;
    autoSaveId: string;
    onLayoutChange: (layout: number[]) => void;
    className: string;
  };
  /** For the side panel (`ResizablePanel`): its id and its bounds. */
  panelProps: {
    id: string;
    defaultSize: ResizableSize;
    minSize: ResizableSize;
    maxSize: ResizableSize;
    collapsible: boolean;
  };
}

/**
 * A main panel and a side one the person can widen, narrow or fold, remembered in this browser (`localStorage`, under
 * `storageKey`) so the page opens as they left it. Only a fold asked for with `toggle`, `show` or `hide` glides; a drag
 * on the line follows the pointer. Spread `rootProps` on the split and `panelProps` on the side panel, or pass the
 * whole result to {@link SplitState}.
 *
 * @example
 * const side = useSplit('consultation-arbi', { defaultSize: '360px', min: '360px', max: '58%' });
 * <Split split={side} main={…} side={…} handleLabel="Cambiar el ancho de Arbi" />
 */
export function useSplit(storageKey: string, options: SplitOptions = {}): SplitState {
  const { defaultSize = '360px', min = '320px', max = '58%', collapsible = true, side = 'end' } = options;
  const panelId = `${storageKey}-side`;
  const [controller] = useState(createResizableController);
  const [shown, setShown] = useState(true);
  const [gliding, setGliding] = useState(false);
  const glide = useRef<number | undefined>(undefined);
  useEffect(() => {
    // The saved layout is put back once the split is on the page: read it after that.
    const frame = window.requestAnimationFrame(() => {
      setShown(!controller.isCollapsed(panelId));
    });
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(glide.current);
    };
  }, [controller, panelId]);
  const slide = (next: boolean) => {
    setGliding(true);
    window.clearTimeout(glide.current);
    glide.current = window.setTimeout(() => {
      setGliding(false);
    }, GLIDE_MS);
    if (next) {
      controller.expand(panelId);
    } else {
      controller.collapse(panelId);
    }
  };
  const onLayoutChange = (layout: number[]) => {
    const size = side === 'end' ? layout.at(-1) : layout.at(0);
    setShown((size ?? 0) > 0.5);
  };
  return {
    controller,
    side,
    shown,
    gliding,
    toggle: () => {
      slide(!shown);
    },
    show: () => {
      if (!shown) {
        slide(true);
      }
    },
    hide: () => {
      if (shown) {
        slide(false);
      }
    },
    rootProps: {
      controller,
      autoSaveId: storageKey,
      onLayoutChange,
      className: gliding ? 'ui-split-glide' : '',
    },
    panelProps: { id: panelId, defaultSize, minSize: min, maxSize: max, collapsible },
  };
}
