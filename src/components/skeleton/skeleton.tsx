export function Skeleton({
  width = '100%',
  height = 12,
  circle = false,
}: {
  width?: number | string;
  height?: number;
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
