import type { ReactNode } from 'react';

import { Button } from '../button/button';
import { Modal } from '../modal/modal';
import { button } from '../recipes';

/**
 * Asks before an action. While `busy` the confirming button spins and nothing else answers: cancelling, Escape and the
 * X wait for the action, so a click never seems lost and a half-done deletion is never walked away from.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  danger = false,
  busy = false,
  agentConfirm,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: ReactNode;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  agentConfirm?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const tone = danger ? 'destructive' : 'ink';
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      variant="alert"
      busy={busy}
      footer={
        <>
          <Button className={button({ tone: 'line' })} disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            className={button({ tone })}
            loading={busy}
            data-agent-confirm={agentConfirm}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
