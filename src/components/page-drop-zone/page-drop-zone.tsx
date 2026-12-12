import { FileInputDropzone } from '@ui-sdk/react/file-input';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { Icon } from '../icon/icon';

/**
 * The whole page as a place to drop files: a file dragged anywhere over it veils the page with a card that says what
 * dropping does, and dropped anywhere it goes to the {@link FilePicker} this sits in (its `onFiles`, refused ones
 * included). Put it inside the picker, beside its trigger. The veil is drawn on `document.body`, so nothing the
 * picker sits in dims or clips it; over another drop zone (a composer's) it steps aside.
 *
 * @example
 * <FilePicker layout="bare" accept=".pdf,image/*" onFiles={add}>
 *   <FilePickerTrigger />
 *   <PageDropZone title="Suelta para adjuntar" description="PDF o imágenes, hasta 20 MB" />
 * </FilePicker>
 */
export function PageDropZone({
  title,
  description,
  icon,
}: {
  /** What dropping does, in the serif: «Suelta para adjuntar». */
  title: ReactNode;
  /** What is taken: «PDF o imágenes, hasta 20 MB». */
  description?: ReactNode;
  /** The mark in the gold circle, which swings while a file is held over the page. Default: the upload icon. */
  icon?: ReactNode;
}) {
  if (typeof document === 'undefined') {
    return null;
  }
  return createPortal(
    <FileInputDropzone target="document" className="ui-drop-veil">
      <span className="ui-drop-veil__card">
        <span className="bg-bloom-pale text-bloom-deep grid size-14 place-items-center rounded-full">
          <span className="ui-drop-veil__mark grid place-items-center">
            {icon ?? <Icon name="upload" size={22} />}
          </span>
        </span>
        <span className="title-serif text-ink text-[22px] leading-tight">{title}</span>
        {description !== undefined && <span className="text-muted text-[14px]">{description}</span>}
      </span>
    </FileInputDropzone>,
    document.body
  );
}
