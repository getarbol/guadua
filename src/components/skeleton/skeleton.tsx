/**
 * A placeholder block at the content's final size. Pages load as skeletons; use a spinner only for a
 * short wait on content already on screen. See docs/waiting.md.
 */
export function Skeleton({
  width = '100%',
  height = 12,
  circle = false,
}: {
  width?: number | string;
  height?: number;
  /** Round avatar / icon placeholder. */
  circle?: boolean;
}) {
  return (
    <span
      className={circle ? 'ui-skel ui-skel--circle' : 'ui-skel'}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

/** Table body rows made of {@link Skeleton} cells while a list loads. */
export function SkeletonRows({ rows = 6, widths }: { rows?: number; widths: (number | string)[] }) {
  return (
    <>
      {Array.from({ length: rows }, (_, row) => (
        <tr key={row} aria-hidden="true">
          {widths.map((width, column) => (
            <td key={column}>
              <Skeleton width={width} height={column === 0 ? 14 : 12} />
              {column === 0 && <Skeleton width="45%" height={10} />}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
