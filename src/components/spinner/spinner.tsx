export function Spinner({ label, large = false }: { label?: string; large?: boolean }) {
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
