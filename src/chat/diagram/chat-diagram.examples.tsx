import type { ComponentDocs } from '../../docs/component-docs';
import { ChatDiagram } from './chat-diagram';

export const docs: ComponentDocs = {
  title: 'ChatDiagram',
  category: 'Chat',
  description:
    'A diagram an answer draws from Mermaid text, in the brand look: white boxes edged by a hairline, ink words and arrows, in light and dark. AnswerText draws one for every ```mermaid block. mermaid loads only with the first diagram (an optional peer).',
  examples: [
    {
      title: 'A flow',
      render: () => (
        <ChatDiagram
          source={[
            'flowchart LR',
            '  A[Historia clínica] --> B[Bandeja de Manglar]',
            '  C[Agenda] --> B',
            '  B --> D[(Bodega)]',
            '  D --> E[Preguntas de la organización]',
            '  D --> F[Arbi]',
          ].join('\n')}
        />
      ),
    },
    {
      title: 'A sequence',
      render: () => (
        <ChatDiagram
          source={[
            'sequenceDiagram',
            '  participant P as Paciente (Ejemplo)',
            '  participant A as Agente de Arbol',
            '  participant C as Agenda',
            '  P->>A: Pide una cita',
            '  A->>C: Busca un espacio',
            '  C-->>A: Martes 9:30',
            '  A-->>P: Cita confirmada',
          ].join('\n')}
        />
      ),
    },
    {
      title: 'Text that is not a diagram',
      description: 'It stays readable as its text, with one line that says so.',
      render: () => <ChatDiagram source={'flowchart LR\n  A[Inicio --> '} />,
    },
  ],
};
