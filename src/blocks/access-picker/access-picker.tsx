import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio';
import { useState } from 'react';
import type { ReactNode } from 'react';

import { Checkbox } from '../../components/checkbox/checkbox';
import { foldForSearch } from '../../components/combobox/search';
import { SearchField } from '../../components/search-field/search-field';

/** One thing that can be given: a role or a permission, with what it is for and, quieter, its code. */
export interface AccessItem {
  /** What is stored and sent: the role's or the permission's slug. */
  value: string;
  /** Its name, as people read it. */
  label: string;
  /** What it lets someone do, written under its name. */
  description?: string | null;
  /** Its code beside it, for those who write it in a token or a policy (`raiz:patients:read`). Hidden on a phone. */
  code?: string;
}

/** What a few of them open: an application, a system. Its name heads them and its mark goes beside it. */
export interface AccessGroup {
  key: string;
  /** Its name; with one group and no name the list has no heading at all. */
  name?: string;
  /** The application's mark, the product draws it (`ProductMark`). None for a system without one. */
  mark?: ReactNode;
  /**
   * What the heading shows in place of `name`, such as the product's drawn word from its logo. `name` still names the
   * group for the search and for a screen reader, so the two must say the same.
   */
  title?: ReactNode;
  items: AccessItem[];
}

/** The words {@link AccessPicker} says on its own. */
export interface AccessPickerLabels {
  /** The search's name for a screen reader. */
  search: string;
  /** The search's placeholder, with how many there are to look among. */
  searchAmong: (count: number) => string;
  clear: string;
  /** Takes every one of a group. */
  all: string;
  /** Leaves every one of a group. */
  none: string;
  /** Nothing matches what was written. */
  noMatch: (query: string) => string;
}

const LABELS: AccessPickerLabels = {
  search: 'Buscar',
  searchAmong: (count) => `Buscar entre ${count.toLocaleString('es-CO')}`,
  clear: 'Borrar búsqueda',
  all: 'Todos',
  none: 'Ninguno',
  noMatch: (query) => `Nada coincide con «${query}»`,
};

/** How many there must be before a search is worth its room above the list. */
const SEARCH_FROM = 9;

const LINK =
  'text-ink-2 hover:text-ink focus-visible:outline-ink cursor-pointer rounded-full text-[14px] underline underline-offset-[3px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2';

const ROW =
  'hover:bg-paper flex! min-h-11 w-full cursor-pointer items-start! gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150';

const RADIO =
  'focus-visible:outline-ink data-checked:bg-ink mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full bg-white shadow-[inset_0_0_0_1.5px_var(--color-line-2)] transition-[background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 data-checked:shadow-none';

/** Whether a word finds it: by its name, what it is for, its code or what it opens. */
function finds(query: string, group: AccessGroup, item: AccessItem): boolean {
  return foldForSearch(
    `${group.name ?? ''} ${item.label} ${item.description ?? ''} ${item.code ?? item.value}`
  ).includes(query);
}

function Words({ item }: { item: AccessItem }) {
  return (
    <>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="text-ink text-[15px]">{item.label}</span>
        {item.description && <span className="text-muted text-[13px]">{item.description}</span>}
      </span>
      {item.code && (
        <code className="text-faint shrink-0 pt-0.5 font-mono text-[12px] max-sm:hidden">{item.code}</code>
      )}
    </>
  );
}

/** A group: it clips only up and down, so its heading's band stays inside it and a row's ring still shows at the sides. */
const SECTION = 'overflow-y-clip pt-1';

/**
 * A group's heading, held at the top while its rows scroll by. A scroller with padding at its top (a dialog's body)
 * holds it that far down, and the rows going up would show in that band; the heading's own band reaches up over it.
 * Its section clips what it draws (`SECTION`), so it never covers the group above, nor the search.
 */
function Heading({ group, aside }: { group: AccessGroup; aside?: ReactNode }) {
  return (
    <h3 className="text-ink bg-raised before:bg-raised sticky top-0 z-[1] m-0 flex h-11 items-center gap-2.5 px-3 text-[15px] font-medium before:absolute before:inset-x-0 before:bottom-full before:h-12">
      {group.mark}
      <span className="flex flex-1 items-center">{group.title ?? group.name}</span>
      {aside}
    </h3>
  );
}

