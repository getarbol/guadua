import {
  Drawer as DrawerPart,
  DrawerBackdrop as DrawerBackdropPart,
  DrawerClose,
  DrawerContent as DrawerContentPart,
  DrawerDescription as DrawerDescriptionPart,
  DrawerHandle,
  DrawerOutlet,
  DrawerShortcut,
  DrawerTitle as DrawerTitlePart,
  DrawerTrigger,
  createDrawerController,
  sheetPhysics,
} from '@ui-sdk/react/drawer';
import type { DrawerProps } from '@ui-sdk/react/drawer';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { useNarrowScreen } from '../../hooks/use-narrow-screen';
import { Icon } from '../icon/icon';
import { DRAWER_PARTS, Frame } from '../modal/modal';
import { styledPart } from '../parts';

/** A drawer's root, ui-sdk's own: `open`, `onOpenChange`, `side`, `snapPoints`, `dismissible` and `controller`. */
export const DrawerRoot = DrawerPart;

/** The dimmed page under a drawer, which follows a swipe. */
export const DrawerBackdrop = styledPart(DrawerBackdropPart, 'ui-dialog-backdrop');

/**
 * The sheet itself, with Modal's drawer look: as tall as the screen and 540 px wide from the right or the left, or a
 * sheet as tall as what it holds from the bottom of a phone. Use `DialogHeader`, `DialogBody` and `DialogFooter`
 * inside for the frame of a dialog.
 */
export const DrawerContent = styledPart(DrawerContentPart, 'ui-dialog ui-dialog--drawer');

/**
 * A drawer's content with no frame of Guadua's: the caller draws the whole sheet. For a list of places that slides in
 * from the side and stays a side sheet on a phone (a conversation history), where {@link DrawerContent} would rise from
 * the bottom with a handle. Every prop of ui-sdk's part reaches it.
 */
export const DrawerPanel = styledPart(DrawerContentPart, '');

/** A drawer's name, in the serif. */
export const DrawerTitle = styledPart(DrawerTitlePart, 'ui-dialog__title');

/** The fact under a drawer's name. */
export const DrawerDescription = styledPart(DrawerDescriptionPart, 'ui-dialog__desc');

/** Unstyled, as ui-sdk ships them: a trigger and a Close take the look of the button they are. */
export {
  DrawerClose,
  DrawerHandle,
  DrawerOutlet,
  DrawerShortcut,
  DrawerTrigger,
  createDrawerController,
  sheetPhysics,
};
export type { DrawerController, DrawerProps as DrawerRootProps } from '@ui-sdk/react/drawer';

/** The X in a drawer's head, named for a screen reader by `label` («Cerrar»). */
export function DrawerCloseX({ label = 'Cerrar', disabled }: { label?: string; disabled?: boolean }) {
  return (
    <DrawerClose className="ui-iconbtn ui-dialog__close" aria-label={label} disabled={disabled}>
      <Icon name="x" size={18} />
    </DrawerClose>
  );
}

type ContentProps = ComponentProps<typeof DrawerContentPart>;

/**
 * A side sheet: a form that creates or edits beside the page it came from, or a list of places to go. It comes from
 * the right on a computer and rises from the bottom on a phone, where a swipe down closes it; give `side` to keep one
 * edge everywhere (`left` for a list of places). Its frame is Modal's: a serif title, a body that scrolls and the
 * actions kept in view. It takes ui-sdk's names: `open`, `onOpenChange`, `dismissible`, `controller`, so a product
 * or an agent opens it from anywhere. For another layout, compose {@link DrawerRoot} and its parts.
 *
 * @example
 * <Drawer open={open} onOpenChange={setOpen} title="Nuevo paciente" footer={<SubmitButton … />}>…</Drawer>
 */
export function Drawer({
  trigger,
  title,
  description,
  children,
  footer,
  side,
  closeLabel = 'Cerrar',
  initialFocus,
  contentClassName = '',
  busy = false,
  dim = true,
  onOpenChange,
  ...root
}: Omit<DrawerProps, 'children' | 'side'> & {
  /** An element of the product's that opens it, when nothing outside holds `open`. */
  trigger?: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** The actions, kept in view under what scrolls. A submit button here names its form: `form={id}`. */
  footer?: ReactNode;
  /** The edge it comes from on every screen; by default the right on a computer and the bottom on a phone. */
  side?: DrawerProps['side'];
  closeLabel?: string;
  /** Where focus goes on opening, as ui-sdk takes it; never `autoFocus` inside. */
  initialFocus?: ContentProps['initialFocus'];
  /** The sheet's own classes: another width (`w-[min(320px,86%)]`). */
  contentClassName?: string;
  /** While its action runs nothing closes it, so its answer is read where it was asked. */
  busy?: boolean;
  /**
   * Whether the page under it dims. A panel whose choices change the page beside it (a board's filters) leaves it clear
   * on a computer, so each choice is seen landing; a click on the page still closes it. On a phone its sheet covers the
   * page and dims it whatever this says.
   */
  dim?: boolean;
}) {
  const narrow = useNarrowScreen();
  const edge = side ?? (narrow ? 'bottom' : 'right');
  return (
    <DrawerRoot
      {...root}
      side={edge}
      onOpenChange={(next, details) => {
        if (!next && busy) {
          details.cancel();
          return;
        }
        onOpenChange?.(next, details);
      }}
    >
      {trigger !== undefined && <DrawerTrigger render={trigger} />}
      <DrawerBackdrop className={dim || narrow ? undefined : 'bg-transparent!'} />
      <DrawerContent initialFocus={initialFocus} className={contentClassName}>
        <Frame
          parts={DRAWER_PARTS}
          title={title}
          description={description}
          footer={footer}
          closeLabel={closeLabel}
          busy={busy}
        >
          {children}
        </Frame>
      </DrawerContent>
    </DrawerRoot>
  );
}
