import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_MESSAGES } from '../sample-conversation';
import { StepsPanel, chatPanelGroups } from './steps-panel';

export const docs: ComponentDocs = {
  title: 'StepsPanel',
  category: 'Chat',
  description:
    'The side panel of a conversation: question by question, its documents, the web pages it read and each step the assistant took, which opens in full. The product reads its steps into words (`readStep`).',
  examples: [
    {
      title: 'Sources and steps',
      render: () => (
        <div className="h-[480px] w-[380px] overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
          <StepsPanel groups={chatPanelGroups(SAMPLE_MESSAGES)} focus={null} onClose={() => undefined} />
        </div>
      ),
    },
    {
      title: 'Read by the product',
      render: () => (
        <div className="h-[360px] w-[380px] overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
          <StepsPanel
            groups={chatPanelGroups(SAMPLE_MESSAGES)}
            focus="msg_2"
            over
            onClose={() => undefined}
            readStep={(step) => ({
              kind: step.kind ?? 'other',
              title: step.kind === 'web' ? 'Buscó en internet' : 'Revisó las consultas',
              detail: step.kind === 'web' ? 'meta de presión arterial' : 'Marta Ejemplo',
            })}
          />
        </div>
      ),
    },
  ],
};
