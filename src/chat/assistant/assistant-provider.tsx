import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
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
import { AssistantContext } from './assistant-context';
import type { AssistantSettings } from './assistant-context';
import { KeptThumb } from './assistant-documents';
import { OWN, describeOwn } from './assistant-own';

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

/** A document of the conversation, read back from the product to draw it. */
const keptThumb: ChatSettings['renderFile'] = (file, { onRemove }) => (
  <KeptThumb file={file} onRemove={onRemove} />
);

/**
 * A product's assistant around its chats: which one it is, who is signed in, and what every chat of the product shares.
 *
 * @example
 * <AssistantProvider assistant={arbi} person={`${organizationId}:${userId}`} face={ArbiFace} renderLink={routerLink}>
 *   <AssistantPage conversationId={id} onOpen={open} onNew={leave} hrefOf={(each) => `/arbi/${each}`} />
 * </AssistantProvider>
 */
export function AssistantProvider({
  assistant,
  person,
  language = 'es',
  describe = describeApprovals,
  attach = true,
  kindOf,
  linksOf,
  shortcuts,
  mentions,
  mentionHref,
  reminderLinks,
  labels,
  locale,
  children,
  ...chat
}: AssistantSettings & { children: ReactNode }) {
  const words = WORDS[language];
  const written = locale ?? words.locale;
  const voice = useQuery(assistant.voice());
  const shared = useMemo(
    () => ({
      assistant,
      person,
      describe: (requests: readonly ApprovalRequest[]) =>
        requests.flatMap((request) =>
          OWN.test(request.name) ? describeOwn(request, language, written) : describe([request])
        ),
      attach,
      kindOf,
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
  return (
    <AssistantContext value={shared}>
      <ChatProvider
        labels={said}
        locale={written}
        speech={voice.data ? assistant.speech : undefined}
        renderFile={assistant.documents && keptThumb}
        {...chat}
      >
        {children}
      </ChatProvider>
    </AssistantContext>
  );
}
