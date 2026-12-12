import type { ComponentDocs } from '../../docs/component-docs';
import { minutesAgo } from '../sample-conversation';
import { ChatQuestion } from './chat-question';

export const docs: ComponentDocs = {
  title: 'ChatQuestion',
  category: 'Chat',
  description:
    'The person’s question, which opens its turn: its documents, its mentions as links, and a pencil to change it and send it again.',
  accessibility:
    'Editing a question opens it in place: Escape cancels and puts back the words that were there. Its time is a `time` element read whole, with its label.',
  examples: [
    {
      title: 'A question',
      render: () => (
        <ChatQuestion
          text="¿Cómo va la presión de Marta Ejemplo este año?"
          at={minutesAgo(3)}
          onEdit={() => undefined}
        />
      ),
    },
    {
      title: 'With a document and a mention',
      render: () => (
        <ChatQuestion
          text="Compara [@Marta Ejemplo](record://patient/pat_ejemplo) con este examen"
          files={[{ name: 'Perfil lipídico.pdf', mediaType: 'application/pdf' }]}
          at={minutesAgo(1)}
          mentionHref={(mention) => `#${mention.kind}/${mention.id}`}
        />
      ),
    },
    {
      title: 'A changed question',
      description: 'Its versions, and the way to the others.',
      render: () => (
        <ChatQuestion
          text="¿Y la diastólica?"
          branch={{ index: 1, total: 2, onChoose: () => undefined }}
          narrow
          at={minutesAgo(2)}
        />
      ),
    },
  ],
};
