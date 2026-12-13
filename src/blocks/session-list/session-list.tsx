import Bowser from 'bowser';
import type { ReactNode } from 'react';

import { useAsk } from '../../components/ask/ask';
import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { button, settingsPanel, settingsRow, tag } from '../../components/recipes';
import { Section } from '../../components/section/section';
import type { SectionLayout } from '../../components/section/section';
import { useShellSettings } from '../../components/shell/shell-settings';
import { agoText } from '../../format/relative';

/** Public device details only. A session identifier is never a credential. */
export interface SessionDevice {
  id: string;
  isCurrent: boolean;
  userAgent: string | null;
  lastActivityAt: string | null;
  currentLocation: { cityName: string | null; countryISOCode: string | null } | null;
}

/** The words in the list and its confirmation. */
export interface SessionListLabels {
  title: string;
  current: string;
  device: string;
  deviceName: (browser: string, system: string) => string;
  endDevice: (name: string) => string;
  endOthers: string;
  keepCurrent: string;
  signOut: string;
  cancel: string;
  failed: string;
}

const SPANISH: SessionListLabels = {
  title: 'Sesiones activas',
  current: 'Este dispositivo',
  device: 'Dispositivo',
  deviceName: (browser, system) => `${browser} en ${system}`,
  endDevice: (name) => `Cerrar sesión en ${name}`,
  endOthers: 'Cerrar las demás sesiones',
  keepCurrent: 'Solo quedará abierta la sesión de este dispositivo.',
  signOut: 'Cerrar sesión',
  cancel: 'Cancelar',
  failed: 'No se pudo cerrar la sesión.',
};

/**
 * The current device first, then the others. Keeps a refusal inside the confirmation.
 * Without a known current device, the list remains readable with no sign-out actions.
 */
export function SessionList({
  sessions,
  onRevoke,
  labels = SPANISH,
  layout,
  children,
}: {
  sessions: readonly SessionDevice[];
  /** Omit while the session list is stale. Reject on failure so the dialog stays open. */
  onRevoke?: (target: SessionDevice | 'others') => Promise<void>;
  labels?: SessionListLabels;
  /** `beside` writes its name at the left on a computer, with no panel: a chapter of the page (see `Section`). */
  layout?: SectionLayout;
  /** A loading outline or a read error from the owning page. */
  children?: ReactNode;
}) {
  const { locale } = useShellSettings();
  const { ask, dialog } = useAsk(labels);
  const current = sessions.filter((session) => session.isCurrent);
  const others = sessions.filter((session) => !session.isCurrent);
  const canRevoke = onRevoke && current.length === 1 && others.length > 0;

  function confirm(target: SessionDevice | 'others', title: string, description: string) {
    if (!onRevoke) {
      return;
    }
    void ask({
      title,
      description,
      confirmLabel: labels.signOut,
      work: async () => {
        await onRevoke(target);
        return null;
      },
    });
  }

  return (
    <Section
      className={layout === 'beside' ? '' : 'min-w-0 grid-cols-1 [&>header]:flex-wrap [&>header]:gap-y-1'}
      layout={layout}
      title={labels.title}
      count={sessions.length}
      action={
        canRevoke && (
          <Button
            className={button({ tone: 'ghost', size: 'sm' })}
            onClick={() => {
              confirm('others', labels.endOthers, labels.keepCurrent);
            }}
          >
            {labels.endOthers}
          </Button>
        )
      }
    >
      {children}
      {sessions.length > 0 && (
        <ul className={layout === 'beside' ? 'min-w-0' : settingsPanel}>
          {[...current, ...others].map((session) => {
            const name = deviceName(session, labels);
            const detail = deviceDetail(session, locale);
            const title = labels.endDevice(name);
            return (
              <li key={session.id} className={settingsRow}>
                <span className="bg-paper text-ink-2 grid size-10 shrink-0 place-items-center rounded-full">
                  <Icon name="globe" size={18} />
                </span>
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <b className="text-[15px] font-medium">{name}</b>
                    {session.isCurrent && <span className={tag}>{labels.current}</span>}
                  </div>
                  {detail && <p className="text-muted text-[13px]">{detail}</p>}
                </div>
                {!session.isCurrent && canRevoke && (
                  <Button
                    className={button({ tone: 'ghost', size: 'sm' })}
                    aria-label={title}
                    onClick={() => {
                      confirm(session, title, detail);
                    }}
                  >
                    {labels.signOut}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {dialog}
    </Section>
  );
}

function deviceName({ userAgent }: SessionDevice, labels: SessionListLabels) {
  if (!userAgent?.trim()) {
    return labels.device;
  }
  const { browser, os } = Bowser.parse(userAgent);
  if (browser.name && os.name) {
    return labels.deviceName(browser.name, os.name);
  }
  return browser.name ?? os.name ?? labels.device;
}

function deviceDetail({ currentLocation, isCurrent, lastActivityAt }: SessionDevice, locale: string) {
  const place = [currentLocation?.cityName, currentLocation?.countryISOCode].filter(Boolean).join(', ');
  const at = lastActivityAt ? Date.parse(lastActivityAt) : Number.NaN;
  const seen = !isCurrent && Number.isFinite(at) ? agoText(at, { locale }) : null;
  return [place, seen].filter(Boolean).join(' · ');
}
