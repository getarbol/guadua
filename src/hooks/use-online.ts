import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

/**
 * Whether the browser says it is connected, followed as it changes. For a control that cannot work offline (sending a
 * message, uploading a file), so it can say why before the person tries. The browser only knows it has a network, not
 * that the server answers: a failed request is still read where it was asked. On the server it is `true`.
 *
 * @example
 * const online = useOnline();
 * return <Button disabled={!online}>{online ? 'Enviar' : 'Sin conexión'}</Button>;
 */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true
  );
}
