import { FileInput, FileInputDropzone, FileInputTrigger } from '@ui-sdk/react/file-input';
import type { FileInputValueChangeDetails } from '@ui-sdk/react/file-input';
import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { button } from '../recipes';

/** Nothing is ever kept as chosen: each pick hands its files over and the input starts empty again. */
const NO_FILES: File[] = [];

/**
 * Attaching files: a quiet button that opens the browser's picker, and a place the files can be dropped on. The
 * picker keeps nothing: every file chosen or dropped, refused ones included, goes to `onFiles`, and the product says
 * what it kept, what it refused and why in its own list.
 */
export function FilePicker({
  onFiles,
  accept,
  multiple = true,
  disabled = false,
  label = 'Adjuntar',
  dropLabel = 'Suelta los archivos aquí',
  children,
}: {
  onFiles: (files: File[]) => void;
  /** What the picker offers: `application/pdf,image/*`. */
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  /** What the drop zone says while files are dragged over it. */
  dropLabel?: string;
  /** What sits beside the button: the list of what was attached. */
  children?: ReactNode;
}) {
  return (
    <FileInput
      accept={accept}
      multiple={multiple}
      disabled={disabled}
      value={NO_FILES}
      onValueChange={(_value: File[], details: FileInputValueChangeDetails) => {
        onFiles([...details.added, ...details.rejected.map((rejection) => rejection.file)]);
      }}
      className="grid gap-3"
    >
      <FileInputDropzone className="group/drop border-line-2 data-dragging:border-ink data-dragging:bg-paper relative grid gap-3 rounded-[18px] border border-dashed p-4 transition-colors duration-150">
        <div className="flex items-center gap-3">
          <FileInputTrigger className={button({ size: 'sm', tone: 'soft' })}>
            <Icon name="upload" />
            {label}
          </FileInputTrigger>
          <span className="text-muted group-data-dragging/drop:text-ink text-[14px]">{dropLabel}</span>
        </div>
        {children}
      </FileInputDropzone>
    </FileInput>
  );
}
