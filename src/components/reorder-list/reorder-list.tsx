'use client';

import type { ChangeDetails, ReorderOrientation, ReorderReason } from '@ui-sdk/core';
import { createParts, usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { reorderListPrimitive } from './reorder-list-primitive';
import type { ReorderListOptions } from './reorder-list-primitive';

export { reorderMessageEs } from './reorder-list-primitive';
/** ReorderList's words in English, as ui-sdk ships them: pass it as `message` on an English screen. */
export { reorderMessage as reorderMessageEn } from '@ui-sdk/core';

// Generated parts, so a handle inside an item takes the item's key from it.
const { Item, Handle } = createParts(reorderListPrimitive, { item: 'li', handle: 'button' });

type ReorderListLabels = {
  /** What a screen reader hears on a handle, after its name: how to move it with the keyboard. */
  instructions?: string;
};

const LABELS: Required<ReorderListLabels> = {
  instructions: 'Espacio para tomarlo, flechas para moverlo, Espacio para soltarlo.',
};

/**
 * A list a person puts in order by dragging, or from the keyboard on a handle. The value is the items' keys in order;
 * `onValueChange` hears the new order once an item is dropped, never while it moves. `children` gets the order to draw,
 * which changes as an item moves, so the others make room for it; draw each item as a `ReorderItem` with its key.
 *
 *   <ReorderList aria-label="Orden de la nota" value={keys} onValueChange={setKeys}>
 *     {(order) => order.map((key) => (
 *       <ReorderItem key={key} value={key} handle>
 *         <ReorderHandle aria-label={`Mover «${names[key]}»`} /> {names[key]}
 *       </ReorderItem>
 *     ))}
 *   </ReorderList>
 *
 * It renders an `<ol>`; `render` gives it another element, like a grid of cells in rows of their own.
 */
export function ReorderList({
  value,
  defaultValue,
  onValueChange,
  orientation,
  itemLabel,
  message,
  children,
  ...props
}: ReorderListOptions &
  Omit<PartProps<'ol'>, 'children' | 'defaultValue'> & {
    children: (order: string[]) => ReactNode;
  }) {
  const handle = usePrimitive(reorderListPrimitive, {
    value,
    defaultValue,
    onValueChange,
    orientation,
    itemLabel,
    message,
  });
  return usePart(
    handle,
    'root',
    {},
    { ...props, children: (state: { order: string[] }): ReactNode => children(state.order) },
    'ol'
  );
}

/**
 * One item of a `ReorderList`, keyed by `value`. With `handle` it moves only from the `ReorderHandle` inside it (an
 * item with a switch or a link of its own); without, a pointer drags it by its whole face. While it moves it carries
 * `data-moving`, and while a pointer drags it `data-dragging`, lifted above the others under the pointer, with a dashed
 * outline left where it will land: the item keeps its place in the order and only its face follows the pointer.
 */
export function ReorderItem({
  value,
  handle = false,
  className = '',
  ...props
}: { value: string; handle?: boolean; className?: string } & Omit<PartProps<'li'>, 'value' | 'className'>) {
  const lifted =
    'data-dragging:bg-white data-dragging:shadow-float data-dragging:relative data-dragging:z-10 data-dragging:translate-x-(--drag-x) data-dragging:translate-y-(--drag-y) data-dragging:rounded-xl';
  // The landing place: an outline under the item that undoes the offset its face is drawn at.
  const landing =
    'data-dragging:before:border-line-2 data-dragging:before:absolute data-dragging:before:inset-0 data-dragging:before:-z-10 data-dragging:before:-translate-x-(--drag-x) data-dragging:before:-translate-y-(--drag-y) data-dragging:before:rounded-[inherit] data-dragging:before:border data-dragging:before:border-dashed';
  return (
    <Item
      {...props}
      value={value}
      handle={handle}
      className={`${handle ? '' : 'touch-none select-none'} ${lifted} ${landing} ${className}`}
    />
  );
}

/**
 * The grip an item moves by: drag it, or focus it and press Space. `aria-label` names the item it moves
 * («Mover «Antecedentes»»); `labels.instructions` is what a screen reader hears after it. Its look is a quiet grip that
 * turns to ink under the pointer and while its item is picked up.
 */
export function ReorderHandle({
  labels,
  className = '',
  children,
  ...props
}: { labels?: ReorderListLabels; className?: string } & Omit<PartProps<'button'>, 'value' | 'className'>) {
  const words = { ...LABELS, ...labels };
  return (
    <Handle
      aria-description={words.instructions}
      {...props}
      className={`text-faint hover:text-ink data-moving:text-ink focus-visible:outline-ink grid h-9 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-lg transition-colors select-none focus-visible:outline-2 active:cursor-grabbing ${className}`}
    >
      {children ?? <Icon name="grip-vertical" size={14} />}
    </Handle>
  );
}

export type { ReorderListLabels, ReorderListOptions, ReorderOrientation, ReorderReason, ChangeDetails };
