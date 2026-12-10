import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { button } from '../recipes';

export type PagerLabels = {
  navigation: string;
  loading: string;
  page: (page: number) => string;
  previous: string;
  next: string;
  count: (count: number) => string;
};

export function ListPager({
  page,
  count,
  noun,
  hasPrevious,
  hasNext,
  busy,
  onPrevious,
  onNext,
  labels,
}: {
  page: number;
  count: number;
  noun: { one: string; many: string };
  hasPrevious: boolean;
  hasNext: boolean;
  busy: boolean;
  onPrevious: () => void;
  onNext: () => void;
  labels?: PagerLabels;
}) {
  const complete = !hasPrevious && !hasNext;
  const words: PagerLabels = labels ?? {
    navigation: 'Paginación',
    loading: 'Cargando…',
    page: (number) => `Página ${number.toLocaleString('es-CO')}`,
    previous: 'Anterior',
    next: 'Siguiente',
    count: (total) => `${total.toLocaleString('es-CO')} ${total === 1 ? noun.one : noun.many}`,
  };
  return (
    <nav
      className="text-muted flex items-center justify-end gap-2.5 pt-[18px] text-[14px] max-lg:justify-center"
      aria-label={words.navigation}
    >
      {complete ? (
        <span>{words.count(count)}</span>
      ) : (
        <>
          <span className="mr-1.5" aria-live="polite">
            {busy ? words.loading : words.page(page)}
          </span>
          <Button className={button({ size: 'sm' })} disabled={!hasPrevious || busy} onClick={onPrevious}>
            <Icon name="chevron-left" />
            {words.previous}
          </Button>
          <Button className={button({ size: 'sm' })} disabled={!hasNext || busy} onClick={onNext}>
            {words.next}
            <Icon name="chevron-right" />
          </Button>
        </>
      )}
    </nav>
  );
}
