import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SessionList } from './session-list';
import type { SessionDevice } from './session-list';

function Devices() {
  const [sessions, setSessions] = useState<SessionDevice[]>([
    {
      id: 'phone',
      isCurrent: false,
      userAgent: 'Mozilla/5.0 (Android 14) Chrome/121.0',
      lastActivityAt: null,
      currentLocation: { cityName: 'Medellín', countryISOCode: 'CO' },
    },
    {
      id: 'desk',
      isCurrent: true,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0) Firefox/121.0',
      lastActivityAt: null,
      currentLocation: null,
    },
  ]);
  return (
    <SessionList
      sessions={sessions}
      onRevoke={async (target) => {
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 250);
        });
        setSessions((rows) =>
          rows.filter((row) => (target === 'others' ? row.isCurrent : row.id !== target.id))
        );
      }}
    />
  );
}

export const docs: ComponentDocs = {
  title: 'SessionList',
  category: 'Actions',
  description: 'Signed-in devices with a confirmation for ending one session or all other sessions.',
  accessibility:
    'Each action names its device. The current session is labeled and has no sign-out control. An unsuccessful action leaves the dialog open with the error.',
  examples: [{ title: 'Active sessions', render: () => <Devices /> }],
};
