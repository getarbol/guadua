import type { ComponentDocs } from '../../docs/component-docs';
import { Notice } from './notice';

export const docs: ComponentDocs = {
  title: 'Notice',
  category: 'Feedback',
  description:
    'A paper panel led by a dot, for what a page needs to say before its content. A critical one is read aloud at once.',
  examples: [
    {
      title: 'Tones',
      description:
        '`info` for a quiet fact, `arbol` when the assistant wrote something to review, `pending` when work remains, `critical` when save or load failed.',
      render: () => (
        <div className="grid max-w-[560px] gap-3">
          <Notice>La historia se guarda sola mientras escribes.</Notice>
          <Notice tone="arbol">Árbol escribió este resumen; revísalo antes de firmar.</Notice>
          <Notice tone="pending">Faltan dos campos por llenar antes de cerrar la consulta.</Notice>
          <Notice tone="critical">No se pudo guardar la nota. Revisa tu conexión.</Notice>
        </div>
      ),
    },
    {
      title: 'Above a form',
      description: 'Place it once above the fields, not inside every card.',
      render: () => (
        <div className="border-hairline grid max-w-[560px] gap-4 rounded-xl border p-4">
          <Notice tone="pending">Completa el consentimiento antes de enviar la orden.</Notice>
          <p className="text-muted text-[14px]">Motivo de consulta, plan y firmas van debajo.</p>
        </div>
      ),
    },
  ],
};
