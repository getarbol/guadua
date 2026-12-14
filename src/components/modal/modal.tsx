import {
  AlertDialog,
  AlertDialogBackdrop as AlertDialogBackdropPart,
  AlertDialogClose,
  AlertDialogContent as AlertDialogContentPart,
  AlertDialogDescription as AlertDialogDescriptionPart,
  AlertDialogShortcut,
  AlertDialogTitle as AlertDialogTitlePart,
  AlertDialogTrigger,
  confirm,
  createAlertDialogController,
  createConfirm,
} from '@ui-sdk/react/alert-dialog';
import {
  Dialog,
  DialogBackdrop as DialogBackdropPart,
  DialogClose,
  DialogContent as DialogContentPart,
  DialogDescription as DialogDescriptionPart,
  DialogShortcut,
  DialogTitle as DialogTitlePart,
  DialogTrigger,
  createDialogController,
} from '@ui-sdk/react/dialog';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@ui-sdk/react/drawer';
import type { ComponentProps, ReactNode } from 'react';

import { useNarrowScreen } from '../../hooks/use-narrow-screen';
import { Icon } from '../icon/icon';
import { joinClasses, styledPart } from '../parts';

/*
 * The parts of a dialog and of a question, wearing Modal's look, for one the ready-made `Modal` does not draw. Every
 * prop ui-sdk documents reaches them (`open`, `onOpenChange`, `dismissible`, `controller`, `render`): compose them as
 * ui-sdk's documentation shows, with `DialogHeader`, `DialogBody` and `DialogFooter` inside the content for Modal's
 * frame. A drawer's parts are in `drawer/drawer.tsx`.
 */

/** A dialog's root, ui-sdk's own: it draws nothing and holds `open`, `onOpenChange`, `dismissible` and `controller`. */
export const DialogRoot = Dialog;

/** The dimmed page under a dialog, which fades with it. */
export const DialogBackdrop = styledPart(DialogBackdropPart, 'ui-dialog-backdrop');

/** A centred dialog: white, 22 px corners, as tall as what it holds up to 88 % of the screen. */
export const DialogContent: typeof DialogContentPart = styledPart(
  DialogContentPart,
  'ui-dialog ui-dialog--modal'
);

/** A dialog's name, in the serif. */
export const DialogTitle = styledPart(DialogTitlePart, 'ui-dialog__title');

/** The fact under a dialog's name. */
export const DialogDescription = styledPart(DialogDescriptionPart, 'ui-dialog__desc');

/** A question's root (an alert dialog): it wants an answer, so a press outside does not close it. */
export const AlertDialogRoot = AlertDialog;

/** The dimmed page under a question. */
export const AlertDialogBackdrop = styledPart(AlertDialogBackdropPart, 'ui-dialog-backdrop');

/** A question: narrower than a dialog, with no rule dividing it and no X; «Cancelar» is its way out. */
export const AlertDialogContent: typeof AlertDialogContentPart = styledPart(
  AlertDialogContentPart,
  'ui-dialog ui-dialog--modal ui-dialog--alert'
);

/** A question's title, in the serif. */
export const AlertDialogTitle = styledPart(AlertDialogTitlePart, 'ui-dialog__title');

/** The fact a question needs, under its title. */
export const AlertDialogDescription = styledPart(AlertDialogDescriptionPart, 'ui-dialog__desc');

/*
 * Unstyled, as ui-sdk ships them: a trigger and a Close take the look of the button they are (`button()`), and the
 * controllers and `confirm` open a dialog from anywhere.
 */
export {
  AlertDialogClose,
  AlertDialogShortcut,
  AlertDialogTrigger,
  DialogClose,
  DialogShortcut,
  DialogTrigger,
  confirm,
  createAlertDialogController,
  createConfirm,
  createDialogController,
};
export type { AlertDialogController, DialogController } from '@ui-sdk/react/dialog';

/** The head of a dialog or a drawer: its title, its description and its X. */
export function DialogHeader({ className, children }: { className?: string; children: ReactNode }) {
  return <header className={joinClasses('ui-dialog__head', className)}>{children}</header>;
}

/** The body of a dialog or a drawer: the one part that scrolls. */
export function DialogBody({ className, children }: { className?: string; children?: ReactNode }) {
  return <div className={joinClasses('ui-dialog__body', className)}>{children}</div>;
}

/** The foot of a dialog or a drawer: its actions, kept in view under what scrolls. */
export function DialogFooter({ className, children }: { className?: string; children: ReactNode }) {
  return <footer className={joinClasses('ui-dialog__foot', className)}>{children}</footer>;
}

/** The X in a dialog's head, named for a screen reader by `label` («Cerrar»). */
export function DialogCloseX({ label = 'Cerrar', disabled }: { label?: string; disabled?: boolean }) {
  return (
    <DialogClose className="ui-iconbtn ui-dialog__close" aria-label={label} disabled={disabled}>
      <Icon name="x" size={18} />
    </DialogClose>
  );
}

