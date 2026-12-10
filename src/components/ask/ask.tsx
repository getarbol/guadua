import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../button/button';
import { Modal } from '../modal/modal';
import { button } from '../recipes';

/** A question asked before something that cannot be taken back. */
export interface Question {
  title: string;
  /** A fact the person needs to answer, in one sentence. */
  description?: string;
  /** What changes or is lost, one short line each: «Motivo de consulta», «Plan». */
  details?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  /** The confirming button destroys something: it is drawn in coral. */
  danger?: boolean;
  /** A third way out, at the start of the row: «Salir sin guardar». */
  other?: string;
  /**
   * Work the confirming button does before the question closes, such as saving before leaving. It answers the text of
   * what went wrong, or null; while it runs the button spins and nothing else answers, and on a failure the question
   * stays open and says why.
   */
  work?: () => Promise<string | null>;
  /** Names the confirming button for an agent acting on the page (`data-agent-confirm`). */
  agentConfirm?: string;
}

/** The words `useAsk` says on its own, in the interface's language. */
export interface AskLabels {
  /** The cancelling button, when a question names none. */
  cancel: string;
  /** What a failed `work` says when it gives no reason. */
  failed: string;
}

const SPANISH: AskLabels = { cancel: 'Cancelar', failed: 'No se pudo. Inténtalo de nuevo.' };

/** «yes» is the confirming button; «other» the third way; «no» cancelling, Escape, or the page going away. */
export type Answer = 'yes' | 'no' | 'other';

/**
 * Asks in an app dialog and waits for the answer, as `window.confirm` did, so the code that asks reads top to bottom:
 * `if ((await ask(question)) !== 'yes') return;`. Render `dialog` once in the component that asks. Never
 * `window.confirm`: the browser's box cannot say what changes, wears none of the product and blocks the whole tab.
 */
export function useAsk(labels: AskLabels = SPANISH): {
  ask: (question: Question) => Promise<Answer>;
  dialog: ReactNode;
} {
  // The question stays after it is answered, so the dialog leaves with its words instead of going blank.
  const [question, setQuestion] = useState<Question | null>(null);
  const [open, setOpen] = useState(false);
  const pending = useRef<((answer: Answer) => void) | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const settle = useCallback((answer: Answer) => {
    pending.current?.(answer);
    pending.current = null;
    setOpen(false);
  }, []);

  // A page that goes while it asks answers «no», so whatever awaited the answer never hangs.
  useEffect(() => () => pending.current?.('no'), []);

  const ask = useCallback(async (next: Question) => {
    pending.current?.('no');
    setBusy(false);
    setProblem(null);
    setQuestion(next);
    setOpen(true);
    return await new Promise<Answer>((resolve) => {
      pending.current = resolve;
    });
  }, []);

  const confirm = async () => {
    if (!question?.work) {
      settle('yes');
      return;
    }
    setBusy(true);
    setProblem(null);
    const failure = await question.work().catch(() => labels.failed);
    setBusy(false);
    if (failure === null) {
      settle('yes');
      return;
    }
    setProblem(failure);
  };

  const dialog = question && (
    <Modal
      open={open}
      onClose={() => {
        settle('no');
      }}
      title={question.title}
      description={question.description}
      variant="alert"
      busy={busy}
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          {question.other && (
            <Button
              className={`${button({ tone: 'ghost' })} sm:mr-auto`}
              disabled={busy}
              onClick={() => {
                settle('other');
              }}
            >
              {question.other}
            </Button>
          )}
          <Button
            className={button({ tone: 'line' })}
            disabled={busy}
            onClick={() => {
              settle('no');
            }}
          >
            {question.cancelLabel ?? labels.cancel}
          </Button>
          <Button
            className={button({ tone: question.danger ? 'destructive' : 'ink' })}
            loading={busy}
            data-agent-confirm={question.agentConfirm}
            onClick={() => void confirm()}
          >
            {question.confirmLabel}
          </Button>
        </div>
      }
    >
      {question.details && <Changed lines={question.details} />}
      {problem && (
        <p role="alert" className="text-coral-ink motion-safe:animate-form-problem mt-3 text-[14px]">
          {problem}
        </p>
      )}
    </Modal>
  );
  return { ask, dialog };
}

/** What changes or is lost, one line each between hairlines: every question that lists them draws them alike. */
export function Changed({ lines }: { lines: string[] }) {
  if (lines.length === 0) {
    return null;
  }
  return (
    <ul className="border-hairline divide-hairline divide-y border-y">
      {lines.map((line) => (
        <li key={line} className="text-ink truncate py-2.5 text-[15px]">
          {line}
        </li>
      ))}
    </ul>
  );
}
