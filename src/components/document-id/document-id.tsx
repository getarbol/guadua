/**
 * A document number in groups of three from the right, with points, as Colombia writes it: «12.345.678». A number
 * with letters (a passport) is shown as it was given.
 */
export function formatDocumentNumber(number: string): string {
  const digits = number.trim();
  if (!/^\d+$/u.test(digits)) {
    return digits;
  }
  return digits.replaceAll(/\B(?=(\d{3})+(?!\d))/gu, '.');
}

/**
 * A document as people read it: its type small and muted, its number in the text's own face, whose digits are one
 * width. Never monospace: that is for codes (docs/ui-system.md, "How a number is written").
 */
export function DocumentId({
  type,
  number,
  className = 'text-[14px]',
}: {
  type: string;
  number: string;
  className?: string;
}) {
  return (
    <span className={`text-ink leading-[1.4] whitespace-nowrap ${className}`}>
      <span className="text-muted mr-[0.45em] text-[12px]">{type}</span>
      {formatDocumentNumber(number)}
    </span>
  );
}
