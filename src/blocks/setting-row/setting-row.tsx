import { useId } from 'react';
import type { ReactNode } from 'react';

import { joinClasses } from '../../components/parts';
import { settingsRow } from '../../components/recipes';
import { SwitchRoot, SwitchThumb } from '../../components/switch/switch';

const NAME = 'text-ink m-0 block text-[15px] leading-[1.4] font-medium';
const DESCRIPTION = 'text-muted m-0 mt-0.5 text-[14px] leading-[1.45]';

/** The element a settings row is: `div` directly inside a `div` of `settingsPanel`, `li` inside a `ul` of it. */
export type SettingRowElement = 'div' | 'li';

/**
 * One setting in a settings list (`settingsPanel`): its name and, when it needs one, a fact about it, then its
 * control at the right. A row of `settingsRow`: 66 px at least, a hairline under all but the last, so place it
 * directly in the panel (`as="li"` inside a `ul`). Give `htmlFor` the id of the control (a select, a field) so a
 * press on the name reaches it; without it the row is a group named by its name, for a control of several parts. An
 * on/off setting is a {@link SettingToggle}.
 *
 * The description says what is, never how to use the control (docs/design.md, "Language on screen").
 *
 * @example
 * <div className={settingsPanel}>
 *   <SettingRow label="Idioma" htmlFor="language" control={<Choice id="language" … />} />
 *   <SettingRow label="Sesiones" description="2 abiertas" control={<Button className={button({ size: 'sm' })}>Cerrar</Button>} />
 * </div>
 */
export function SettingRow({
  label,
  description,
  control,
  htmlFor,
  as: Row = 'div',
  className,
}: {
  /** The setting's name, in sentence case. */
  label: ReactNode;
  /** A fact about it, quiet under the name: what it holds now, whom it reaches. */
  description?: ReactNode;
  /** The control, at the row's right: a `Choice`, a button, a `Switch`'s parts. */
  control: ReactNode;
  /** The id of the control the name labels. Without it the row is a `group` named by the name. */
  htmlFor?: string;
  /** The row's element. Default `div`. */
  as?: SettingRowElement;
  /** Classes for the row, after `settingsRow`. */
  className?: string;
}) {
  const id = useId();
  const nameId = `${id}-name`;
  const descriptionId = `${id}-description`;
  const labelled = htmlFor === undefined;
  return (
    <Row
      role={labelled ? 'group' : undefined}
      aria-labelledby={labelled ? nameId : undefined}
      aria-describedby={labelled && description !== undefined ? descriptionId : undefined}
      className={joinClasses(settingsRow, className)}
    >
      <div className="min-w-0 flex-1">
        {labelled ? (
          <p id={nameId} className={NAME}>
            {label}
          </p>
        ) : (
          <label id={nameId} htmlFor={htmlFor} className={joinClasses(NAME, 'cursor-pointer')}>
            {label}
          </label>
        )}
        {description !== undefined && (
          <p id={descriptionId} className={DESCRIPTION}>
            {description}
          </p>
        )}
      </div>
      <div className="shrink-0">{control}</div>
    </Row>
  );
}

/**
 * A reversible setting that applies at once, as one row: its name and a fact about it, and a switch at the right
 * (sand when off, ink when on). The name labels the switch, so a press on the words turns it too, and the fact
 * describes it for a screen reader. Nothing to send: the product saves on `onCheckedChange` and says so where it
 * says a save (`say`), or puts it back when the write was refused.
 *
 * @example
 * <SettingToggle
 *   label="Resumen diario por correo"
 *   description="Llega a las 07:00"
 *   checked={profile.dailyDigest}
 *   onCheckedChange={(next) => save.mutate({ dailyDigest: next })}
 * />
 */
export function SettingToggle({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  as: Row = 'div',
  className,
}: {
  /** The setting's name: the switch's accessible name too. */
  label: ReactNode;
  /** A fact about it, quiet under the name; it describes the switch for a screen reader. */
  description?: ReactNode;
  /** Whether it is on. */
  checked: boolean;
  /** Called with the new state when the person turns it. */
  onCheckedChange: (checked: boolean) => void;
  /** It cannot be turned now (no permission, a save running). Default `false`. */
  disabled?: boolean;
  /** The row's element. Default `div`. */
  as?: SettingRowElement;
  /** Classes for the row, after `settingsRow`. */
  className?: string;
}) {
  const id = useId();
  const switchId = `${id}-switch`;
  const descriptionId = `${id}-description`;
  return (
    <Row className={joinClasses(settingsRow, className)}>
      <div className="min-w-0 flex-1">
        <label
          htmlFor={switchId}
          className={joinClasses(NAME, disabled ? 'cursor-default' : 'cursor-pointer')}
        >
          {label}
        </label>
        {description !== undefined && (
          <p id={descriptionId} className={DESCRIPTION}>
            {description}
          </p>
        )}
      </div>
      <SwitchRoot
        id={switchId}
        checked={checked}
        disabled={disabled}
        aria-describedby={description === undefined ? undefined : descriptionId}
        onCheckedChange={(next) => {
          onCheckedChange(next);
        }}
      >
        <SwitchThumb />
      </SwitchRoot>
    </Row>
  );
}
