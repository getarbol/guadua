import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';

import { DICTATION_ENGLISH, DICTATION_SPANISH } from '../../audio/use-dictation';
import { APPROVAL_ENGLISH, APPROVAL_SPANISH } from '../approval-card/approval-card';
import { describeApprovals } from '../approval-card/describe-approvals';
import type { ApprovalRequest } from '../approval-card/describe-approvals';
import { THUMB_ENGLISH, THUMB_SPANISH } from '../attachments/attachment-cards';
import { REFUSALS_ENGLISH, REFUSALS_SPANISH } from '../attachments/use-attachments';
import { ChatProvider } from '../chat-context';
import type { ChatSettings } from '../chat-context';
import { CHAT_ENGLISH, CHAT_SPANISH } from '../labels';
import { saveFile } from '../save-file';
import type { ChatStep } from '../types';
import { ArbiFace } from './arbi-face';
import { AssistantContext } from './assistant-context';
import type { AssistantSettings } from './assistant-context';
import { KeptThumb } from './assistant-documents';
import { OWN, describeOwn } from './assistant-own';
import { readSharedStep, sharedStepKind } from './assistant-steps';

const WORDS = {
  es: {
    locale: 'es-CO',
    // What it reminds the person of outlives the conversation it was asked in.
    chat: {
      ...CHAT_SPANISH,
      deleteAllBody: 'Se eliminan los mensajes. Los recordatorios se conservan.',
    },
    approval: APPROVAL_SPANISH,
    attach: { labels: REFUSALS_SPANISH, thumbLabels: THUMB_SPANISH },
    dictation: DICTATION_SPANISH,
  },
  en: {
    locale: 'en',
    chat: { ...CHAT_ENGLISH, deleteAllBody: 'Messages are deleted. Reminders are kept.' },
    approval: APPROVAL_ENGLISH,
    attach: { labels: REFUSALS_ENGLISH, thumbLabels: THUMB_ENGLISH },
    dictation: DICTATION_ENGLISH,
  },
};

/** How the assistant writes, in an answer, the address of a document it made: read with the person's token, it opens for nobody else. */
const MADE = /^arbi:\/\/documents\/([\w-]{1,100})$/u;

/** A document of the conversation, read back from the product to draw it. */
const keptThumb: ChatSettings['renderFile'] = (file, { onRemove }) => (
  <KeptThumb file={file} onRemove={onRemove} />
);

/**
 * A product's assistant around its chats: which one it is, who is signed in, and what every chat of the product shares.
 *
 * @example
 * <AssistantProvider assistant={arbi} person={`${organizationId}:${userId}`} renderLink={routerLink}>
 *   <AssistantPage conversationId={id} onOpen={open} onNew={leave} hrefOf={(each) => `/arbi/${each}`} />
 * </AssistantProvider>
 */
export function AssistantProvider({
  assistant,
  person,
  organization,
  language = 'es',
  describe = describeApprovals,
  attach = true,
  kindOf,
  linksOf,
  shortcuts,
  mentions,
  mentionHref,
  reminderLinks,
  readStep,
  linkOf,
  labels,
  locale,
  children,
  ...chat
}: AssistantSettings & { children: ReactNode }) {
  const words = WORDS[language];
  const written = locale ?? words.locale;
  const voice = useQuery(assistant.voice());
  const client = useQueryClient();
  const linkTo = useCallback(
    (address: string) => {
      const [, id] = MADE.exec(address) ?? [];
      return id === undefined
        ? linkOf?.(address)
        : {
            onPress: async (name: string) => {
              const file = await assistant.resources.readDocument(id);
              const made = client
                .getQueryData(assistant.library(person).queryKey)
                ?.find((each) => each.id === id);
              saveFile(file, made?.name ?? name);
            },
          };
    },
    [assistant, person, client, linkOf]
  );
  const shared = useMemo(
    () => ({
      assistant,
      person,
      describe: (requests: readonly ApprovalRequest[]) =>
        requests.flatMap((request) =>
          OWN.test(request.name) ? describeOwn(request, language, written, organization) : describe([request])
        ),
      attach,
      kindOf: sharedStepKind(kindOf),
      linksOf,
      shortcuts,
      mentions,
      mentionHref,
      reminderLinks,
      words,
    }),
    [
      assistant,
      person,
      organization,
      language,
      written,
      describe,
      attach,
      kindOf,
      linksOf,
      shortcuts,
      mentions,
      mentionHref,
      reminderLinks,
      words,
    ]
  );
  const said = useMemo(() => ({ ...words.chat, ...labels }), [words, labels]);
  const { reading } = chat;
  const readAny = useCallback(
    (step: ChatStep) => readStep?.(step) ?? readSharedStep(step, language, said, reading),
    [readStep, language, said, reading]
  );
  return (
    <AssistantContext value={shared}>
      <ChatProvider
        labels={said}
        locale={written}
        speech={voice.data ? assistant.speech : undefined}
        face={ArbiFace}
        renderFile={assistant.documents && keptThumb}
        linkOf={linkTo}
        readStep={readAny}
        {...chat}
      >
        {children}
      </ChatProvider>
    </AssistantContext>
  );
}
