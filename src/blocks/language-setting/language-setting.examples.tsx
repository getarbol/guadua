import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { LanguageSetting } from './language-setting';

function Language() {
  const [language, setLanguage] = useState('es');
  return <LanguageSetting value={language} onChange={setLanguage} />;
}

export const docs: ComponentDocs = {
  title: 'LanguageSetting',
  category: 'Forms',
  description: 'An immediate choice of interface language in a settings section.',
  accessibility: 'The section heading also labels the segmented control. Each option uses its own language.',
  examples: [{ title: 'Interface language', render: () => <Language /> }],
};
