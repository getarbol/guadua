import type { ReactElement, ReactNode } from 'react';

import type { IconName } from '../../components/icon/icons';
import { plainLink } from '../../components/shell/nav-link';
import type { NavLinkProps, RenderLink } from '../../components/shell/nav-link';
import { PageHeading } from '../../components/shell/page-heading';
import { Tabs } from '../../components/tabs/tabs';
import { Page, pageBleed } from '../page/page';

/** One section of a {@link SettingsPage}: a tab that is its own address. */
export interface SettingsSection {
  /** Its key, the value `value` names when it is shown. */
  value: string;
  /** Its name, as the tab says it: «Perfil», «Equipo». */
  label: string;
  /** Its icon, beside the name from `sm`. */
  icon?: IconName;
  /** Its address, drawn through `renderLink`. */
  href?: string;
  /** The router's own link element instead of `href` (`<Link to="/settings/team" />`), as `Tabs` takes it. */
  render?: ReactElement;
}

/**
 * A tab drawn as the product's link: ui-sdk hands it the tab's props (its class, its role, its keys) and its words,
 * and `renderLink` draws the router's link with them, so a section opens in a new tab and keeps the history.
 */
function SectionLink({
  renderLink,
  href,
  children,
  className,
  ...rest
}: Partial<NavLinkProps> & { renderLink: RenderLink; href: string; children?: ReactNode }) {
  // The tab's other props (role, aria-selected, its keys, ref) reach the router's link as they reached the tab.
  const props = { ...rest, href, className: className ?? '', children };
  return renderLink(props);
}

/** The tab element of a section: its own link, or one drawn with `renderLink`. */
function renderOf(section: SettingsSection, renderLink: RenderLink): ReactElement | undefined {
  if (section.render !== undefined) {
    return section.render;
  }
  if (section.href === undefined) {
    return undefined;
  }
  return <SectionLink renderLink={renderLink} href={section.href} />;
}

/**
 * A product's settings: the page's title, its sections on a line of tabs that stays under the phone's bar while the
 * page scrolls, each section its own address, and the shown section in a column of 820 px under it, where a line of
 * 15 px stays readable. The sections are `Section`s of `settingsPanel`s holding `SettingRow`s and `SettingToggle`s, or
 * a form with a `SaveBar`.
 *
 * Every section is a link (`href` with the product's `renderLink`, or `render`), so a reload, a copied address and
 * Back open the same section (docs/address.md); the page's `value` says which one the address names.
 *
 * @example
 * <SettingsPage
 *   title="Ajustes"
 *   label="Secciones de ajustes"
 *   value={sectionOf(pathname)}
 *   renderLink={(props) => <Link to={props.href} {...props} />}
 *   sections={[
 *     { value: 'profile', label: 'Perfil', icon: 'user', href: '/settings' },
 *     { value: 'team', label: 'Equipo', icon: 'users', href: '/settings/team' },
 *   ]}
 * >
 *   <Outlet />
 * </SettingsPage>
 */
export function SettingsPage({
  title,
  sections,
  value,
  label,
  renderLink = plainLink,
  action,
  className,
  children,
}: {
  /** The page's name, as the sidebar says it: «Ajustes». */
  title: string;
  /** Its sections, in the order the tabs show them. */
  sections: SettingsSection[];
  /** The section the address names. */
  value: string;
  /** Names the line of tabs for a screen reader: «Secciones de ajustes». */
  label: string;
  /** Draws a section's link with the product's router. A plain anchor by default. */
  renderLink?: RenderLink;
  /** The page's one main action, at the right of its title. None by default. */
  action?: ReactNode;
  /** Classes for the page, after `Page`'s. */
  className?: string;
  /** The shown section: the router's outlet. */
  children: ReactNode;
}) {
  return (
    <Page className={className}>
      <PageHeading title={title} action={action} />
      <Tabs
        label={label}
        value={value}
        sticky
        listClassName={`${pageBleed} px-2.5 lg:px-[22px]`}
        panelClassName="mt-6 max-w-[820px] lg:mt-9"
        items={sections.map((section) => ({
          value: section.value,
          label: section.label,
          icon: section.icon,
          render: renderOf(section, renderLink),
        }))}
      >
        {children}
      </Tabs>
    </Page>
  );
}
