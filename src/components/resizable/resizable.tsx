import {
  Resizable as ResizablePart,
  ResizableHandle as ResizableHandlePart,
  ResizablePanel as ResizablePanelPart,
  createResizableController,
  resizableStorageKey,
} from '@ui-sdk/react/resizable';
import type { ComponentProps, ReactNode } from 'react';

import { joinClasses, styledPart } from '../parts';
import { resizableHandle } from '../recipes';
import type { Split as SplitState } from './use-split';

/** The split's root: `layout`, `onLayoutChange`, `autoSaveId`, `orientation` and `controller` live here. */
export const ResizableRoot = styledPart(ResizablePart, 'flex min-h-0 min-w-0');

/** One panel: it never draws past its own edges. `defaultSize`, `minSize`, `maxSize` and `collapsible` are ui-sdk's. */
export const ResizablePanel = styledPart(ResizablePanelPart, 'min-h-0 min-w-0 overflow-hidden');

const StyledHandle = styledPart(ResizableHandlePart, resizableHandle);

/**
 * The line between two panels: a hairline that thickens under the pointer and while it is dragged, with a grip to
 * hold. Enter or a double click on it folds a collapsible panel beside it. Name it for a screen reader with
 * `aria-label` («Cambiar el ancho de Arbi»); `children` replace the grip.
 */
export function ResizableHandle({ children, ...props }: ComponentProps<typeof ResizableHandlePart>) {
  return <StyledHandle {...props}>{children ?? <HandleGrip />}</StyledHandle>;
}

export { createResizableController, resizableStorageKey };
export type { ResizableController, ResizableSize } from '@ui-sdk/react/resizable';

const SHOWN_ON_HANDLE =
  'group-focus-visible/handle:opacity-100 group-data-dragging/handle:opacity-100 group-data-hovering/handle:opacity-100';

/** The grip a handle draws: the line that thickens and the pill to hold, both seen only when the line is reached. */
function HandleGrip() {
  return (
    <>
      <span
        aria-hidden="true"
        className={`ease-brand bg-line-2 group-data-dragging/handle:bg-ink absolute opacity-0 transition-[opacity,scale,background-color] duration-250 group-data-[orientation=horizontal]/handle:inset-y-0 group-data-[orientation=horizontal]/handle:left-1/2 group-data-[orientation=horizontal]/handle:w-[3px] group-data-[orientation=horizontal]/handle:-translate-x-1/2 group-data-[orientation=vertical]/handle:inset-x-0 group-data-[orientation=vertical]/handle:top-1/2 group-data-[orientation=vertical]/handle:h-[3px] group-data-[orientation=vertical]/handle:-translate-y-1/2 ${SHOWN_ON_HANDLE}`}
      />
      <span
        aria-hidden="true"
        className={`ease-brand shadow-control absolute top-1/2 left-1/2 grid -translate-1/2 scale-75 place-items-center rounded-full bg-white opacity-0 transition-[opacity,scale] duration-250 group-focus-visible/handle:scale-100 group-data-dragging/handle:scale-100 group-data-hovering/handle:scale-100 group-data-[orientation=horizontal]/handle:h-9 group-data-[orientation=horizontal]/handle:w-[18px] group-data-[orientation=vertical]/handle:h-[18px] group-data-[orientation=vertical]/handle:w-9 group-data-[orientation=vertical]/handle:rotate-90 ${SHOWN_ON_HANDLE}`}
      >
        <span className="flex gap-[3px]">
          <span className="bg-muted h-3.5 w-px rounded-full" />
          <span className="bg-muted h-3.5 w-px rounded-full" />
        </span>
      </span>
    </>
  );
}

/**
 * A main panel and a side one, side by side, with the line between them: the side panel's width and whether it is
 * folded come from {@link useSplit}, which remembers them in this browser. The main panel takes what is left and
 * never less than `mainMinSize`. For three panels or a layout of its own, compose {@link ResizableRoot} and its parts
 * with the same hook's `rootProps` and `panelProps`.
 *
 * @example
 * const arbi = useSplit('consultation-arbi', { defaultSize: '360px', min: '360px' });
 * <Split split={arbi} main={<Sheet />} side={<Arbi />} handleLabel="Cambiar el ancho de Arbi" />
 */
export function Split({
  split,
  main,
  side,
  handleLabel,
  mainMinSize = '440px',
  className,
  mainClassName,
  sideClassName,
}: {
  split: SplitState;
  main: ReactNode;
  side: ReactNode;
  /** Names the line for a screen reader: what moving it changes. */
  handleLabel: string;
  mainMinSize?: ComponentProps<typeof ResizablePanelPart>['minSize'];
  /** The split's own classes: its place in the page (`flex-1`). */
  className?: string;
  mainClassName?: string;
  sideClassName?: string;
}) {
  const sideFirst = split.side === 'start';
  const mainPanel = (
    <ResizablePanel key="main" minSize={mainMinSize} className={mainClassName}>
      {main}
    </ResizablePanel>
  );
  const sidePanel = (
    <ResizablePanel key="side" {...split.panelProps} className={sideClassName}>
      {side}
    </ResizablePanel>
  );
  const handle = <ResizableHandle key="handle" aria-label={handleLabel} />;
  return (
    <ResizableRoot {...split.rootProps} className={joinClasses(split.rootProps.className, className)}>
      {sideFirst ? [sidePanel, handle, mainPanel] : [mainPanel, handle, sidePanel]}
    </ResizableRoot>
  );
}
