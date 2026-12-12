import { useEffect, useId, useState } from 'react';

import { AgoTime } from '../../components/ago-time/ago-time';
import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { button } from '../../components/recipes';
import { InlineTextArea } from '../../components/text-area/text-area';
import { useAppForm } from '../../form/form';
import { timeOf } from '../../format/dates';
import { VersionSwitch } from '../answer/version-switch';
import { DocumentThumb } from '../attachments/attachment-cards';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import { messagePieces } from '../mentions/mentions';
import type { ChatBranch, ChatFile, ChatMention } from '../types';

/** The longest question an assistant takes. */
export const QUESTION_LIMIT = 4000;

/**
 * The person's question, as a bubble at the right that opens its turn: its documents above it as cards, when it was
 * sent quiet beside it until the pointer rests there, a pencil that turns it into its field in place, and, for a
 * question that was changed, «‹ 2 de 3 ›» to the conversation of each version. Mentions sent as links
 * (`[@Marta](record://patient/pat_1)`) read as chips; `mentionHref` makes each one a link of the product's router.
 * With `narrow`, the time it was asked stays in view, as a clinical record writes it.
 *
 * @example
 * <ChatQuestion text={message.text} at={message.at} files={message.files} onEdit={(text) => edit(message.id, text)} />
 */
export function ChatQuestion({
  text,
  files,
  at,
  branch,
  onEdit,
  narrow = false,
  mentionScheme,
  mentionHref,
  labels,
}: {
  /** What the person asked. */
  text: string;
  /** The documents it carried. */
  files?: readonly ChatFile[] | undefined;
  /** When it was sent, in milliseconds. */
  at?: number | undefined;
  /** A changed question: which version shows. */
  branch?: ChatBranch | undefined;
  /** Sends the question again, changed; without it, the question has no pencil. */
  onEdit?: ((text: string) => void) | undefined;
  /** Beside a narrow column: the time it was asked shows under it. Default false. */
  narrow?: boolean;
  /** The scheme of the mentions it carries. Default `record`. */
  mentionScheme?: string | undefined;
  /** Where a mentioned record opens; without it, a mention is a chip that goes nowhere. */
  mentionHref?: ((mention: ChatMention) => string | undefined) | undefined;
  /** The question's words. */
  labels?: Partial<ChatLabels>;
}) {
  const settings = useChatSettings(labels);
  const words = settings.labels;
  const [editing, setEditing] = useState(false);
  if (editing && onEdit) {
    return (
      <EditQuestion
        text={text}
        labels={words}
        onCancel={() => {
          setEditing(false);
        }}
        onSend={(next) => {
          setEditing(false);
          onEdit(next);
        }}
      />
    );
  }
  const actions = (
    <div className="flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover/turn:opacity-100 focus-within:opacity-100">
      {at !== undefined && !narrow && (
        <AgoTime at={at} locale={settings.locale} label={words.sentAt} className="text-faint text-[12px]" />
      )}
      {onEdit && (
        <Button
          aria-label={words.edit}
          className="text-muted hover:bg-ghost hover:text-ink grid size-8 place-items-center rounded-full transition-colors"
          onClick={() => {
            setEditing(true);
          }}
        >
          <Icon name="pencil" size={16} />
        </Button>
      )}
    </div>
  );
  return (
    <div className="flex flex-col items-end gap-1.5">
      {files && files.length > 0 && <QuestionFiles files={files} label={words.documents} />}
      {text && (
        // The bubble's width is measured against the conversation, never against itself, and its time and pencil sit
        // beside it out of the flow: in the flow, they made the bubble narrower while the answer was written.
        <div className="group/turn relative max-w-[min(85%,560px)] sm:max-w-[min(78%,560px)]">
          <div className="absolute top-1/2 right-full -translate-y-1/2 pe-1 whitespace-nowrap">{actions}</div>
          <p className="bg-bloom-pale text-ink rounded-[20px] rounded-br-md px-3.5 py-2 text-[15px] leading-[1.55] wrap-anywhere whitespace-pre-wrap sm:px-4 sm:py-2.5">
            <QuestionText text={text} scheme={mentionScheme} href={mentionHref} />
          </p>
        </div>
      )}
      {narrow && at !== undefined && (
        <ClockTime
          at={at}
          locale={settings.locale}
          label={words.askedAt}
          className="text-faint -mt-0.5 px-1 text-[12px]"
        />
      )}
      {branch && <VersionSwitch {...branch} labels={labels} />}
    </div>
  );
}

