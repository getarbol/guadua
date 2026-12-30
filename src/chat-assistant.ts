/**
 * @arbol-ai/guadua/chat/assistant: a product's whole assistant from its address. `createAssistant` says where it
 * answers and who asks; `AssistantProvider` gives it the product's words, face and router; `AssistantPage` is its page
 * (history, conversation, side panel) and `AssistantChat` the same chat beside any other work. The conversations, the
 * versions of a changed question, the changes to approve, the voice, the reminders and the person's permission come
 * from the assistant's server. Its own entry because it reads that server through `@tanstack/react-query`, beside the
 * `eve` peer of `@arbol-ai/guadua/chat/eve`.
 */
export { createAssistant } from './chat/assistant/assistant';
export type { Assistant, AssistantOptions } from './chat/assistant/assistant';
export type { AssistantDocuments } from './chat/assistant/documents';

export { AssistantProvider } from './chat/assistant/assistant-provider';
export { useAssistant } from './chat/assistant/assistant-context';
export type { AssistantSettings } from './chat/assistant/assistant-context';

export { AssistantChat, useRememberedConversation } from './chat/assistant/assistant-chat';
export type { AnswerApprovals, AssistantChatProps, AssistantRequest } from './chat/assistant/assistant-chat';

export { AssistantHistory, AssistantPage } from './chat/assistant/assistant-page';
export type { AssistantHistoryProps, AssistantPageProps } from './chat/assistant/assistant-page';

export { useAssistantHistory } from './chat/assistant/use-assistant-history';
