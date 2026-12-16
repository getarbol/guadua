/**
 * @arbol-ai/guadua: the interface Folium is drawn with, for every Arbol product. Its components are on ui-sdk for
 * behaviour and on Arbol's classes (theme.css, brand.css) for look; docs/ui-system.md holds the rules and their reasons.
 * TanStack Form's fields are in `@arbol-ai/guadua/form`; dates and numbers in `/format`; Markdown, chat, audio and PDF
 * pieces in `/markdown`, `/chat`, `/audio` and `/pdf`, each with its own optional peers.
 *
 * Every interactive component comes at two levels: a ready-made one (`Popover`, `Modal`, `Choice`) and its styled
 * ui-sdk parts (`PopoverRoot`, `PopoverTrigger`, `PopoverContent`…), which take every ui-sdk prop, so a product reaches
 * all ui-sdk does without leaving Guadua's look.
 */

// The shell: the frame of a signed-in product.
export { AppShell } from './components/shell/app-shell';
export type { AppShellLabels, HeaderSlot, SidebarSlot } from './components/shell/app-shell';
export { useShellSettings } from './components/shell/shell-settings';
export type { ShellSettings } from './components/shell/shell-settings';
export { Sidebar } from './components/shell/sidebar';
export type { SidebarLabels } from './components/shell/sidebar';
export { plainLink } from './components/shell/nav-link';
export type { NavItem, NavLinkProps, RenderLink } from './components/shell/nav-link';
export { PhoneHeader, PhoneTitle } from './components/shell/phone-header';
export { AccountMenu, MenuPreference, initialsOf } from './components/shell/account-menu';
export { HeaderNav } from './components/shell/header-nav';
export type { HeaderNavItem } from './components/shell/header-nav';
export { MenuPreferences } from './blocks/menu-preferences/menu-preferences';
export type { AppearanceLabels } from './blocks/menu-preferences/menu-preferences';
export type {
  AccountAction,
  AccountOrganization,
  AccountPerson,
  AccountPreference,
  AccountPreferenceOption,
} from './components/shell/account-menu';
export { CommandPalette } from './components/shell/command-palette';
export type { CommandEntry, CommandPaletteLabels, CommandSection } from './components/shell/command-palette';
export {
  PageActions,
  PageCount,
  PageDescription,
  PageHeading,
  PageTitle,
} from './components/shell/page-heading';
export type { PageBack } from './components/shell/page-heading';
export { PhoneAction, PhoneActionSlotContext } from './components/shell/phone-action';
export { Page, pageBleed, pageFrame, pageGutter } from './blocks/page/page';
export type { PageWidth } from './blocks/page/page';
export { ListPage, ListStates, ListToolbar } from './blocks/list-page/list-page';
export type { ListStatesProps } from './blocks/list-page/list-page';
export { useCursorPager } from './blocks/list-page/use-cursor-pager';
export type { CursorPageInfo, CursorPager, CursorTarget } from './blocks/list-page/use-cursor-pager';
export { GroupedRows } from './blocks/grouped-rows/grouped-rows';
export { AccessPicker } from './blocks/access-picker/access-picker';
export { Tour, TourButton, useTour } from './blocks/tour/tour';
export type { TourLabels, TourStep } from './blocks/tour/tour';
export type { AccessGroup, AccessItem, AccessPickerLabels } from './blocks/access-picker/access-picker';
export type { GroupedRowsLabels, RowGroup } from './blocks/grouped-rows/grouped-rows';
export {
  PROBLEM_LABELS_EN,
  PROBLEM_LABELS_ES,
  ProblemState,
  problemKindOf,
} from './blocks/problem-state/problem-state';
export { ProblemMark } from './blocks/problem-state/problem-mark';
export type { ProblemKind, ProblemStateLabels } from './blocks/problem-state/problem-state';
export { PhoneActionBar } from './blocks/phone-action-bar/phone-action-bar';
export { DetailSkeleton, DocumentSkeleton, ListSkeleton } from './components/shell/page-skeleton';
export { TopBar } from './components/shell/top-bar';
export { BrowserTab, useDocumentTitle, useTabMark, useTabTitle } from './components/shell/browser-tab';
export type { TabMark } from './components/shell/browser-tab';

