/**
 * A placeholder block at the content's final size. Pages load as skeletons; use a spinner only for a
 * short wait on content already on screen. See docs/waiting.md.
 *
 * @example
 * <Skeleton width="52%" height={40} className="rounded-[20px]" />
 */
export function Skeleton({
  width = '100%',
  height = 12,
  circle = false,
  className = '',
}: {
  width?: number | string;
  height?: number;
  /** Round avatar / icon placeholder. */
  circle?: boolean;
  /** Extra classes, for the shape of what is coming: a message's bubble (`rounded-[20px]`), a margin. */
  className?: string;
}) {
  return (
    <span
      className={`${circle ? 'ui-skel ui-skel--circle' : 'ui-skel'} ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

/**
 * Rows of {@link Skeleton}s while a list loads. As table body rows (`as="tr"`, the default), each cell a line and the
 * first one a second, quieter line under it. As list items (`as="li"`), each row a 40 px line of the list it stands
 * in for, inside the product's `<ul>`. `widths` is the width of each column, or a function of the row for lines of
 * differing lengths.
 *
 * @example
 * <ul role="status" aria-label="Cargando conversaciones">
 *   <SkeletonRows as="li" rows={5} widths={(row) => [['78%', '62%', '86%', '54%', '70%'][row] ?? '60%']} />
 * </ul>
 */
export function SkeletonRows({
  rows = 6,
  widths,
  as = 'tr',
  detail,
}: {
  rows?: number;
  widths: (number | string)[] | ((row: number) => (number | string)[]);
  /** `tr` for a table's body, `li` for a list. */
  as?: 'tr' | 'li';
  /** A second, shorter line under the first column. Default: in a table only. */
  detail?: boolean;
}) {
  const underFirst = detail ?? as === 'tr';
  const widthsOf = (row: number) => (typeof widths === 'function' ? widths(row) : widths);
  if (as === 'li') {
    return (
      <>
        {Array.from({ length: rows }, (_, row) => (
          <li key={row} aria-hidden="true" className="flex min-h-10 items-center gap-3">
            {widthsOf(row).map((width, column) => (
              <span key={column} className="grid min-w-0 flex-1 gap-1.5" style={{ maxWidth: width }}>
                <Skeleton height={column === 0 ? 14 : 12} />
                {underFirst && column === 0 && <Skeleton width="45%" height={10} />}
              </span>
            ))}
          </li>
        ))}
      </>
    );
  }
  return (
    <>
      {Array.from({ length: rows }, (_, row) => (
        <tr key={row} aria-hidden="true">
          {widthsOf(row).map((width, column) => (
            <td key={column}>
              <Skeleton width={width} height={column === 0 ? 14 : 12} />
              {underFirst && column === 0 && <Skeleton width="45%" height={10} />}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
