import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { iconButton } from '../recipes';
import { ResizableHandle, ResizablePanel, ResizableRoot, Split } from './resizable';
import { useSplit } from './use-split';

export const docs: ComponentDocs = {
  title: 'Resizable',
  category: 'Layout',
  description:
    'Panels the person widens, narrows or folds, on ui-sdk. `useSplit` remembers the side panel in this browser and folds it with a glide; `Split` draws a main panel and a side one; `ResizableRoot` and its parts take every prop ui-sdk documents.',
  accessibility:
    'The divider is a separator that takes focus: the arrow keys resize the panels, and Enter folds or unfolds the side panel.',
  examples: [
    {
      title: 'A side panel that folds',
      description: 'Drag the line, double-click it, or use the button. Reload: it opens as it was left.',
      render: () => <SplitExample />,
    },
    {
      title: 'Composed from its parts',
      render: () => (
        <ResizableRoot className="border-hairline h-40 rounded-[18px] border" autoSaveId="guadua-docs-three">
          <ResizablePanel defaultSize={30} minSize={20} className="bg-paper p-4 text-[14px]">
            Índice
          </ResizablePanel>
          <ResizableHandle aria-label="Cambiar el ancho del índice" />
          <ResizablePanel className="p-4 text-[14px]">Nota</ResizablePanel>
          <ResizableHandle aria-label="Cambiar el ancho de los documentos" />
          <ResizablePanel defaultSize={30} minSize={20} className="bg-paper p-4 text-[14px]">
            Documentos
          </ResizablePanel>
        </ResizableRoot>
      ),
    },
  ],
};

const SplitExample = () => {
  const arbi = useSplit('guadua-docs-split', { defaultSize: '240px', min: '200px', max: '60%' });
  return (
    <div className="grid gap-3">
      <Button
        className={iconButton}
        aria-label={arbi.shown ? 'Ocultar Arbi' : 'Mostrar Arbi'}
        onClick={arbi.toggle}
      >
        <Icon name="panel-right" size={18} />
      </Button>
      <Split
        split={arbi}
        className="border-hairline h-48 rounded-[18px] border"
        mainMinSize="200px"
        handleLabel="Cambiar el ancho de Arbi"
        main={<p className="m-0 p-4 text-[15px]">La consulta</p>}
        side={<p className="m-0 w-[200px] p-4 text-[15px]">Arbi</p>}
        sideClassName="bg-paper"
      />
    </div>
  );
};
