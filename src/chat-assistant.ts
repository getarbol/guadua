/**
 * @arbol-ai/guadua/chat/assistant: a product's whole assistant from its address. `createAssistant` says where it
 * answers and who asks; `AssistantProvider` gives it the product's words, face and router; `AssistantPage` is its page
 * (history, conversation, side panel), `AssistantPanel` the same beside any page, and `AssistantChat` the chat alone.
 * The conversations, the versions of a changed question, the changes to approve, the documents, what it remembers, the
 * voice, the reminders and the person's permission come from the assistant's server. Its own entry because it reads
 * that server through `@tanstack/react-query`, beside the `eve` peer of `@arbol-ai/guadua/chat/eve`.
 */
export { createAssistant, isConversationId } from './chat/assistant/assistant';
export type { Assistant, AssistantOptions } from './chat/assistant/assistant';
export type { AssistantDocuments } from './chat/assistant/documents';

export { AssistantProvider } from './chat/assistant/assistant-provider';
export { ArbiFace } from './chat/assistant/arbi-face';
export { useAssistant } from './chat/assistant/assistant-context';
export type { AssistantSettings } from './chat/assistant/assistant-context';

export { AssistantChat, useRememberedConversation } from './chat/assistant/assistant-chat';
export type { AnswerApprovals, AssistantChatProps, AssistantRequest } from './chat/assistant/assistant-chat';

export { AssistantHistory, AssistantPage } from './chat/assistant/assistant-page';
export type { AssistantHistoryProps, AssistantPageProps } from './chat/assistant/assistant-page';

export { AssistantPanel } from './chat/assistant/assistant-panel';
export type { AssistantPanelProps } from './chat/assistant/assistant-panel';
export { createAssistantDock } from './chat/assistant/assistant-dock';
export type { AssistantDock, AssistantDockState } from './chat/assistant/assistant-dock';

export { useAssistantHistory } from './chat/assistant/use-assistant-history';
