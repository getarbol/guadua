import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { say, Toaster } from './toast';

export const docs: ComponentDocs = {
  title: 'Toast',
  category: 'Feedback',
  description:
    '`say()` says that something was done, at the foot of the screen, for four seconds: for a change whose dialog closed when it was saved. One at a time. A failure is read where it was asked, never here. Mount `Toaster` once, at the root.',
  examples: [
    {
      title: 'Saying it was done',
      render: () => (
        <>
          <Button
            className={button()}
            onClick={() => {
              say('Paciente registrado');
            }}
          >
            Registrar
          </Button>
          <Toaster />
        </>
      ),
    },
  ],
};