type Props = {
  /** What can be given, under what each opens. */
  groups: AccessGroup[];
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<AccessPickerLabels>;
  /** Its name for a screen reader: «Roles», «Permisos». */
  label: string;
} & (
  | {
      /** Several at once (the default): each is a checkbox, and a group takes all or none of its own. */
      multiple?: true;
      /**
       * At most one of each group, such as one role per application: ticking one leaves the group's other, and its
       * heading offers only to leave it. Default `false`.
       */
      oneEach?: boolean;
      value: string[];
      onChange: (value: string[]) => void;
    }
  | {
      /** One only, such as the single role an invitation carries: each is a radio. */
      multiple: false;
      value: string;
      onChange: (value: string) => void;
    }
);

/**
 * Roles or permissions to give, under the application each opens: what Nido's API keys, Nido's invitations and
 * Finca's people all ask for. Each row is its control's label, with what it is for under it; no box and no rule
 * between rows. With many, a search finds one by its name, its purpose, its code or its application, and the heading
 * of each group stays in view while its rows scroll by. Several at once, one of each group with `oneEach` (a role per
 * application), or one in all with `multiple={false}`.
 *
 * @example
 * <AccessPicker label="Roles" groups={[{ key: 'roles', items: roles.map(({ slug, name, description }) =>
 *   ({ value: slug, label: name, description })) }]} value={chosen} onChange={setChosen} />
 */
export function AccessPicker(props: Props) {
  const { groups, label } = props;
  const labels = { ...LABELS, ...props.labels };
  const [text, setText] = useState('');
  const total = groups.reduce((sum, { items }) => sum + items.length, 0);
  const query = foldForSearch(text.trim());
  const found = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => finds(query, group, item)) }))
    .filter(({ items }) => items.length > 0);
  const search = total >= SEARCH_FROM && (
    <SearchField
      box={{
        text,
        setText,
        flush: () => undefined,
        clear: () => {
          setText('');
        },
      }}
      label={labels.search}
      placeholder={labels.searchAmong(total)}
      clearLabel={labels.clear}
      // Above the first heading: the band it lays over what scrolls under it would cover the field's edge.
      className="relative z-[2] mb-2"
    />
  );
  const empty = found.length === 0 && (
    <p className="text-muted m-0 px-3 py-6 text-[15px]">{labels.noMatch(text.trim())}</p>
  );

  if (props.multiple === false) {
    const { value, onChange } = props;
    return (
      <div className="grid">
        {search}
        <RadioGroup
          aria-label={label}
          value={value}
          onValueChange={(next) => {
            if (typeof next === 'string') {
              onChange(next);
            }
          }}
        >
          {found.map((group) => (
            <section key={group.key} aria-label={group.name} className={`${SECTION} pb-2`}>
              {group.name && <Heading group={group} />}
              {group.items.map((item) => (
                <label key={item.value} className={`${ROW} ${item.value === value ? 'bg-paper/60' : ''}`}>
                  <Radio value={item.value} className={RADIO}>
                    <RadioIndicator className="size-[7px] rounded-full bg-white" />
                  </Radio>
                  <Words item={item} />
                </label>
              ))}
            </section>
          ))}
        </RadioGroup>
        {empty}
      </div>
    );
  }

  const chosen = props.value;
  const { onChange, oneEach = false } = props;
  return (
    <div className="grid" role="group" aria-label={label}>
      {search}
      {found.map((group) => {
        const values = group.items.map((item) => item.value);
        const on = values.filter((one) => chosen.includes(one)).length;
        const isWhole = on === values.length;
        const rest = chosen.filter((one) => !values.includes(one));
        const leave = on > 0 && (
          <button
            type="button"
            className={LINK}
            onClick={() => {
              onChange(rest);
            }}
          >
            {labels.none}
          </button>
        );
        const toggle = oneEach ? (
          leave
        ) : (
          <>
            <span className="text-muted text-[13px] font-normal">
              {on} / {values.length}
            </span>
            <button
              type="button"
              className={LINK}
              onClick={() => {
                onChange(isWhole ? rest : [...rest, ...values]);
              }}
            >
              {isWhole ? labels.none : labels.all}
            </button>
          </>
        );
        return (
          <section key={group.key} aria-label={group.name} className={SECTION}>
            {group.name && <Heading group={group} aside={toggle} />}
            <ul className="m-0 grid list-none gap-0.5 p-0 pb-2">
              {group.items.map((item) => {
                const isOn = chosen.includes(item.value);
                return (
                  <li key={item.value}>
                    <Checkbox
                      checked={isOn}
                      onCheckedChange={(next) => {
                        const others = oneEach ? rest : chosen.filter((one) => one !== item.value);
                        onChange(next ? [...others, item.value] : chosen.filter((one) => one !== item.value));
                      }}
                      className={`${ROW} ${isOn ? 'bg-paper/60' : ''}`}
                    >
                      <Words item={item} />
                    </Checkbox>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {empty}
    </div>
  );
}
