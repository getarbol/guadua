/**
 * `@arbol-ai/guadua/agent`: ui-sdk's agent bridge, re-exported so a product and Guadua share one copy of ui-sdk. Every
 * Guadua control is a ui-sdk part, so an agent created here reads and uses the screens built from Guadua.
 *
 * @example
 * import { createAgent } from '@arbol-ai/guadua/agent';
 * const agent = createAgent();
 */
export { agentTools, createAgent, registerTools } from '@ui-sdk/react/agent';
export type {
  AgentAction,
  AgentChange,
  AgentComponent,
  AgentStep,
  ObservedChange,
} from '@ui-sdk/react/agent';
