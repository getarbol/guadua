/**
 * Text without accents and in lower case, to compare what people type with names: «Gómez» and «gomez» match.
 *
 * @example
 * fold(patient.name).includes(fold(query));
 */
export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase();
}