/** A question's words, with each mention it carries as a chip. */
function QuestionText({
  text,
  scheme,
  href,
}: {
  text: string;
  scheme: string | undefined;
  href: ((mention: ChatMention) => string | undefined) | undefined;
}) {
  const { renderLink } = useChatSettings();
  const pieces = messagePieces(text, scheme);
  return pieces.map((piece, index) => {
    if (piece.type === 'text') {
      return piece.text;
    }
    const chip = 'bg-white/70 text-ink rounded-md px-1 font-medium';
    const target = href?.(piece.mention);
    const key = `${piece.mention.kind}-${piece.mention.id}-${index}`;
    if (!target) {
      return (
        <span key={key} className={chip}>
          {piece.text}
        </span>
      );
    }
    return (
      <span key={key}>
        {renderLink({ href: target, className: `${chip} hover:underline`, children: piece.text })}
      </span>
    );
  });
}

/** The documents a question carried, as cards above it. */
function QuestionFiles({ files, label }: { files: readonly ChatFile[]; label: string }) {
  const { renderFile, openFile } = useChatSettings();
  return (
    <ul aria-label={label} className="flex max-w-[min(78%,560px)] flex-wrap justify-end gap-2">
      {files.map((file, index) => (
        <li
          // A name can repeat: two photos of the same page.
          // oxlint-disable-next-line react/no-array-index-key
          key={`${file.name}-${index}`}
        >
          {renderFile ? (
            renderFile(file, {})
          ) : (
            <DocumentThumb
              name={file.name}
              mediaType={file.mediaType}
              href={file.href}
              onOpen={
                openFile
                  ? () => {
                      openFile(file);
                    }
                  : undefined
              }
            />
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * «10:42»: the time of day a question was asked or an answer given, as a clinical record writes it.
 *
 * @example
 * <ClockTime at={message.at} label="Preguntado a las" className="text-faint text-[12px]" />
 */
export function ClockTime({
  at,
  label,
  className,
  locale,
}: {
  /** When, in milliseconds. */
  at: number;
  /** What a screen reader says before the time. */
  label: string;
  className?: string | undefined;
  /** Default `es-CO`. */
  locale?: string | undefined;
}) {
  const instant = new Date(at).toISOString();
  const time = timeOf(instant, { locale });
  return (
    <time dateTime={instant} aria-label={`${label} ${time}`} className={className}>
      {time}
    </time>
  );
}

/** The question in place, open to change: sending it starts the answer again from there. */
function EditQuestion({
  text,
  labels,
  onCancel,
  onSend,
}: {
  text: string;
  labels: ChatLabels;
  onCancel: () => void;
  onSend: (text: string) => void;
}) {
  const fieldId = useId();
  // The question turns into its field where the person clicked, already in view: focus it without scrolling.
  useEffect(() => {
    const field = document.querySelector(`#${fieldId}`);
    if (field instanceof HTMLTextAreaElement) {
      field.focus({ preventScroll: true });
      field.setSelectionRange(field.value.length, field.value.length);
    }
  }, [fieldId]);
  const form = useAppForm({
    defaultValues: { question: text },
    onSubmit: ({ value }) => {
      const next = value.question.trim();
      if (next) {
        onSend(next);
      }
    },
  });
  return (
    <form.AppForm>
      <form.Form className="shadow-control-focus animate-field-note rounded-[20px] bg-white p-3 ps-4">
        <label htmlFor={fieldId} className="sr-only">
          {labels.edit}
        </label>
        <form.Field name="question">
          {(field) => (
            <InlineTextArea
              id={fieldId}
              value={field.state.value}
              maxLength={QUESTION_LIMIT}
              onValueChange={(value) => {
                field.handleChange(value);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  onCancel();
                }
              }}
              className="text-ink [field-sizing:content] max-h-60 min-h-12 w-full resize-none bg-transparent py-1 text-[15px] leading-[1.55] outline-none"
            />
          )}
        </form.Field>
        <div className="mt-2 flex justify-end gap-2">
          <Button className={button({ tone: 'ghost', size: 'sm' })} onClick={onCancel}>
            {labels.editCancel}
          </Button>
          <Button type="submit" className={button({ tone: 'ink', size: 'sm' })}>
            {labels.editSend}
          </Button>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
