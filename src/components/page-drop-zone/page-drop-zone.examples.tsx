import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { FilePicker, FilePickerTrigger } from '../file-picker/file-picker';
import { PageDropZone } from './page-drop-zone';

function Example() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <FilePicker
      layout="bare"
      accept=".pdf,image/*"
      className="flex items-center gap-3"
      onFiles={(files) => {
        setNames(files.map((file) => file.name));
      }}
    >
      <FilePickerTrigger />
      <span className="text-muted text-[14px]">
        {names.length > 0 ? names.join(', ') : 'Arrastra un archivo sobre la página'}
      </span>
      <PageDropZone title="Suelta para adjuntar" description="PDF o imágenes" />
    </FilePicker>
  );
}

export const docs: ComponentDocs = {
  title: 'PageDropZone',
  category: 'Media',
  description:
    'The whole page as a place to drop files: a file dragged over it veils the page with what dropping does, and dropped anywhere it goes to the FilePicker it sits in.',
  examples: [{ title: 'Drop anywhere', render: () => <Example /> }],
};
