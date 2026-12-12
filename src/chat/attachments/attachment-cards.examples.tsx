import type { ComponentDocs } from '../../docs/component-docs';
import { AttachmentCards, DocumentThumb } from './attachment-cards';
import { useAttachments } from './use-attachments';

function Field() {
  const files = useAttachments({
    upload: async (file) => {
      await new Promise((resolve) => {
        setTimeout(resolve, 1200);
      });
      return { id: `${file.name}-${file.size}` };
    },
  });
  return (
    <div className="grid max-w-[560px] gap-2">
      <input
        type="file"
        multiple
        accept={files.accept}
        aria-label="Adjuntar documentos"
        onChange={(event) => {
          files.add([...(event.target.files ?? [])]);
        }}
      />
      <AttachmentCards attachments={files.attachments} onRemove={files.remove} />
      {files.refusal && <p className="text-coral-ink text-[13px]">{files.refusal}</p>}
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'AttachmentCards',
  category: 'Chat',
  description:
    'The documents a question carries, as thumbnails removed with their corner ×. `useAttachments` uploads each one when it is picked and refuses files of another kind, too large or too many.',
  examples: [
    {
      title: 'States',
      render: () => (
        <div className="flex flex-wrap gap-2">
          <DocumentThumb name="laboratorio-diciembre.pdf" mediaType="application/pdf" />
          <DocumentThumb name="ecografia.pdf" mediaType="application/pdf" state="uploading" />
          <DocumentThumb
            name="formula.pdf"
            mediaType="application/pdf"
            state="failed"
            onRemove={() => undefined}
          />
          <DocumentThumb name="foto.jpg" mediaType="image/jpeg" state="uploading" />
        </div>
      ),
    },
    {
      title: 'A question’s field',
      description:
        'Pick PDFs or photographs: each uploads at once (here, a pretend upload) and shows how it stands.',
      render: () => <Field />,
    },
  ],
};
