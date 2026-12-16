export { AppShell, type AppShellProps, type NavGroup, type NavItem } from './components/AppShell'
export { Alert, ToastProvider, topModalDialog, useOptionalToast, useToast, type AlertProps, type AlertTone, type ToastOptions } from './components/Alert'
export {
  AuditButton, AuditPanel, EMPTY_AUDIT_FILTERS, auditDayLabel, auditFacets, filterAuditEvents, groupAuditByDay,
  type AuditButtonProps, type AuditChange, type AuditEvent, type AuditFilters, type AuditOperation, type AuditPanelProps, type AuditStatus,
} from './components/Audit'
export { AlertCard, type AlertCardProps, type AlertCardTone } from './components/AlertCard'
export { BuildBadge, formatBuild } from './BuildBadge'
export { instalarViewport } from './viewport'
export { Button, buttonClassName, type ButtonProps, type ButtonSize, type ButtonVariant } from './components/Button'
export { Checkbox, ChoiceGroup, Radio, Switch, type ChoiceProps } from './components/Choice'
export { DateTile, dateTileParts, type DateTileProps } from './components/DateTile'
export { Dialog, type DialogProps } from './components/Dialog'
export { ContextMenu, Menu, useContextMenu, wantsNativeMenu, type ContextMenuProps, type MenuAction, type MenuProps } from './components/Menu'
export {
  Avatar, BottomNav, Breadcrumb, Pagination, Progress, Skeleton, Spinner, Tooltip, initials,
  type AvatarProps, type BottomNavItem, type Crumb, type PaginationProps, type ProgressProps, type SkeletonProps, type TooltipProps,
} from './components/Misc'
export { ModuleNav, fitModuleNav, type ModuleNavItem, type ModuleNavProps } from './components/ModuleNav'
export { Tabs, tabId, type TabItem, type TabsProps } from './components/Tabs'
export { Drawer, type DrawerProps } from './components/Drawer'
export { Sheet, type SheetProps } from './components/Sheet'
export { resolveSnap, dampen, type SheetLevel } from './components/sheetGesture'
export { Upload, acceptFiles, formatFileSize, type UploadFile, type UploadProps } from './components/Upload'
export { EmptyState, type EmptyStateProps } from './components/EmptyState'
export { MetricCard, type MetricCardProps, type MetricTone } from './components/MetricCard'
export {
  DeltaBadge, Sparkline, StatCard,
  type DeltaBadgeProps, type DeltaTone, type DeltaTrend, type SparklineProps, type StatCardProgress, type StatCardProps, type StatTone,
} from './components/StatCard'
export {
  DAY_STRIP_STATE_LABELS, DayStrip, dayStripDateLabel, dayStripLabel,
  type DayStripDay, type DayStripProps, type DayStripState,
} from './components/DayStrip'
export {
  BLACK_BOX_TYPE_LABELS, BlackBoxTimeline, blackBoxFileName, blackBoxToJson, formatBlackBoxMoment, formatBlackBoxTime,
  type BlackBox, type BlackBoxStep, type BlackBoxStepType, type BlackBoxTimelineProps,
} from './components/BlackBoxTimeline'
export { ProgressRing, type ProgressRingProps, type ProgressRingTone } from './components/ProgressRing'
export { PageHeader, type PageHeaderProps } from './components/PageHeader'
export { PageToolbar, pageToolbarClassName, type PageToolbarProps, type PageToolbarVariant } from './components/PageToolbar'
export { createShellHeaderStore, useShellHeader, type ShellHeaderEntry, type ShellHeaderStore } from './components/ShellHeader'
export { SegmentedControl, type SegmentedControlProps, type SegmentedOption } from './components/SegmentedControl'
export { Surface, type SurfaceProps } from './components/Surface'
export { LookupCell, RecordOpenProvider, useRecordOpener, type LookupCellProps, type RecordOpener } from './components/LookupCell'
export { setTableStripes, useTableStripes } from './components/tableStripes'
export { Table, TableTitle, columnDefaultWidth, tableViewColumns, viewLayout, withExtraColumns, type TableCellEdit, type TableDensity, type TableCellStatus, type TableColumn, type TableEditorProps, type TableProps, type TableQuickFilters, type TableSelection, type TableView } from './components/Table'
export { VIRTUAL_FROM } from './components/useTableVirtual'
export {
  Field, Input, Textarea, fieldIds,
  type ControlSize, type FieldProps, type InputProps, type TextareaProps,
} from './components/Field'
export { SearchBox, type SearchBoxProps } from './components/SearchBox'
export { StatusBadge, statusBadgeClassName, type StatusBadgeProps, type StatusTone } from './components/StatusBadge'
export { Select, filterOptions, normalizeSearch, type SelectOption, type SelectProps } from './components/Select'
export { Cluster, Grid, Split, Stack } from './primitives'
export {
  CONFIG_VERSION, EXTRA_COLUMN_PREFIX, MAX_COLUMN_WIDTH, addColumn, isExtraColumn, removeColumn, MIN_COLUMN_WIDTH, cleanWidth, defaultConfig, moveColumn, moveVisibleColumn, normalizeConfig, parseConfig, pinColumn, pinnedColumns, resizeColumn, unpinColumn,
  sameConfig, serializeConfig, setFilters, setGroup, toggleColumn, sortBy, toggleSort, visibleColumns,
  type SortDir, type ViewColumnDef, type ViewColumnState, type ViewConfig, type ViewFilters, type ViewGroup, type ViewSort,
} from './tableView/config'
export { EMPTY_GROUP_ID, GROUP_LIMIT, OTHERS_GROUP_ID, groupRows, groupableFields, type RowGroup } from './tableView/grouping'
export { TableGroups, type TableGroupsProps } from './tableView/TableGroups'
export {
  DEFAULT_VIEW_ID, DEFAULT_VIEW_NAME, buildEntries, createMemoryViewStore, pickInitial,
  type StoredView, type TableViewEntry, type ViewScope, type ViewStore,
} from './tableView/store'
export { useTableView, type TableViewState, type UseTableViewOptions } from './tableView/useTableView'
export { ColumnsPanel, type ColumnCatalog, type ColumnCatalogEntry, type ColumnCatalogType, type ColumnsPanelProps } from './tableView/ColumnsPanel'
export { ViewBar, VIEW_NAME_MAX, type ViewBarProps } from './tableView/ViewBar'
export { SINGLE_REASON, selectionBlock, selectionMenuActions, type SelectionAction, type ViewBarSelection } from './tableView/Selection'
export { useMediaQuery } from './useMediaQuery'
export {
  DATE_PRESETS, FILTER_OPS, MAX_GROUP_DEPTH, appendTo, conditionProblem, countActiveFilters, countIncomplete, describeCondition, describeGroup,
  emptyFilters, fieldLabel, filtersToFetchXml, keywordToFetchXml, matchesFilters, needsValue, newCondition, newGroup, parseNumberBR,
  parseQuickNumber, parseQuickText, quickNumberOf, quickTextOf, readFilters, removeNode, storedFilters, todaySaoPaulo, updateNode, QUICK_OPS, toPanelList, fromPanelList, groupDepth,
  type BoolOp, type DateOp, type FilterCondition, type FilterField, type FilterGroup, type FilterKind, type FilterOp, type FilterOption,
  type ListOp, type NumberOp, type TableFilters, type TextOp,
} from './tableView/filters'
export { FilterValueEditor, QuickFilterCell, type LookupSearch } from './tableView/FilterEditors'
export { FiltersPanel, type FilterLocked, type FiltersPanelProps, type FiltersPanelTab } from './tableView/FiltersPanel'
export { useTableFilters } from './tableView/useTableFilters'
export { ColumnMenu, type ColumnMenuProps } from './tableView/ColumnMenu'
export { ColumnFilter, type ColumnFilterProps } from './tableView/ColumnFilter'
