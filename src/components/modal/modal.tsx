import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@ui-sdk/react/alert-dialog';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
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

type Variant = 'modal' | 'drawer' | 'alert';
type InitialFocus = ComponentProps<typeof DialogContent>['initialFocus'];

/** The parts every kind of dialog has, so one frame draws any of them. */
const DIALOG_PARTS = { Title: DialogTitle, Description: DialogDescription, Close: DialogClose };
const DRAWER_PARTS = { Title: DrawerTitle, Description: DrawerDescription, Close: DrawerClose };
const ALERT_PARTS = { Title: AlertDialogTitle, Description: AlertDialogDescription, Close: AlertDialogClose };

/** The head, the body that scrolls and the foot of a dialog, drawn with Árbol's `ui-dialog` classes. */
function Frame({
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
}) {
  const narrow = useNarrowScreen();
  const onOpenChange = (next: boolean) => {
    if (!next && !busy) {
      onClose();
    }
  };
  const frame = { title, description, footer, closeLabel, busy };
  if (variant === 'alert') {
    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogBackdrop className="ui-dialog-backdrop" />
        <AlertDialogContent
          className="ui-dialog ui-dialog--modal ui-dialog--alert"
          initialFocus={initialFocus}
        >
          <Frame parts={ALERT_PARTS} {...frame} closable={false}>
            {children}
          </Frame>
        </AlertDialogContent>
      </AlertDialog>
    );
  }
  if (variant === 'modal' && !narrow) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogBackdrop className="ui-dialog-backdrop" />
        <DialogContent className="ui-dialog ui-dialog--modal" initialFocus={initialFocus}>
          <Frame parts={DIALOG_PARTS} {...frame}>
            {children}
          </Frame>
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <Drawer open={open} onOpenChange={onOpenChange} side={narrow ? 'bottom' : 'right'}>
      <DrawerBackdrop className="ui-dialog-backdrop" />
      <DrawerContent className={`ui-dialog ui-dialog--${variant}`} initialFocus={initialFocus}>
        <Frame parts={DRAWER_PARTS} {...frame}>
          {children}
        </Frame>
      </DrawerContent>
    </Drawer>
  );
}
