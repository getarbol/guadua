import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { PopoverContent, PopoverRoot, PopoverTitle, PopoverTrigger } from '../popover/popover';
import { SegmentedChoice } from '../segmented-choice/segmented-choice';

/** One filter of a {@link FilterPopover}: a row of choices, the first of which is «any». */
export interface FilterGroup<K extends string = string> {
  /** The field of `value` it sets. */
  key: K;
  /** Its name, above its choices: «Sexo». */
  label: string;
  /** The choice that filters nothing, first in the row: «Cualquiera». */
  all: string;
  options: readonly { value: string; label: string }[];
}

/** The words of a {@link FilterPopover}, in Spanish by default. */
export interface FilterPopoverLabels {
  /** The trigger's word and the panel's title. */
  title: string;
  /** Clears every filter of the panel. */
  clear: string;
  /** What a screen reader hears on the trigger while some are on. */
  count: (count: number) => string;
}

const LABELS: FilterPopoverLabels = {
  title: 'Filtros',
  clear: 'Quitar filtros',
  count: (count) => (count === 1 ? 'Filtros: 1 activo' : `Filtros: ${count.toLocaleString('es-CO')} activos`),
};

/** The same value for each of `keys`: what `onChange` receives. */
function changeOf<K extends string>(keys: readonly K[], value: string | undefined) {
  const change: Partial<Record<K, string | undefined>> = {};
  for (const key of keys) {
    change[key] = value;
  }
  return change;
}

/** The choice that means «no filter», which no product's value can be. */
const ALL = '\u0000all';

/**
 * Filters a list does not need in sight, folded behind one button: each a row of segmented choices whose first is
 * «any». The button says how many are on with a count, and the panel can clear them all. Values live wherever the
 * product keeps them (the address, usually); `onChange` receives only what changed, with `undefined` for a filter
 * set back to «any». Keep the one filter people use most outside, as its own {@link SegmentedChoice}.
 *
 * @example
 * <FilterPopover
 *   filters={[{ key: 'sex', label: 'Sexo', all: 'Cualquiera', options: [{ value: 'F', label: 'Mujer' }, …] }]}
 *   value={search}
 *   onChange={(change) => navigate({ search: (prev) => ({ ...prev, ...change }) })}
 * />
 */
export function FilterPopover<K extends string>({
  filters,
  value,
  onChange,
  labels,
  width = 432,
}: {
  filters: readonly FilterGroup<K>[];
  /** The value of each filter, or `undefined` for «any». */
  value: Partial<Record<K, string | undefined>>;
  onChange: (change: Partial<Record<K, string | undefined>>) => void;
  labels?: Partial<FilterPopoverLabels>;
  /** The panel's width in px; it never grows past the screen less 24 px. Default 432. */
  width?: number;
}) {
  const words = { ...LABELS, ...labels };
  const on = filters.filter((filter) => value[filter.key] !== undefined).length;
  const clearAll = () => {
    onChange(
      changeOf(
        filters.map((filter) => filter.key),
        undefined
      )
    );
  };
  return (
    <PopoverRoot>
      <PopoverTrigger
        aria-label={on > 0 ? words.count(on) : undefined}
        className={`steady-hit focus-visible:outline-ink inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] transition-[background-color,box-shadow,scale] duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] max-lg:px-[11px] ${
          on > 0
            ? 'bg-paper text-ink shadow-control-focus'
            : 'text-ink-2 hover:bg-paper hover:text-ink shadow-control bg-white'
        }`}
      >
        <Icon name="sliders-horizontal" />
        <span className="max-lg:sr-only">{words.title}</span>
        {on > 0 && (
          <span className="bg-ink grid size-[18px] place-items-center rounded-full text-[12px] leading-none text-white">
            {on}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent side="bottom" align="end" className="max-w-[calc(100vw-24px)]" style={{ width }}>
        <div className="mb-3 flex items-center justify-between">
          <PopoverTitle>{words.title}</PopoverTitle>
          {on > 0 && (
            <Button
              className="text-muted hover:text-ink text-[14px] underline-offset-4 hover:underline"
              onClick={clearAll}
            >
              {words.clear}
            </Button>
          )}
        </div>
        <div className="flex flex-col gap-3.5">
          {filters.map((filter) => (
            <div key={filter.key} className="flex flex-col gap-1.5">
              <span className="text-muted text-[13px] font-medium">{filter.label}</span>
              {/* A phone's panel is narrower than the longest row: that row slides instead of wrapping. */}
              <div className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4 max-sm:[mask-image:linear-gradient(to_right,black_90%,transparent)]">
                <SegmentedChoice
                  label={filter.label}
                  value={value[filter.key] ?? ALL}
                  onChange={(next) => {
                    onChange(changeOf([filter.key], next === ALL ? undefined : next));
                  }}
                  options={[{ value: ALL, label: filter.all }, ...filter.options]}
                />
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </PopoverRoot>
  );
}
