import { createChange, createReorder, definePrimitive } from '@ui-sdk/core';
import type {
  ChangeDetails,
  ReorderDraft,
  ReorderMessage,
  ReorderOrientation,
  ReorderReason,
} from '@ui-sdk/core';

/**
 * A list a person puts in order, as ui-sdk knows it: its value is the items' keys in order, and `createReorder` moves
 * them by pointer and by keyboard. The order shown while an item moves is a draft; only dropping it commits the value
 * through `onValueChange`, so the application can refuse it like any other change.
 *
 * An item is dragged from a handle inside it (`ReorderHandle`), which also takes the keyboard: Space or Enter picks it
 * up, the arrows move it, Space or Enter drops it, Escape puts it back. An item without a handle (a card whose whole
 * face is a button) is dragged by its face, and only by a pointer: Space and Enter stay its button's, and the
 * application moves it by keyboard by changing `value` itself.
 */

export type ReorderListOptions = {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], details: ChangeDetails<ReorderReason>) => void;
  /** How the items run: down a column, along a line, or wrapping in rows. Defaults to a column. */
  orientation?: ReorderOrientation;
  /** The name a screen reader hears for an item, when its text says more than its name. */
  itemLabel?: (key: string) => string | undefined;
  /** What a screen reader hears at each step. Defaults to Spanish (`reorderMessageEs`). */
  message?: (message: ReorderMessage) => string;
};

type ReorderListState = {
  value: string[];
  moving: ReorderDraft | null;
  orientation: ReorderOrientation;
};

/** What a screen reader hears as an item is picked up, moved, dropped or put back, in Spanish. */
export function reorderMessageEs({ type, label, position, total }: ReorderMessage): string {
  if (type === 'grab') {
    return `${label}, tomado, en la posición ${position} de ${total}. Muévelo con las flechas y suéltalo con Espacio; Escape lo devuelve.`;
  }
  if (type === 'move') {
    return `${label}, posición ${position} de ${total}.`;
  }
  if (type === 'drop') {
    return `${label}, en la posición ${position} de ${total}.`;
  }
  return `${label}, en su posición original.`;
}

export const reorderListPrimitive = definePrimitive({
  name: 'reorder-list',
  options: {
    value: 'list',
    defaultValue: 'list',
    onValueChange: 'callback',
    orientation: 'string',
    itemLabel: 'callback',
    message: 'callback',
  },
  controlled: ['value'],
  state: (options: ReorderListOptions): ReorderListState => ({
    value: options.value ?? options.defaultValue ?? [],
    moving: null,
    orientation: options.orientation ?? 'vertical',
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    orientation: options.orientation ?? 'vertical',
  }),
  api: (context) => {
    const change = createChange(context);
    const reorder = createReorder(context, {
      slot: 'item',
      key: 'value',
      draft: 'moving',
      set: (value, details) => change('value', value, details),
      orientation: () => context.store.get().orientation,
      label: (key) => context.options().itemLabel?.(key),
      message: (message) => (context.options().message ?? reorderMessageEs)(message),
    });
    return {
      reorder,
      /** Moves an item to `index` (from 0) at once, as a «Mover al principio» menu item would. */
      move: (key: string, index: number) => reorder.move(key, index),
    };
  },
  slots: (slot) => ({
    root: slot({
      state: (state, { api }) => ({ order: api.reorder.order(state), moving: state.moving !== null }),
      attrs: (state) => ({
        'data-orientation': state.orientation,
        'data-moving': state.moving ? '' : undefined,
      }),
    }),
    item: slot<{ value: string; handle?: boolean }>({
      props: { value: 'string', handle: 'boolean' },
      state: (state, { api, key }) => ({
        moving: api.reorder.moving(state, key),
        dragging: api.reorder.dragging(state, key),
      }),
      attrs: (state, { api, key }) => ({
        'data-moving': api.reorder.moving(state, key) ? '' : undefined,
        'data-dragging': api.reorder.dragging(state, key) ? '' : undefined,
      }),
      on: {
        // Without a handle the face drags it; its own Space and Enter are left to the button it is.
        pointerdown: (event, { api, key, props }) => {
          if (!props.handle) {
            api.reorder.pointerdown(event, key);
          }
        },
      },
      bind: (el, part) => part.api.reorder.bind(el, part),
    }),
    handle: slot<{ value?: string }>({
      props: { value: { kind: 'string', from: 'item' } },
      state: (state, { api, key }) => ({ moving: api.reorder.moving(state, key) }),
      attrs: (state, { api, key }) => ({
        type: 'button',
        'aria-pressed': String(api.reorder.moving(state, key)),
        'data-moving': api.reorder.moving(state, key) ? '' : undefined,
      }),
      on: {
        keydown: (event, { api, key }) => {
          api.reorder.keydown(event, key);
        },
        pointerdown: (event, { api, key }) => {
          api.reorder.pointerdown(event, key);
        },
      },
    }),
  }),
  agent: { actions: ['move'] },
});
