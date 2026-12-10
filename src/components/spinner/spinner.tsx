/**
 * A short wait on content already on screen. Prefer {@link Skeleton} for a whole page, and
 * `Button` `loading` so the control keeps its size while it works.
 */
export function Spinner({
  label,
  large = false,
}: {
  /** Visible status text beside the mark. */
  label?: string;
  large?: boolean;
}) {
  const spinner = <span className={large ? 'ui-spinner ui-spinner--lg' : 'ui-spinner'} aria-hidden="true" />;
  return label ? (
    <span className="ui-busy" role="status">
      {spinner}
      {label}
    </span>
  ) : (
    spinner
  );
}