// Actions
export {
  ActionMenu,
  createMenuController,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuItems,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from './components/action-menu/action-menu';
export type { MenuAction, MenuController } from './components/action-menu/action-menu';
export { FilterPopover } from './components/filter-popover/filter-popover';
export type { FilterGroup, FilterPopoverLabels } from './components/filter-popover/filter-popover';
export { BulkBar } from './components/bulk-bar/bulk-bar';
export type { BulkAction } from './components/bulk-bar/bulk-bar';
export { SectionMenu } from './components/section-menu/section-menu';
export type { SectionMenuItem, SectionMenuLabels } from './components/section-menu/section-menu';
export { Button } from './components/button/button';
export type { ButtonProps } from './components/button/button';
export {
  createSegmentedControlController,
  SegmentedChoice,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlRoot,
} from './components/segmented-choice/segmented-choice';
export type { SegmentedControlController } from './components/segmented-choice/segmented-choice';
export { createSwitchController, Switch, SwitchRoot, SwitchThumb } from './components/switch/switch';
export type { SwitchController } from './components/switch/switch';
export {
  Choice,
  createSelectController,
  optionList,
  optionRow,
  SelectArrow,
  SelectClear,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemIcon,
  SelectItemIndicator,
  SelectItems,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectRoot,
  SelectSelectAll,
  SelectSeparator,
  SelectStatus,
  SelectTrigger,
  SelectValue,
  SelectValueIcon,
} from './components/select/select';
export type { Option, SelectController } from './components/select/select';
export {
  Combobox,
  ComboboxArrow,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxChipsOverflow,
  ComboboxClear,
  ComboboxContent,
  ComboboxCreate,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIcon,
  ComboboxItemIndicator,
  ComboboxItems,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxOptionRow,
  ComboboxRoot,
  ComboboxSearchInput,
  ComboboxSelectAll,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxValueIcon,
  createComboboxController,
} from './components/combobox/combobox';
export type {
  ComboboxController,
  ComboboxLabels,
  ComboboxOption,
  ListAnnouncement,
  SingleComboboxProps,
} from './components/combobox/combobox';
export { ChipCombobox } from './components/chip-combobox/chip-combobox';
export type { ChipComboboxLabels } from './components/chip-combobox/chip-combobox';
export {
  Autocomplete,
  AutocompleteArrow,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemIcon,
  AutocompleteItems,
  AutocompleteItemText,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteRoot,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteTrigger,
  createAutocompleteController,
} from './components/autocomplete/autocomplete';
export type { AutocompleteController, AutocompleteSuggestion } from './components/autocomplete/autocomplete';
export {
  createDateInputController,
  createTimeInputController,
  DateField,
  DateInputRoot,
  DateInputSegment,
  InlineDateInput,
  InlineTimeInput,
  TimeField,
  TimeInputRoot,
  TimeInputSegment,
} from './components/date-field/date-field';
export type { DateInputController, TimeInputController } from './components/date-field/date-field';
export {
  Checkbox,
  CheckboxGroup,
  CheckboxIndicator,
  CheckboxRoot,
  createCheckboxController,
  createCheckboxGroupController,
} from './components/checkbox/checkbox';
export type {
  CheckboxController,
  CheckboxGroupController,
  CheckedState,
} from './components/checkbox/checkbox';
export {
  announceIn,
  foldForSearch,
  labelMatches,
  SEARCH_ANNOUNCEMENTS_ES,
} from './components/combobox/search';
export type { SearchAnnouncements } from './components/combobox/search';
export { SearchField } from './components/search-field/search-field';
export { useSearchText } from './components/search-field/use-search-text';
export type { SearchText } from './components/search-field/use-search-text';

export { InlineTextArea, TextArea, TextAreaRoot } from './components/text-area/text-area';
export { InlineInput } from './components/inline-input/inline-input';
export { FieldDescription, FieldError, FieldLabel, FieldRoot } from './components/field/field';
export { Toggle, toggleChip } from './components/toggle/toggle';
export { FileDropzone, FilePicker, FilePickerTrigger } from './components/file-picker/file-picker';

// Order
export {
  ReorderHandle,
  ReorderItem,
  ReorderList,
  reorderMessageEn,
  reorderMessageEs,
} from './components/reorder-list/reorder-list';
export type { ReorderListLabels, ReorderListOptions } from './components/reorder-list/reorder-list';

// Navigation within a page
export {
  createTabsController,
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsRoot,
  TabsTab,
  TabsTabIcon,
} from './components/tabs/tabs';
export type { TabItem, TabsController, TabsVariant } from './components/tabs/tabs';

// Overlays
export {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogRoot,
  AlertDialogShortcut,
  AlertDialogTitle,
  AlertDialogTrigger,
  confirm,
  createAlertDialogController,
  createConfirm,
  createDialogController,
  DialogBackdrop,
  DialogBody,
  DialogClose,
  DialogCloseX,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
  Modal,
  useDialogLeave,
  useCloseModal,
} from './components/modal/modal';
export type { AlertDialogController, DialogController } from './components/modal/modal';
export {
  createDrawerController,
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerCloseX,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOutlet,
  DrawerPanel,
  DrawerRoot,
  DrawerShortcut,
  DrawerTitle,
  DrawerTrigger,
  sheetPhysics,
} from './components/drawer/drawer';
export type { DrawerController, DrawerRootProps } from './components/drawer/drawer';
export {
  createPopoverController,
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverRoot,
  PopoverShortcut,
  PopoverTitle,
  PopoverTrigger,
} from './components/popover/popover';
export type { PopoverController, PopoverRootProps } from './components/popover/popover';
export {
  createHoverCardController,
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
} from './components/hover-card/hover-card';
export type { HoverCardRootProps } from './components/hover-card/hover-card';
export { UnsavedChangesDialog } from './components/unsaved-changes-dialog/unsaved-changes-dialog';
export type { UnsavedChangesLabels } from './components/unsaved-changes-dialog/unsaved-changes-dialog';
export { DataInspector } from './components/data-inspector/data-inspector';
export type { DataInspectorLabels } from './components/data-inspector/data-inspector';
export {
  itemsOf,
  plainValue,
  rawOf,
  readableFields,
  subjectOf,
  wordsOf,
} from './components/data-inspector/reading';
export type { ReadingOptions } from './components/data-inspector/reading';
export { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';
export { Changed, useAsk } from './components/ask/ask';
export type { Answer, AskLabels, Question } from './components/ask/ask';
export {
  createTooltipController,
  Explain,
  Hint,
  Tip,
  TipGroupBubble,
  TooltipArrow,
  TooltipContent,
  TooltipRoot,
  TooltipShortcut,
  TooltipTrigger,
  useTipGroup,
} from './components/tip/tip';
export type { TipGroup, TooltipController } from './components/tip/tip';

// Layout
export { Section } from './components/section/section';
export type { SectionLayout } from './components/section/section';
export { Avatar, PersonInitial } from './components/avatar/avatar';
export {
  Collapsible,
  CollapsiblePanel,
  CollapsibleRoot,
  CollapsibleTrigger,
  createCollapsibleController,
  DisclosureChevron,
} from './components/collapsible/collapsible';
export type { CollapsibleController } from './components/collapsible/collapsible';
export {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger,
  createAccordionController,
} from './components/accordion/accordion';
export type { AccordionController, AccordionSection } from './components/accordion/accordion';
export {
  createResizableController,
  ResizableHandle,
  ResizablePanel,
  ResizableRoot,
  resizableStorageKey,
  Split,
} from './components/resizable/resizable';
export type { ResizableController, ResizableSize } from './components/resizable/resizable';
export { useSplit } from './components/resizable/use-split';
export type { SplitOptions, SplitState } from './components/resizable/use-split';

// Feedback
export { Badge } from './components/badge/badge';
export type { Tone } from './components/badge/badge';
export { EmptyState } from './components/empty-state/empty-state';
export { Notice } from './components/notice/notice';
export { Skeleton, SkeletonRows } from './components/skeleton/skeleton';
export { Spinner } from './components/spinner/spinner';
export { say, Toaster } from './components/toast/toast';
export type { SayOptions, ToastAction } from './components/toast/toast';
export { Orbit, WorkingIndicator } from './components/working-indicator/working-indicator';
export { RefreshBar, RefreshingList } from './components/refreshing/refreshing';
export { ListPager } from './components/list-pager/list-pager';
export type { PagerLabels } from './components/list-pager/list-pager';
export { MoreRows } from './components/more-rows/more-rows';
export { BackToTop } from './components/back-to-top/back-to-top';
export { logoWaitPhase } from './components/logo/wait-phase';
export type { LogoWaitStyle } from './components/logo/wait-phase';

// Data
export { Table, TableCell, TableRow } from './components/table/table';
export type { TableHead, TableLabels, TableSort } from './components/table/table';
export { DocumentId, formatDocumentNumber } from './components/document-id/document-id';
export { Icon } from './components/icon/icon';
export type { IconName, IconSize } from './components/icon/icon';
export { ICONS } from './components/icon/icons';
export { AgoTime } from './components/ago-time/ago-time';

// Charts
export { Sparkline } from './components/sparkline/sparkline';
export type { SparklineLabels, SparklinePoint } from './components/sparkline/sparkline';
export {
  CHART_STATUS_FILL,
  chartNumber,
  chartPercent,
  niceScale,
  plotScale,
  steppedIndex,
  useMeasuredWidth,
} from './components/charts/chart-scale';
export type { ChartStatus } from './components/charts/chart-scale';
export { ChartLegend } from './components/charts/chart-legend/chart-legend';
export type { ChartLegendItem } from './components/charts/chart-legend/chart-legend';
export { PeriodBars } from './components/charts/period-bars/period-bars';
export type { ChartBand, PeriodBarsPoint } from './components/charts/period-bars/period-bars';
export { CumulativeLine } from './components/charts/cumulative-line/cumulative-line';
export type { CumulativePoint } from './components/charts/cumulative-line/cumulative-line';
export { BandBullets } from './components/charts/band-bullets/band-bullets';
export type { BandBullet } from './components/charts/band-bullets/band-bullets';
export { YearLines } from './components/charts/year-lines/year-lines';
export type { YearPoint, YearSeries } from './components/charts/year-lines/year-lines';
export { ShareBars } from './components/charts/share-bars/share-bars';
export type { ShareKind, SharePart, ShareRow } from './components/charts/share-bars/share-bars';
export { RankBars } from './components/charts/rank-bars/rank-bars';
export type { RankBar } from './components/charts/rank-bars/rank-bars';
export { DivergingBars } from './components/charts/diverging-bars/diverging-bars';
export type { DivergingBar, DivergingBarsLabels } from './components/charts/diverging-bars/diverging-bars';
export { MirrorBars } from './components/charts/mirror-bars/mirror-bars';
export type { MirrorBar } from './components/charts/mirror-bars/mirror-bars';
export { TrendTiles } from './components/charts/trend-tiles/trend-tiles';
export type { TrendTile, TrendTilePeriod } from './components/charts/trend-tiles/trend-tiles';
export { TimelineBar } from './components/charts/timeline-bar/timeline-bar';
export { ThreadMap } from './components/thread-map/thread-map';
export type {
  ThreadMapColumn,
  ThreadMapLabels,
  ThreadMapLink,
  ThreadMapNode,
} from './components/thread-map/thread-map';

// Media
export { LevelMeter, SpeakingBars } from './components/level-meter/level-meter';
export { PageDropZone } from './components/page-drop-zone/page-drop-zone';
export { FileViewerDialog } from './components/file-viewer-dialog/file-viewer-dialog';
export type { FileViewerLabels } from './components/file-viewer-dialog/file-viewer-dialog';

// Recipes: the classes of a look, for any element.
export {
  accordionItem,
  accordionPanel,
  accordionRoot,
  accordionTrigger,
  collapsiblePanel,
  disclosureChevron,
  disclosureTrigger,
  hoverCardSurface,
  popoverArrow,
  popoverDescription,
  popoverSurface,
  popoverTitle,
  resizableHandle,
  segmentedField,
  segmentedFieldPart,
  settingsPanel,
  settingsRow,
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
  tableHeadRow,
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
export { composeClassName, joinClasses, styledPart } from './components/parts';
export type { PartClassName } from './components/parts';

// Hooks
export { useDebouncedValue } from './hooks/use-debounced-value';
export { formatShortcut, useShortcut, useShortcutHint } from './hooks/use-shortcut';
export type { ShortcutKeys, UseShortcutOptions } from './hooks/use-shortcut';
export { canFloat, useFloatingWindow } from './hooks/use-floating-window';
export type { FloatingWindowOptions } from './hooks/use-floating-window';
export { HostSlot, useMovingHost } from './hooks/use-moving-host';
export { useNarrowerThan } from './hooks/use-narrower-than';
export { useOnline } from './hooks/use-online';
export { useNarrowScreen } from './hooks/use-narrow-screen';
export { useRefreshing } from './hooks/use-refreshing';
export { applyTheme, readThemeChoice, resolveTheme, useTheme } from './hooks/use-theme';
export type { Theme, ThemeChoice } from './hooks/use-theme';
export { useScrolledPast } from './hooks/use-scrolled-past';
export { useWideScreen } from './hooks/use-wide-screen';

// Blocks: records, settings, figures
export { Property, PropertyList } from './blocks/property-list/property-list';
export type { PropertyListLabels, PropertyListLayout } from './blocks/property-list/property-list';
export { AddFact, Fact, Facts, RecordHeader, StickyRecordBar } from './blocks/record-header/record-header';
export type { RecordFact, RecordHeaderLabels } from './blocks/record-header/record-header';
export { RecordPage } from './blocks/record-page/record-page';
export type { RecordPageTabs } from './blocks/record-page/record-page';
export { SettingRow, SettingToggle } from './blocks/setting-row/setting-row';
export type { SettingRowElement } from './blocks/setting-row/setting-row';
export { SettingsPage } from './blocks/settings-page/settings-page';
export type { SettingsSection } from './blocks/settings-page/settings-page';
export { SaveBar } from './blocks/save-bar/save-bar';
export type { SaveBarLabels } from './blocks/save-bar/save-bar';
export { DialogActions } from './blocks/dialog-actions/dialog-actions';
export type { DialogActionsLabels } from './blocks/dialog-actions/dialog-actions';
export { Stat, StatGrid } from './blocks/stat/stat';
export type { StatSize } from './blocks/stat/stat';
export { BreakdownList } from './blocks/breakdown-list/breakdown-list';
export type { BreakdownItem, BreakdownListLabels } from './blocks/breakdown-list/breakdown-list';
export { SessionList } from './blocks/session-list/session-list';
export type { SessionDevice, SessionListLabels } from './blocks/session-list/session-list';
export { LanguageSetting } from './blocks/language-setting/language-setting';
