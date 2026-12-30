/**
 * Hands a file to the browser to download, under its name.
 *
 * @example
 * saveFile(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'indicadores.csv');
 */
export function saveFile(file: Blob, name: string) {
  const address = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  link.click();
  // The click has handed the file to the browser; the address is no longer needed.
  setTimeout(() => {
    URL.revokeObjectURL(address);
  }, 0);
}
