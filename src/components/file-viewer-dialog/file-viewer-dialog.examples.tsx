import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { FileViewerDialog } from './file-viewer-dialog';

/** An invented picture, drawn here so the page needs no file. */
const PICTURE = new Blob(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#f6f5f1"/><text x="40" y="80" font-family="serif" font-size="36" fill="#121210">Fórmula médica · Ejemplo</text></svg>',
  ],
  { type: 'image/svg+xml' }
);

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className={button()}
        onClick={() => {
          setOpen(true);
        }}
      >
        Ver la fórmula
      </Button>
      <FileViewerDialog
        open={open}
        onOpenChange={setOpen}
        file={PICTURE}
        name="formula-medica.svg"
        actions={
          <Button className="hidden h-9 items-center rounded-full bg-white px-4 text-[14px] font-medium text-black sm:inline-flex">
            Preguntar sobre esto
          </Button>
        }
      />
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'FileViewerDialog',
  category: 'Media',
  description:
    'A file shown in place over the page, as a photo viewer shows it: an image at its size or a PDF’s pages, with its name, its download and the product’s own actions. PDF pages come from `@arbol-ai/guadua/pdf`.',
  examples: [{ title: 'An image', render: () => <Example /> }],
};
