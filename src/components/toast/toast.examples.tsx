import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { say, Toaster } from './toast';

export const docs: ComponentDocs = {
  title: 'Toast',
  category: 'Feedback',
  description:
    '`say()` speaks a short confirmation at the foot of the screen. Mount `<Toaster />` once at the app root. Failures stay where they were asked (a Notice or field error), not in a toast.',
  accessibility:
    '`say()` speaks through a polite status region, so a screen reader hears it without losing its place; a toast with an action («Deshacer») keeps it reachable by keyboard while its time runs.',
  examples: [
    {
      title: 'Saying it was done',
      description: 'One short sentence in Spanish, after a successful write.',
      render: () => (
        <div className="flex flex-wrap gap-3">
          <Button
            className={button({ tone: 'ink' })}
            onClick={() => {
              say('Paciente registrado');
            }}
          >
            Registrar
          </Button>
          <Button
            className={button()}
            onClick={() => {
              say('Cambios guardados');
            }}
          >
            Guardar nota
          </Button>
          <Toaster />
        </div>
      ),
    },
    {
      title: 'With a way back',
      description:
        'After something that can be undone (an archive, a deletion that can be restored), the toast offers «Deshacer» and shows its time running out.',
      render: () => (
        <div className="flex flex-wrap gap-3">
          <Button
            className={button()}
            onClick={() => {
              say('Conversación archivada', {
                action: {
                  label: 'Deshacer',
                  onClick: () => {
                    say('Conversación restaurada');
                  },
                },
              });
            }}
          >
            Archivar
          </Button>
          <Toaster />
        </div>
      ),
    },
  ],
};
