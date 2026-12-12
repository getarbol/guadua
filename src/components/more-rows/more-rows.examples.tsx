import { useCallback, useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { MoreRows } from './more-rows';

const TOTAL = 60;

function LongList() {
  const [shown, setShown] = useState(12);
  const more = useCallback(() => {
    setTimeout(() => {
      setShown((current) => Math.min(TOTAL, current + 12));
    }, 500);
  }, []);
  return (
    <div className="border-hairline h-64 max-w-[360px] overflow-y-auto rounded-xl border">
      <ul className="divide-hairline divide-y">
        {Array.from({ length: shown }, (_, index) => (
          <li key={index} className="px-2.5 py-2 text-[14px]">
            Conversación {index + 1}
          </li>
        ))}
      </ul>
      {shown < TOTAL && <MoreRows shown={shown} total={TOTAL} onReach={more} />}
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'MoreRows',
  category: 'Data',
  description:
    'The end of a long list: when it comes into view the next page is asked for, so a list of hundreds costs one page. Shows a placeholder row and how many are shown of how many.',
  examples: [{ title: 'Scroll to load', render: () => <LongList /> }],
};
