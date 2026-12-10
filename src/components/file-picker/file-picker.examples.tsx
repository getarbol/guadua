import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Icon } from '../icon/icon';
import { FilePicker } from './file-picker';

export const docs: ComponentDocs = {
  title: 'FilePicker',
  category: 'Forms',
  description:
    'Attaching files: a quiet button that opens the picker, and a place to drop them. It keeps nothing: every file, refused ones included, goes to onFiles, and the product lists what it kept and why it refused the rest.',
  examples: [
    {
      title: 'Documents of a consultation',
      render: () => <PickerExample />,
    },
  ],
};

const PickerExample = () => {
  const [files, setFiles] = useState<string[]>([]);
  return (
    <div className="max-w-[560px]">
      <FilePicker
        accept="application/pdf,image/*"
        onFiles={(picked) => {
          setFiles([...files, ...picked.map((file) => file.name)]);
        }}
      >
        {files.length > 0 && (
          <ul className="grid gap-1.5">
            {files.map((name) => (
              <li key={name} className="text-ink-2 flex items-center gap-2 text-[14px]">
                <Icon name="file-text" />
                {name}
              </li>
            ))}
          </ul>
        )}
      </FilePicker>
    </div>
  );
};
