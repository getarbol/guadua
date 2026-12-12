import { Avatar } from '../../components/avatar/avatar';
import { Button } from '../../components/button/button';
import { DocumentId } from '../../components/document-id/document-id';
import { Icon } from '../../components/icon/icon';
import { button, criticalPill, pendingPill } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { AddFact, Fact, Facts, RecordHeader } from './record-header';

const noop = () => undefined;

export const docs: ComponentDocs = {
  title: 'RecordHeader',
  category: 'Layout',
  description:
    "The head of a record's page: its name as the page's `h1` with its state beside it, a quiet line of what it is, the facts in small capitals (a quiet «+ Agregar» for one nobody recorded), and its actions with a «…» menu. `compactOnScroll` adds the sticky bar that keeps the way back, the actions and the name in view on a computer.",
  accessibility:
    "The record's name is the page's one `h1`. A fact nobody recorded is a button that says what is missing («Agregar la aseguradora»), and the «…» menu is named for the record (`menuLabel`), unique on the page.",
  examples: [
    {
      title: 'A patient',
      render: () => (
        <RecordHeader
          back={{ href: '#', label: 'Pacientes' }}
          title="Marta Lucía Gómez Restrepo"
          meta={['Femenino', '54 años']}
          facts={[
            { label: 'Documento', value: <DocumentId type="CC" number="12345678" /> },
            { label: 'Aseguradora', value: 'Sura' },
            { label: 'Teléfono', value: null, addLabel: 'el teléfono', onAdd: noop },
            { label: 'Nacimiento', value: '14 ago 1972' },
          ]}
          actions={
            <Button className={button()}>
              <Icon name="pencil" />
              Editar datos
            </Button>
          }
          primaryAction={
            <Button className={button({ tone: 'ink' })}>
              <Icon name="mic" />
              Empezar consulta
            </Button>
          }
          menu={[{ value: 'archive', label: 'Archivar', icon: 'archive', danger: true, onSelect: noop }]}
          menuLabel="Más acciones de Marta Gómez"
        >
          <p className="m-0 flex flex-wrap items-center gap-1.5">
            <span className={criticalPill}>Penicilina</span>
          </p>
        </RecordHeader>
      ),
    },
    {
      title: 'With a picture and a state',
      render: () => (
        <RecordHeader
          avatar={<Avatar name="Dra. Ana Gómez" size="lg" />}
          title="Historia clínica"
          status={<span className={pendingPill}>Sin validar</span>}
          meta={['Jueves 4 dic 2026, 09:58']}
        />
      ),
    },
    {
      title: 'Facts on their own',
      description: '`Facts`, `Fact` and `AddFact` for a head drawn by hand.',
      render: () => (
        <Facts>
          <Fact label="Documento">
            <DocumentId type="CE" number="987654" />
          </Fact>
          <Fact label="Aseguradora">
            <AddFact label="la aseguradora" onAdd={noop} />
          </Fact>
        </Facts>
      ),
    },
  ],
};