type Variant = 'modal' | 'drawer' | 'alert';
type InitialFocus = ComponentProps<typeof DialogContentPart>['initialFocus'];

/** The parts every kind of dialog has, so one frame draws any of them. */
const DIALOG_PARTS = { Title: DialogTitlePart, Description: DialogDescriptionPart, Close: DialogClose };
export const DRAWER_PARTS = { Title: DrawerTitle, Description: DrawerDescription, Close: DrawerClose };
const ALERT_PARTS = {
  Title: AlertDialogTitlePart,
  Description: AlertDialogDescriptionPart,
  Close: AlertDialogClose,
};

/** The head, the body that scrolls and the foot of a dialog, drawn with Arbol's `ui-dialog` classes. */
export function Frame({
  parts,
  title,
  description,
  children,
  footer,
  closeLabel,
  busy,
  closable = true,
}: {
  parts: typeof DIALOG_PARTS | typeof DRAWER_PARTS | typeof ALERT_PARTS;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  closeLabel: string;
  busy: boolean;
  /** A question has no X: «Cancelar» is its way out, and a second one only competes with it. */
  closable?: boolean;
}) {
  return (
    <>
      <header className="ui-dialog__head">
        <parts.Title className="ui-dialog__title">{title}</parts.Title>
        {closable && (
          <parts.Close className="ui-iconbtn ui-dialog__close" aria-label={closeLabel} disabled={busy}>
            <Icon name="x" size={18} />
          </parts.Close>
        )}
        {description && <parts.Description className="ui-dialog__desc">{description}</parts.Description>}
      </header>
      <div className="ui-dialog__body">{children}</div>
      {footer && <footer className="ui-dialog__foot">{footer}</footer>}
    </>
  );
}

/**
 * Dialog on UI SDK: focus moves inside, Escape and the backdrop close it, focus returns to the control that opened
 * it, and it animates in and out. `drawer` is a form that creates or edits a record: a panel from the right edge, as
 * tall as the screen, so the page it came from stays in view beside it.
 * `alert` asks before an action and wants an answer: a press outside does not close it. On a phone a modal and a
 * drawer are the same sheet from the bottom, which a swipe down closes.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  variant = 'modal',
  closeLabel = 'Cerrar',
  initialFocus,
  busy = false,
  size = 'default',
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** The actions, kept in view under what scrolls. A submit button here names its form: `form={id}`. */
  footer?: ReactNode;
  variant?: Variant;
  closeLabel?: string;
  /**
   * Where focus goes on opening: the first control by default, or an element such as the field to correct. Always
   * this, never `autoFocus` inside the dialog: that focuses before the dialog is above the page, and the browser
   * scrolls the page under it (lint refuses `autoFocus`).
   */
  initialFocus?: InitialFocus;
  /**
   * While the dialog's action runs, nothing closes it (not Escape, the backdrop, the X nor a swipe): what it is doing
   * finishes in view, and its answer, or its failure, is read where it was asked.
   */
  busy?: boolean;
  /**
   * `wide` holds two columns that scroll on their own, such as roles beside the people who get them: as wide as the
   * screen allows up to 1080 px, and one height on a computer. On a phone it is the same sheet. Default `default`.
   */
  size?: 'default' | 'wide';
}) {
  const narrow = useNarrowScreen();
  const wide = size === 'wide' ? ' ui-dialog--wide' : '';
  const onOpenChange = (next: boolean) => {
    if (!next && !busy) {
      onClose();
    }
  };
  const frame = { title, description, footer, closeLabel, busy };
  if (variant === 'alert') {
    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogBackdropPart className="ui-dialog-backdrop" />
        <AlertDialogContentPart
          className="ui-dialog ui-dialog--modal ui-dialog--alert"
          initialFocus={initialFocus}
        >
          <Frame parts={ALERT_PARTS} {...frame} closable={false}>
            {children}
          </Frame>
        </AlertDialogContentPart>
      </AlertDialog>
    );
  }
  if (variant === 'modal' && !narrow) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogBackdropPart className="ui-dialog-backdrop" />
        <DialogContentPart className={`ui-dialog ui-dialog--modal${wide}`} initialFocus={initialFocus}>
          <Frame parts={DIALOG_PARTS} {...frame}>
            {children}
          </Frame>
        </DialogContentPart>
      </Dialog>
    );
  }
  return (
    <Drawer open={open} onOpenChange={onOpenChange} side={narrow ? 'bottom' : 'right'}>
      <DrawerBackdrop className="ui-dialog-backdrop" />
      <DrawerContent className={`ui-dialog ui-dialog--${variant}${wide}`} initialFocus={initialFocus}>
        <Frame parts={DRAWER_PARTS} {...frame}>
          {children}
        </Frame>
      </DrawerContent>
    </Drawer>
  );
}
