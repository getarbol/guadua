import type { ComponentDocs } from '../../docs/component-docs';
import { Spinner } from '../spinner/spinner';
import { Skeleton, SkeletonRows } from './skeleton';

export const docs: ComponentDocs = {
  title: 'Skeleton',
  category: 'Feedback',
  description:
    'The shape of content that is coming, at its final size so nothing jumps. A spinner is for a short wait on content already on screen, never a page placeholder.',
  examples: [
    {
      title: 'Lines',
      render: () => (
        <div className="grid max-w-[360px] gap-2">
          <Skeleton width="60%" height={18} />
          <Skeleton />
          <Skeleton width="80%" />
        </div>
      ),
    },
    {
      title: 'Table rows',
      render: () => (
        <div className="ui-table-wrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Documento</th>
                <th>Última visita</th>
              </tr>
            </thead>
            <tbody>
              <SkeletonRows rows={3} widths={['70%', '55%', '40%']} />
            </tbody>
          </table>
        </div>
      ),
    },
    {
      title: 'List rows',
      description: 'A history of conversations while it loads: one line per row, each its own length.',
      render: () => (
        <ul role="status" aria-label="Cargando conversaciones" className="max-w-[280px]">
          <SkeletonRows
            as="li"
            rows={5}
            widths={(row) => [['78%', '62%', '86%', '54%', '70%'][row] ?? '60%']}
          />
        </ul>
      ),
    },
    {
      title: 'A conversation',
      description:
        'The shape of the messages that are coming: a question at the right, an answer of three lines.',
      render: () => (
        <div role="status" aria-label="Cargando la conversación" className="grid max-w-[480px] gap-6">
          <div className="flex justify-end">
            <Skeleton width="52%" height={40} className="rounded-[20px]" />
          </div>
          <div className="flex gap-3">
            <Skeleton circle width={28} height={28} />
            <div className="grid flex-1 gap-2.5 pt-1">
              <Skeleton width="92%" height={14} />
              <Skeleton width="84%" height={14} />
              <Skeleton width="58%" height={14} />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Spinner',
      render: () => (
        <div className="flex items-center gap-6">
          <Spinner />
          <Spinner large />
          <Spinner label="Guardando…" />
        </div>
      ),
    },
  ],
};
