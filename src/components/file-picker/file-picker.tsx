import { FileInput, FileInputDropzone, FileInputTrigger } from '@ui-sdk/react/file-input';
import type { FileInputValueChangeDetails, FileRejection } from '@ui-sdk/react/file-input';
import { useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { styledPart } from '../parts';
import { button } from '../recipes';

/** Nothing is ever kept as chosen: each pick hands its files over and the input starts empty again. */
const NO_FILES: File[] = [];

/**
 * Every file a pick or a drop brings, refused ones included, reported once. ui-sdk reports a pick with some files it
 * keeps through `onValueChange` (with the refused ones in its details) and also through `onReject`; a pick it refuses
 * whole only through `onReject`. So `onReject` is read only when no change came before it.
 */
function usePickedFiles(onFiles: (files: File[]) => void) {
  const reported = useRef(false);
  return {
    onValueChange: (_value: File[], details: FileInputValueChangeDetails) => {
      reported.current = true;
      onFiles([...details.added, ...details.rejected.map((rejection) => rejection.file)]);
    },
    onReject: (rejected: FileRejection[]) => {
      if (reported.current) {
        reported.current = false;
        return;
      }
      onFiles(rejected.map((rejection) => rejection.file));
    },
  };
}

/**
 * The button that opens the browser's picker, inside a `FilePicker`: a quiet button with the upload icon and `label`,
 * or the product's own element (`render`), which brings its own content.
 */
export function FilePickerTrigger({
  label = 'Adjuntar',
  render,
  className = '',
  title,
}: {
  label?: string;
  render?: ReactElement;
  className?: string;
  title?: string;
}) {
  if (render !== undefined) {
    return <FileInputTrigger render={render} title={title} />;
  }
  return (
    <FileInputTrigger className={`${button({ size: 'sm', tone: 'soft' })} ${className}`} title={title}>
      <Icon name="upload" />
      {label}
    </FileInputTrigger>
  );
}

/**
 * Attaching files: a quiet button that opens the browser's picker, and a place the files can be dropped on. The
 * picker keeps nothing: every file chosen or dropped, refused ones included, goes to `onFiles` once, and the product
 * says what it kept, what it refused and why in its own list.
 *
 * `layout="bare"` draws no drop zone: the picker is `className`'s box around `children`, and the product places
 * `FilePickerTrigger` among them (a heading with the button at its right, a row of chips).
 */
export function FilePicker({
  onFiles,
  accept,
  multiple = true,
  disabled = false,
  layout = 'zone',
  label = 'Adjuntar',
  dropLabel = 'Suelta los archivos aquí',
  className,
  children,
}: {
  onFiles: (files: File[]) => void;
  /** What the picker offers: `application/pdf,image/*`. */
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  layout?: 'zone' | 'bare';
  label?: string;
  /** What the drop zone says while files are dragged over it. */
  dropLabel?: string;
  /** The box of a bare picker. */
  className?: string;
  /** What sits beside the button: the list of what was attached; in a bare picker, everything, the trigger included. */
  children?: ReactNode;
}) {
  const picked = usePickedFiles(onFiles);
  if (layout === 'bare') {
    return (
      <FileInput
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        value={NO_FILES}
        {...picked}
        className={className}
      >
        {children}
      </FileInput>
    );
  }
  return (
    <FileInput
      accept={accept}
      multiple={multiple}
      disabled={disabled}
      value={NO_FILES}
      {...picked}
      className="grid gap-3"
    >
      <FileInputDropzone className="group/drop border-line-2 data-dragging:border-ink data-dragging:bg-paper relative grid gap-3 rounded-[18px] border border-dashed p-4 transition-colors duration-150">
        <div className="flex items-center gap-3">
          <FilePickerTrigger label={label} />
          <span className="text-muted group-data-dragging/drop:text-ink text-[14px]">{dropLabel}</span>
        </div>
        {children}
      </FileInputDropzone>
    </FileInput>
  );
}

/**
 * ui-sdk's drop zone inside a {@link FilePicker} (or ui-sdk's FileInput), with every prop it takes: a frame that takes
 * files dropped on it and says so with `data-dragging`. It carries no look of its own, because what it frames (a
 * composer, a list) draws one.
 */
export const FileDropzone = styledPart(FileInputDropzone, '');
