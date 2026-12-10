/**
 * @arbol-ai/guadua: the interface Folium is drawn with, for every Árbol product. Its components are on ui-sdk for
 * behaviour and on Árbol's classes (theme.css, brand.css) for look; docs/ui-system.md holds the rules and their reasons.
 * TanStack Form's fields are in `@arbol-ai/guadua/form`.
 */

// The shell: the frame of a signed-in product.
export { AppShell } from './components/shell/app-shell';
export type { AppShellLabels, SidebarSlot } from './components/shell/app-shell';
export { useShellSettings } from './components/shell/shell-settings';
export type { ShellSettings } from './components/shell/shell-settings';
export { Sidebar } from './components/shell/sidebar';
export type { SidebarLabels } from './components/shell/sidebar';
export { plainLink } from './components/shell/nav-link';
export type { NavItem, NavLinkProps, RenderLink } from './components/shell/nav-link';
export { PhoneHeader, PhoneTitle } from './components/shell/phone-header';
export { AccountMenu, initialsOf } from './components/shell/account-menu';
export type { AccountAction, AccountOrganization, AccountPerson } from './components/shell/account-menu';
export { CommandPalette } from './components/shell/command-palette';
export type { CommandEntry, CommandPaletteLabels, CommandSection } from './components/shell/command-palette';
export { PageHeading } from './components/shell/page-heading';
export { DetailSkeleton, DocumentSkeleton, ListSkeleton } from './components/shell/page-skeleton';

// Actions
export { ActionMenu } from './components/action-menu/action-menu';
export type { MenuAction } from './components/action-menu/action-menu';
export { SectionMenu } from './components/section-menu/section-menu';
export type { SectionMenuItem, SectionMenuLabels } from './components/section-menu/section-menu';
export { Button } from './components/button/button';
export type { ButtonProps } from './components/button/button';
export { SegmentedChoice } from './components/segmented-choice/segmented-choice';
export { Switch } from './components/switch/switch';
export { Choice, optionList, optionRow } from './components/select/select';
export type { Option } from './components/select/select';
export { SearchField } from './components/search-field/search-field';
export { useSearchText } from './components/search-field/use-search-text';
export type { SearchText } from './components/search-field/use-search-text';

export { TextArea } from './components/text-area/text-area';
export { FilePicker, FilePickerTrigger } from './components/file-picker/file-picker';

// Order
export {
  ReorderHandle,
  ReorderItem,
  ReorderList,
  reorderMessageEs,
} from './components/reorder-list/reorder-list';
export type { ReorderListLabels, ReorderListOptions } from './components/reorder-list/reorder-list';

// Navigation within a page
export { Tabs } from './components/tabs/tabs';
export type { TabItem } from './components/tabs/tabs';

// Overlays
export { Modal } from './components/modal/modal';
export { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';
export { Changed, useAsk } from './components/ask/ask';
export type { Answer, AskLabels, Question } from './components/ask/ask';
export { Explain, Hint, Tip, TipGroupBubble, useTipGroup } from './components/tip/tip';
export type { TipGroup } from './components/tip/tip';

// Feedback
export { Badge } from './components/badge/badge';
export type { Tone } from './components/badge/badge';
export { EmptyState } from './components/empty-state/empty-state';
export { Notice } from './components/notice/notice';
export { Skeleton, SkeletonRows } from './components/skeleton/skeleton';
export { Spinner } from './components/spinner/spinner';
export { say, Toaster } from './components/toast/toast';
export { RefreshBar, RefreshingList } from './components/refreshing/refreshing';
export { ListPager } from './components/list-pager/list-pager';
export type { PagerLabels } from './components/list-pager/list-pager';

// Data
export { Table, TableCell, TableRow } from './components/table/table';
export { DocumentId, formatDocumentNumber } from './components/document-id/document-id';
export { Icon } from './components/icon/icon';
export type { IconName, IconSize } from './components/icon/icon';
export { ICONS } from './components/icon/icons';

// Recipes: the classes of a look, for any element.
export {
  button,
  cardTitle,
  card,
  checkboxControl,
  chip,
  criticalPill,
  field,
  fieldHeight,
  fieldLabel,
  hitBridge,
  iconButton,
  menuItem,
  menuSeparator,
  menuSurface,
  paperCard,
  pendingPill,
  rowHover,
  segmentPill,
  tabLineInset,
  tabPill,
  tabPillTab,
  tableRowHover,
  tag,
  textLink,
} from './components/recipes';
export type { ButtonSize, ButtonTone } from './components/recipes';
export {
  tooltipArrow,
  tooltipAside,
  tooltipBubble,
  tooltipEnter,
  tooltipGrow,
  tooltipLook,
  tooltipSentence,
  tooltipSlide,
} from './components/tip/tooltip-styles';
export { NO_AUTOFILL } from './components/no-autofill';

// Hooks
export { useDebouncedValue } from './hooks/use-debounced-value';
export { useNarrowScreen } from './hooks/use-narrow-screen';
export { useRefreshing } from './hooks/use-refreshing';
export { useScrolledPast } from './hooks/use-scrolled-past';
export { useWideScreen } from './hooks/use-wide-screen';
