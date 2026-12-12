import { useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { Modal } from '../modal/modal';
import { SegmentedChoice } from '../segmented-choice/segmented-choice';
import { itemsOf, rawOf, readableFields, subjectOf } from './reading';
import type { ReadingOptions } from './reading';

/** The words of a {@link DataInspector}, in Spanish by default. */
export interface DataInspectorLabels {
  view: string;
  summary: string;
  /** Over what was sent. */
  asked: string;
  /** Over what came back. */
  answered: string;
  /** A row of a list that names nothing. */
  item: (position: number) => string;
  /** The rows of a long list the summary leaves to the JSON. */
  more: (count: number) => string;
  failed: string;
  nothing: string;
  copy: string;
  copied: string;
  close: string;
}

/** Reading with no product's words: only what every API shares. */
const NO_READING: ReadingOptions = {};

const LABELS: DataInspectorLabels = {
  view: 'Vista',
  summary: 'Resumen',
  asked: 'Pidió',
  answered: 'Respondió',
  item: (position) => `Elemento ${position}`,
  more: (count) => `+${count.toLocaleString('es-CO')} más`,
  failed: 'No se pudo hacer',
  nothing: 'Nada que mostrar',
  copy: 'Copiar',
  copied: 'Copiado',
  close: 'Cerrar',
};

/** The most rows of a list the summary shows; the JSON view has every one. */
const LISTED = 50;

type View = 'summary' | 'json';

/**
 * A call in full (an assistant's tool, a webhook, an integration's request): what it asked for and what came back,
 * read the way a record's screen reads («Resumen»: field names as words, dates as dates, ids left out, a list by the
 * names of its rows), or exactly as it went and came («JSON», with a copy button) for whoever wants to check it. A
 * call whose request and answer hold nothing a person reads opens on the JSON, with no choice to make. What the
 * product's fields and values mean arrives as `reading` ({@link ReadingOptions}).
 *
 * @example
 * <DataInspector
 *   open={step !== null}
 *   onClose={() => setStep(null)}
 *   title="Revisó Folium"
 *   input={step?.input}
 *   output={step?.output}
 *   reading={{ fieldLabels: { documentNumber: 'Documento', limit: null } }}
 * />
 */
export function DataInspector({
  open,
  onClose,
  title,
  description,
  input,
  output,
  failed = false,
  reading = NO_READING,
  labels,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** One line on what it was about. */
  description?: ReactNode;
  /** What was sent. */
  input?: unknown;
  /** What came back. */
  output?: unknown;
  /** The call failed: the summary says so when nothing came back. */
  failed?: boolean;
  reading?: ReadingOptions;
  labels?: Partial<DataInspectorLabels>;
}) {
  const words = { ...LABELS, ...labels };
  const [view, setView] = useState<View>('summary');
  const sent = readableFields(input, reading);
  const items = itemsOf(output);
  const answer = items ? [] : readableFields(output, reading);
  const summarized = failed || sent.length > 0 || items !== undefined || answer.length > 0;
  return (
    <Modal
      open={open}
      onClose={() => {
        onClose();
        setView('summary');
      }}
      title={title}
      description={description}
      closeLabel={words.close}
    >
      <div className="grid gap-5">
        {summarized && (
          <SegmentedChoice
            label={words.view}
            options={[
              { value: 'summary', label: words.summary },
              { value: 'json', label: 'JSON' },
            ]}
            value={view}
            onChange={setView}
            className="justify-self-start"
          />
        )}
        {summarized && view === 'summary' ? (
          <div className="grid gap-5">
            {sent.length > 0 && (
              <section>
                <h3 className={HEADING}>{words.asked}</h3>
                <Fields fields={sent} />
              </section>
            )}
            <section>
              <h3 className={HEADING}>
                {words.answered}
                {items && <span className="text-faint normal-case"> · {items.length}</span>}
              </h3>
              {items && (
                <ul className="divide-hairline divide-y">
                  {items.slice(0, LISTED).map((item, index) => (
                    // Rows of an answer have no key a person reads; their place is their identity here.
                    // oxlint-disable-next-line react/no-array-index-key
                    <li key={index} className="text-ink py-2 text-[14px] break-words">
                      {subjectOf(item, reading) ?? words.item(index + 1)}
                    </li>
                  ))}
                  {items.length > LISTED && (
                    <li className="text-muted py-2 text-[13px]">{words.more(items.length - LISTED)}</li>
                  )}
                </ul>
              )}
              {!items && answer.length > 0 && <Fields fields={answer} />}
              {!items && answer.length === 0 && (
                <p className="text-muted py-2 text-[14px]">{failed ? words.failed : words.nothing}</p>
              )}
            </section>
          </div>
        ) : (
          <Raw text={rawOf(input, output)} copy={words.copy} copied={words.copied} />
        )}
      </div>
    </Modal>
  );
}

const HEADING = 'text-faint mb-1 text-[12px] font-medium tracking-[0.14em] uppercase';

function Fields({ fields }: { fields: readonly [string, string][] }) {
  return (
    <dl className="divide-hairline divide-y">
      {fields.map(([label, value], index) => (
        // A label can repeat: two fields of the same name in a request body.
        // oxlint-disable-next-line react/no-array-index-key
        <div key={`${label}-${index}`} className="grid gap-0.5 py-2.5 sm:grid-cols-[150px_1fr] sm:gap-4">
          <dt className="text-muted text-[13px]">{label}</dt>
          <dd className="text-ink text-[14px] leading-[1.5] break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Copies to the clipboard; false where the browser has none or refuses. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function Raw({ text, copy, copied: copiedLabel }: { text: string; copy: string; copied: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <Button
        className="text-muted hover:text-ink hover:bg-ghost absolute top-2 right-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-white/90 px-3 text-[13px] transition-colors duration-150"
        onClick={async () => {
          const done = await copyText(text);
          setCopied(done);
        }}
      >
        <Icon name={copied ? 'check' : 'copy'} />
        {copied ? copiedLabel : copy}
      </Button>
      <pre className="bg-paper text-ink-2 max-h-[55vh] overflow-auto rounded-xl p-4 pt-12 font-mono text-[12px] leading-[1.55] break-words whitespace-pre-wrap">
        {text}
      </pre>
    </div>
  );
}
