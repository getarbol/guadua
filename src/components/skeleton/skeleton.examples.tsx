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
