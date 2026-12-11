import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type DragEvent, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref, type RefObject } from 'react'
import { MAX_COLUMN_WIDTH, MIN_COLUMN_WIDTH, isExtraColumn, moveVisibleColumn, pinColumn, resizeColumn, setGroup, unpinColumn, sortBy, toggleColumn, visibleColumns, type ViewColumnDef, type ViewConfig } from '../tableView/config'
import { ColumnFilter } from '../tableView/ColumnFilter'
import { ColumnMenu, type ColumnGroupBy } from '../tableView/ColumnMenu'
import type { LookupSearch } from '../tableView/FilterEditors'
import { groupableFields } from '../tableView/grouping'
import type { FilterCondition, FilterField } from '../tableView/filters'
import { icons } from '../tableView/icons'
import { TableGroupContext } from '../tableView/TableGroups'
import { Checkbox } from './Choice'
import { useContextMenu, wantsNativeMenu, type MenuAction } from './Menu'
import { TableGridCell, type TableCellEdit, type TableCellStatus } from './TableCell'
import { useTableStripes } from './tableStripes'
import { useTableVirtual } from './useTableVirtual'

export type { TableCellEdit, TableCellStatus, TableEditorProps } from './TableCell'

export type TableColumn<Row> = {
  key: string
  header: ReactNode
  /** Conteúdo da célula; a primeira coluna recebe mais espaço e a hierarquia. */
  cell: (row: Row) => ReactNode
  /** Largura em CSS grid: `minmax(130px, .8fr)`, `100px`. Padrão: `minmax(0, 1fr)`. Sem efeito com `view`. */
  width?: string
  /** Some abaixo de 1120px (`compact`) ou de 820px (`mobile`). Sem efeito com `view`: quem decide é a visão. */
  hideBelow?: 'compact' | 'mobile'
  align?: 'start' | 'end'
  /** Nome da coluna no painel de colunas e nos anúncios. Padrão: `header`, quando é texto. */
  label?: string
  /** Largura inicial em px com `view`. Padrão: 240 na primeira coluna e 160 nas outras. */
  defaultWidth?: number
  /** Começa oculta na visão padrão. */
  defaultHidden?: boolean
  /** Começa fixa na visão padrão (só com `view`). */
  defaultPinned?: boolean
  /** Com `view`, o menu do título oferece "Ordenar A→Z" e "Z→A"; a tela ordena as linhas por `config.sort`. */
  sortable?: boolean
  /**
   * Coluna-título como link na cor da marca que abre o registro (`onRowClick`), separado do clique na linha, que só seleciona.
   * Só com `selection` (sem ela a linha inteira já é o botão de abrir).
   */
  opens?: boolean
  /** Edição na célula (grade editável, §10.9.5). Liga a grade: células focáveis, setas entre elas e `role="grid"`. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- o rascunho de cada coluna tem o seu tipo
  edit?: TableCellEdit<Row, any>
  /** Coluna só leitura numa grade editável: cadeado no foco e no hover; o texto é o motivo. */
  readOnly?: boolean | string
}

/**
 * Liga a tabela a uma visão (§10.9.1): ordem, visibilidade, largura e ordenação vêm de `config`.
 * `extraCell` desenha as colunas adicionadas pelo usuário (`x:`), recebendo o `rowKey` da linha; sem ele elas não aparecem.
 */
/** Altura das linhas da lista: `default` (confortável), `dense` (compacta) ou `minimal` (mínima, uma linha de texto). */
export type TableDensity = 'default' | 'dense' | 'minimal'

export type TableView = {
  config: ViewConfig
  onChange: (update: (config: ViewConfig) => ViewConfig) => void
  extraCell?: (rowKey: string, key: string) => ReactNode
  /** Liga "Fixar coluna" no menu do título; a escolha vai na visão (`pinned`). Passe o mesmo `pinnable` ao `ViewBar`. */
  pinnable?: boolean
  /**
   * Liga "Agrupar" no menu do título (§10.9.1) nas colunas de escolha, relação, Sim/Não e data de `quickFilters.fields`;
   * a escolha vai na visão (`group`). Só em lista que desenha os grupos (`TableGroups`) e passa `groupFields` ao `ViewBar`.
   */
  groupable?: boolean
  /**
   * Larguras proporcionais: a coluna que o usuário não redimensionou cresce com a tela na proporção da sua largura
   * (`minmax(Npx, Nfr)`), e a largura vira o mínimo. Redimensionada ou fixa, fica em px. Padrão: todas em px.
   */
  fluid?: boolean
  /**
   * Encolher para caber: a largura de cada coluna é o teto e, sem espaço, as colunas de 64 px ou mais encolhem na
   * proporção da largura até 65% dela (nunca abaixo de 72 px), com o texto cortado por reticências; se nem os mínimos
   * cabem, a linha passa da borda e a tabela rola na horizontal. Fixas não encolhem. Com `fluid`, vale `fluid`. Padrão: desligado.
   */
  fit?: boolean
  /** Densidade escolhida na `ViewBar` (`view.density` de `useTableView`); vence a prop `density`. */
  density?: TableDensity
}

/** Filtro por coluna (§10.9.2): "Filtrar por…" no menu do título abre o painel ancorado ao cabeçalho. Exige `view`. */
export type TableQuickFilters = {
  fields: FilterField[]
  value: Record<string, FilterCondition>
  onChange: (key: string, condition: FilterCondition | null) => void
  search?: LookupSearch
  /** Colunas com qualquer filtro valendo (por coluna ou avançado): ▾ azul com ponto no título e "Limpar filtro" no menu. */
  filtered?: string[]
}

/** Seleção de linhas (§10.9.3): estado controlado pela tela, pelas chaves de `rowKey`. */
export type TableSelection<Row> = {
  /** Chaves (`rowKey`) selecionadas. */
  selected: ReadonlySet<string>
  onChange: (next: Set<string>) => void
  /** Texto do checkbox para leitor de tela. Padrão: "Selecionar linha". */
  label?: (row: Row) => string
  /**
   * Todas as linhas da lista, na ordem, quando `rows` é só uma parte delas (janela de uma lista virtualizada).
   * "Selecionar todas", o intervalo do Shift e o lote do clique direito usam estas. Padrão: `rows`.
   */
  all?: Row[]
  /**
   * Linhas que o checkbox do cabeçalho marca e desmarca, sem mexer no resto da seleção (o grupo de uma tabela do
   * Agrupar por, com `all` = a lista inteira). Padrão: `all`, e o cabeçalho substitui a seleção. Dentro do
   * `TableGroups`, `all` e `scope` vêm sozinhos (lista agrupada e linhas do grupo).
   */
  scope?: Row[]
}

export type TableProps<Row> = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  columns: TableColumn<Row>[]
  rows: Row[]
  rowKey: (row: Row) => string
  /** Linha inteira clicável: vira um `button` com seta à direita. Com `selection`, abre no duplo clique, no Enter, na seta e em "Abrir". */
  onRowClick?: (row: Row) => void
  /**
   * Liga a seleção: checkbox fixo à esquerda e no cabeçalho (linhas carregadas); clique sozinho substitui, Ctrl/Cmd alterna,
   * Shift seleciona o intervalo desde o último clique; Esc limpa. O Table não poda a seleção quando as linhas mudam.
   */
  selection?: TableSelection<Row>
  /** Cor da barra de gravidade à esquerda da linha, com o rótulo acessível. */
  severity?: (row: Row) => { tone: 'success' | 'warning' | 'danger'; label: string } | null
  /** Mostrado quando `rows` está vazio (um `EmptyState`). */
  empty?: ReactNode
  /** Rodapé com contagem e paginação. */
  footer?: ReactNode
  /** Mostra linhas de carregamento no lugar dos dados. */
  loading?: boolean
  /** Visão salva: reordenar e ajustar largura no cabeçalho, ordenar e rolar na horizontal. */
  view?: TableView
  /** Filtro por coluna no menu do título; exige `view`. */
  quickFilters?: TableQuickFilters
  /**
   * Ações do clique direito na linha (§10.9.3). Sem ela, a linha com `onRowClick` oferece "Abrir"; `[]` desliga o menu.
   * `selection` traz as linhas sobre as quais o menu age: com `selection` ligada, todas as selecionadas
   * (clique direito fora da seleção seleciona só a linha); sem ela, sempre `[row]`.
   */
  rowActions?: (row: Row, selection: Row[]) => MenuAction[]
  /** Contêiner de rolagem (`.bt-table__scroll`), raiz do observador da rolagem infinita. Sem `view`, passa a existir com esta prop. */
  scrollRef?: Ref<HTMLDivElement>
  /** Conteúdo logo depois da última linha, dentro da rolagem (ex.: o sentinela de "carregar mais"). */
  afterRows?: ReactNode
  /** Linha vertical entre as colunas (no meio do espaço entre elas), de cima a baixo da linha. Só acima de 820 px. Padrão: sem linhas. */
  columnLines?: boolean
  /** Densidade da linha. `dense`: linha de 44 px (`--bt-table-row-dense`) e cabeçalho de 32 px, para grade editável (§10.9). Só acima de 820 px. Padrão: `default`. */
  density?: TableDensity
  /** Linhas alternadas. Sem a prop, segue a preferência do usuário (menu "Densidade das linhas" da `ViewBar`); com ela, a tabela fica fixa. */
  striped?: boolean
  /**
   * Cabeçalho preso ao topo: a tabela rola por dentro, nos dois eixos, e o cabeçalho (com as colunas fixas) fica à vista.
   * A altura vem de `maxHeight` ou de `fill`. Só acima de 820 px (no mobile o cabeçalho some).
   */
  stickyHeader?: boolean
  /** Altura máxima da área de rolagem com `stickyHeader`, em CSS (`480px`, `60vh`). Sem ela (e sem `fill`), a tabela cresce com as linhas. */
  maxHeight?: string
  /**
   * Ocupa a altura que sobra no pai (que tem de ser flex em coluna, com altura) e rola por dentro, com piso de 240 px.
   * Liga `stickyHeader`. Sem linhas, a área não rola e o estado vazio ocupa o espaço. Só acima de 820 px.
   */
  fill?: boolean
  /**
   * Desenha só as linhas perto da tela quando a lista passa de 100 linhas. Rola na área da tabela (`stickyHeader`/`fill`)
   * ou no primeiro ancestral com rolagem vertical; sem nenhum, desenha tudo. "Selecionar todas", o Shift e o lote do clique
   * direito continuam valendo para todas as `rows`. Limitação: o Ctrl+F do navegador só acha as linhas desenhadas.
   */
  virtual?: boolean
  /** Andamento da gravação de cada célula editável (`edit`): gravando, salvo ou erro. */
  cellStatus?: (row: Row, columnKey: string) => TableCellStatus | null | undefined
  /**
   * Barra de rolagem horizontal presa ao pé da tela (do primeiro ancestral que rola na vertical), sincronizada com a da
   * tabela nos dois sentidos; a da tabela fica escondida. Só aparece quando as colunas passam da largura. Exige a área de
   * rolagem (`view` ou `scrollRef`); sem efeito com `stickyHeader`/`fill` (a tabela já rola por dentro) e até 820 px.
   */
  stickyScrollbar?: boolean
  /**
   * Mostrado no corpo, no lugar das linhas-esqueleto, enquanto `loading` e sem linhas (ex.: o loader da marca). Com linhas,
   * elas continuam na tela durante a recarga. `aria-busy` segue `loading` nos dois casos.
   */
  loadingContent?: ReactNode
}

/** Largura da coluna de seleção (checkbox), sempre fixa e fora do limite das fixas. */
export const SELECT_COLUMN_WIDTH = 40

/** Trilhas do grid: `full` com todas as colunas e `compact` (até 1120px) sem as colunas `hideBelow: 'compact'`. */
export function tableTemplates<Row>(columns: TableColumn<Row>[], chevron: boolean, selection = false) {
  const build = (visible: TableColumn<Row>[]) => [selection ? `${SELECT_COLUMN_WIDTH}px` : null, ...visible.map((column) => column.width ?? 'minmax(0, 1fr)'), chevron ? '24px' : null].filter(Boolean).join(' ')
  return { full: build(columns), compact: build(columns.filter((column) => column.hideBelow !== 'compact')) }
}

/** Colunas da tabela no formato do modelo de visão (`useTableView`, `ColumnsPanel`). */
export function tableViewColumns<Row>(columns: TableColumn<Row>[]): ViewColumnDef[] {
  return columns.map((c) => ({ key: c.key, label: c.label ?? (typeof c.header === 'string' ? c.header : c.key), defaultHidden: c.defaultHidden, defaultPinned: c.defaultPinned }))
}

export const columnDefaultWidth = <Row,>(column: TableColumn<Row>, index: number) => column.defaultWidth ?? (index === 0 ? 240 : 160)

/** Coluna que gruda na rolagem: `left` em px desde o início da linha e quantos espaços entre colunas vêm antes dela. */
export type TablePin = { left: number; gaps: number; last: boolean }

type Placed<Row> = { column: TableColumn<Row>; width: number; label: string; pinned: boolean; pin?: TablePin; custom?: boolean }

/** `lead`: coluna antes dos dados (seleção), sempre fixa e fora do limite. `maxPinned`: largura máxima em px das fixas. */
export type ViewLayoutOptions = { lead?: number; maxPinned?: number; chevronWidth?: number; fluid?: boolean; fit?: boolean }

/** `fit`: colunas a partir desta largura (px) encolhem; as menores (ícones, Sim/Não) ficam como estão. */
export const FIT_FROM = 64
/** `fit`: quanto a coluna pode encolher, como fração da largura dela na visão, nunca abaixo de `FIT_MIN_PX`. */
export const FIT_MIN_RATIO = 0.65
export const FIT_MIN_PX = 72

/** Largura mínima da coluna com `fit`, tirada da largura dela na visão. */
export const fitMinimum = (width: number) => Math.min(width, Math.max(FIT_MIN_PX, Math.round(width * FIT_MIN_RATIO)))

/** Espelho em JS da trilha `fit` de `viewLayout`: largura desenhada das colunas que encolhem, com `room` px para todas elas. */
export function fitWidths(widths: number[], room: number) {
  const byRatio = [...widths].sort((x, y) => fitMinimum(x) / x - fitMinimum(y) / y)
  let flexWidth = 0
  let floor = byRatio.reduce((sum, w) => sum + fitMinimum(w), 0)
  let factor = Infinity
  for (const w of byRatio) {
    flexWidth += w
    floor -= fitMinimum(w)
    factor = Math.min(factor, (room - floor) / flexWidth)
  }
  return widths.map((w) => Math.max(fitMinimum(w), Math.min(w, w * factor)))
}

/** Largura da visão que faz a coluna `index` sair desenhada com `drawn` px (ou o mais perto disso), dadas as outras e o espaço. */
export function fitWidthFor(widths: number[], index: number, room: number, drawn: number) {
  let low = MIN_COLUMN_WIDTH
  let high = MAX_COLUMN_WIDTH
  while (low < high) {
    const mid = (low + high) >> 1
    if (fitWidths(widths.map((w, i) => (i === index ? mid : w)), room)[index] >= drawn - 0.5) high = mid
    else low = mid + 1
  }
  return low
}

/** Colunas do código mais as adicionadas pelo usuário na visão (`x:`), com o rótulo guardado na visão. */
export function withExtraColumns<Row>(columns: TableColumn<Row>[], config: ViewConfig, cell: (row: Row, key: string) => ReactNode): TableColumn<Row>[] {
  const known = new Set(columns.map((c) => c.key))
  const extras = config.columns.filter((c) => isExtraColumn(c.key) && !known.has(c.key)).map((c): TableColumn<Row> => ({
    key: c.key, header: c.label ?? c.key, label: c.label ?? c.key, sortable: true, cell: (row) => cell(row, c.key),
  }))
  return extras.length ? [...columns, ...extras] : columns
}

/**
 * Colunas visíveis da visão, na ordem e com a largura em px; a última trilha estica até a borda.
 * As fixas recebem `pin` com o deslocamento acumulado; a que passaria de `maxPinned` deixa de grudar, e as seguintes também.
 * `pinnedWidth` soma as larguras de todas as fixas pedidas na visão (grudando ou não).
 */
export function viewLayout<Row>(columns: TableColumn<Row>[], config: ViewConfig, chevron: boolean, { lead = 0, maxPinned, fluid = false, fit = false }: ViewLayoutOptions = {}) {
  const defs = tableViewColumns(columns)
  const byKey = new Map(columns.map((c, i) => [c.key, { column: c, index: i }]))
  const placed: Placed<Row>[] = visibleColumns(config).flatMap((state) => {
    const found = byKey.get(state.key)
    return found ? [{ column: found.column, width: state.width ?? columnDefaultWidth(found.column, found.index), label: defs[found.index].label, pinned: state.pinned === true, custom: state.width != null }] : []
  })
  let pinnedWidth = 0
  let sticking = true
  placed.forEach((p, index) => {
    if (!p.pinned) return
    sticking = sticking && (maxPinned === undefined || pinnedWidth + p.width <= maxPinned)
    if (sticking) p.pin = { left: lead + pinnedWidth, gaps: index + (lead ? 1 : 0), last: false }
    pinnedWidth += p.width
  })
  const lastPin = placed.filter((p) => p.pin).pop()
  if (lastPin?.pin) lastPin.pin.last = true
  // Proporcional: a coluna que não foi redimensionada nem gruda cresce na proporção da largura; aí ela estica, e não a última trilha.
  const grows = (p: Placed<Row>) => fluid && !p.custom && !p.pin
  const flexible = placed.some(grows)
  const tail = flexible ? (chevron ? '24px' : null) : chevron ? 'minmax(24px, 1fr)' : 'minmax(0, 1fr)'
  const tracks = (lead ? 1 : 0) + placed.length + (tail ? 1 : 0)
  // Encolher para caber: o espaço que sobra da largura visível do rolador (`100cqw` do `.bt-table__scroll`), depois do recuo,
  // dos espaços entre colunas e das trilhas que não encolhem, é dividido na proporção da largura de cada coluna, com
  // fator `f` (px por unidade de largura). Coluna que bate no mínimo (`fitMinimum`) não cede mais: o que ela deixa de
  // encolher tem de sair das outras, senão sobram uns px de excesso e a barra horizontal aparece à toa. Como `f` depende de
  // `100cqw`, só o navegador sabe; em CSS, `f` é o menor dos fatores de cada "conjunto que encolhe" (as k colunas de menor
  // mínimo/largura encolhem, as demais ficam no mínimo): é o fator em que a soma das trilhas fecha exatamente.
  const shrinks = (p: Placed<Row>) => fit && !fluid && !p.pin && p.width >= FIT_FROM
  const shrinking = placed.filter(shrinks)
  const shrinkTotal = shrinking.reduce((sum, p) => sum + p.width, 0)
  const steady = lead + (chevron ? 24 : 0) + placed.reduce((sum, p) => sum + (shrinks(p) ? 0 : p.width), 0)
  const spare = `100cqw - ${Math.max(0, tracks - 1)} * var(--bt-table-gap) - 2 * var(--bt-table-pad)`
  const byRatio = [...shrinking].sort((x, y) => fitMinimum(x.width) / x.width - fitMinimum(y.width) / y.width)
  const factor = (() => {
    let flexWidth = 0
    let floor = byRatio.reduce((sum, p) => sum + fitMinimum(p.width), 0)
    const options = byRatio.map((p) => {
      flexWidth += p.width
      floor -= fitMinimum(p.width)
      return `(${spare} - ${steady + floor}px) / ${flexWidth}`
    })
    return options.length > 1 ? `min(${options.join(', ')})` : options[0]
  })()
  const track = (p: Placed<Row>) => grows(p) ? `minmax(${p.width}px, ${p.width}fr)`
    : shrinks(p) ? `max(${fitMinimum(p.width)}px, min(${p.width}px, calc(${p.width} * ${factor})))`
      : `${p.width}px`
  const template = [lead ? `${lead}px` : null, ...placed.map(track), tail].filter(Boolean).join(' ')
  // Largura mínima da linha com trilhas proporcionais: soma dos mínimos, dos espaços entre colunas e do recuo dos dois lados.
  const minWidth = flexible ? `calc(${lead + placed.reduce((sum, p) => sum + p.width, 0) + (chevron ? 24 : 0)}px + ${Math.max(0, tracks - 1)} * var(--bt-table-gap) + 2 * var(--bt-table-pad))` : null
  return { defs, placed, template, pinnedWidth, minWidth, fitting: shrinkTotal > 0 }
}

/** Estilo da célula fixa: `left` em px mais os espaços entre colunas e o recuo da linha. */
export function pinStyle(pin: TablePin | undefined): CSSProperties | undefined {
  if (!pin) return undefined
  return {
    ['--bt-pin-left' as string]: `calc(var(--bt-table-pad) + ${pin.left}px + ${pin.gaps} * var(--bt-table-gap))`,
    ...(pin.gaps === 0 ? { ['--bt-pin-cover' as string]: 'var(--bt-table-pad)' } : {}),
  }
}

const pinClass = (pin: TablePin | undefined) => pin ? ['bt-table__cell--pinned', pin.last && 'bt-table__cell--pin-last'].filter(Boolean).join(' ') : ''

/** Largura visível do contêiner de rolagem, para o limite das fixas; 0 enquanto não mede (ou sem ResizeObserver). */
function useViewportWidth(ref: { current: HTMLElement | null }, active: boolean) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const node = ref.current
    if (!active || !node || typeof ResizeObserver === 'undefined') return
    setWidth(node.clientWidth)
    const observer = new ResizeObserver(() => setWidth(node.clientWidth))
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, active])
  return width
}

/** Fixas ocupam no máximo metade da largura visível da tabela. */
export const PINNED_MAX_RATIO = 0.5

/** Cliques nestes elementos dentro da linha não mexem na seleção nem abrem o registro. */
const INTERACTIVE = 'button, input, select, textarea, a, label, [role="listbox"], [role="option"], [role="dialog"], [role="menu"], .bt-table__cell--editing'
const fromControl = (event: { target: EventTarget; currentTarget: EventTarget }) => {
  const hit = (event.target as HTMLElement).closest?.(INTERACTIVE)
  return Boolean(hit && hit !== event.currentTarget && (event.currentTarget as HTMLElement).contains(hit))
}

/** Próxima seleção pelo clique: sozinho substitui, Ctrl/Cmd alterna, Shift vai da âncora até a linha (sem âncora, só a linha). */
export function nextSelection(selected: ReadonlySet<string>, keys: string[], key: string, anchor: string | null, mode: 'only' | 'toggle' | 'range'): Set<string> {
  if (mode === 'toggle') {
    const next = new Set(selected)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  }
  const from = mode === 'range' && anchor !== null ? keys.indexOf(anchor) : -1
  const to = keys.indexOf(key)
  if (from < 0 || to < 0) return new Set([key])
  return new Set(keys.slice(Math.min(from, to), Math.max(from, to) + 1))
}

const chevronIcon = <svg className="bt-table__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>

const RESIZE_STEP = 16

/** Lista operacional em linhas: cabeçalho off-white, barra de gravidade, linha clicável e cabeçalho que some no mobile. */
export function Table<Row>({ columns: own, rows, rowKey, onRowClick, severity, empty, footer, loading = false, view, quickFilters, rowActions, selection: ownSelection, scrollRef: outerScrollRef, afterRows, columnLines = false, density: densityProp = 'default', striped: stripedProp, stickyHeader = false, maxHeight, fill = false, virtual = false, cellStatus, stickyScrollbar = false, loadingContent, className, style, onKeyDown, ...rest }: TableProps<Row>) {
  const inherited = useContext(TableGroupContext) as { all: Row[]; scope: Row[] } | null
  // Só herda a tabela com as linhas do grupo: outra tabela ali dentro (numa célula, num painel, com linhas transformadas) não.
  const group = inherited && rows.length > 0 && inherited.scope.includes(rows[0]) ? inherited : null
  const selection = ownSelection && group ? { ...ownSelection, all: ownSelection.all ?? group.all, scope: ownSelection.scope ?? group.scope } : ownSelection
  const extraCell = view?.extraCell
  const density = view?.density ?? densityProp
  const stripes = useTableStripes()
  const striped = stripedProp ?? stripes
  const columns = view && extraCell ? withExtraColumns(own, view.config, (row: Row, key) => extraCell(rowKey(row), key)) : own
  const context = useContextMenu()
  const actionsOf = rowActions ?? (onRowClick ? (row: Row, _selection: Row[]) => [{ id: 'abrir', label: 'Abrir', icon: icons.open, onSelect: () => onRowClick(row) }] : null)
  const chevron = Boolean(onRowClick)
  const sticky = stickyHeader || fill
  const scrollRef = useRef<HTMLDivElement | null>(null)
  // O ref da tela vai num ref interno para o callback ficar estável mesmo com `scrollRef` inline.
  const outerRef = useRef(outerScrollRef)
  outerRef.current = outerScrollRef
  const setScrollNode = useCallback((node: HTMLDivElement | null) => {
    scrollRef.current = node
    const outer = outerRef.current
    if (typeof outer === 'function') outer(node)
    else if (outer) (outer as { current: HTMLDivElement | null }).current = node
  }, [])
  const viewport = useViewportWidth(scrollRef, Boolean(view))
  const [scrolled, setScrolled] = useState(false)
  // Sem `pinnable`, nenhuma coluna gruda: o usuário não teria como soltá-la.
  const maxPinned = !view?.pinnable ? 0 : viewport > 0 ? viewport * PINNED_MAX_RATIO : undefined
  const lead = selection ? SELECT_COLUMN_WIDTH : 0
  const layout = view ? viewLayout(columns, view.config, chevron, { lead, maxPinned, fluid: view.fluid, fit: view.fit }) : null
  const placed: Placed<Row>[] = layout ? layout.placed : columns.map((column, index) => ({ column, width: 0, label: tableViewColumns(columns)[index].label, pinned: false }))
  const template = layout ? { full: layout.template, compact: layout.template } : tableTemplates(columns, chevron, Boolean(selection))
  // Grade editável: precisa de linha que não seja botão (com `selection`, ou sem `onRowClick`).
  const editable = placed.some((p) => p.column.edit || p.column.readOnly) && (Boolean(selection) || !onRowClick)
  const grid = Boolean(selection) || editable
  const rootRef = useRef<HTMLDivElement>(null)
  // Com `loadingContent`, a carga só esconde as linhas na primeira vez (sem linhas); sem ele, as linhas-esqueleto tomam o lugar.
  const skeleton = loading && loadingContent === undefined
  const loader = loading && loadingContent !== undefined && rows.length === 0
  const showRows = !skeleton && !loader
  const scrollArea = Boolean(view || outerScrollRef || sticky)
  const xbar = stickyScrollbar && scrollArea && !sticky
  const win = useTableVirtual({ rows, rowKey, enabled: virtual && showRows, root: rootRef, own: scrollRef, ownScrolls: sticky, estimate: density === 'minimal' ? 33 : density === 'dense' ? 45 : 57 })
  // Âncora do Shift: a última linha clicada sem Shift.
  const anchor = useRef<string | null>(null)
  const listed = selection?.all ?? rows
  const keys = selection ? listed.map(rowKey) : []
  const headKeys = selection?.scope ? selection.scope.map(rowKey) : keys
  const selectedCount = selection ? headKeys.filter((k) => selection.selected.has(k)).length : 0
  const allSelected = headKeys.length > 0 && selectedCount === headKeys.length
  const toggleHead = () => {
    if (!selection) return
    if (selection.scope) {
      // Preserva a seleção dos outros grupos, mas larga chaves que saíram da lista (filtro), como o cabeçalho sem `scope`.
      const listedKeys = new Set(keys)
      const next = new Set([...selection.selected].filter((k) => listedKeys.has(k)))
      for (const k of headKeys) { if (allSelected) next.delete(k); else next.add(k) }
      selection.onChange(next)
    } else selection.onChange(allSelected ? new Set() : new Set(keys))
    anchor.current = null
  }
  const select = (key: string, mode: 'only' | 'toggle' | 'range') => {
    if (!selection) return
    selection.onChange(nextSelection(selection.selected, keys, key, anchor.current, mode))
    if (mode !== 'range' || anchor.current === null || !keys.includes(anchor.current)) anchor.current = key
  }
  const leadPin: TablePin = { left: 0, gaps: 0, last: !placed.some((p) => p.pin) }
  const leadCell = (content: ReactNode, role: string) => (
    <span role={role} className={['bt-table__cell', 'bt-table__cell--select', view && pinClass(leadPin)].filter(Boolean).join(' ')} style={view ? pinStyle(leadPin) : undefined}>{content}</span>
  )
  const headCheck = selection ? leadCell(
    <Checkbox
      className="bt-table__check"
      label={selection.scope ? 'Selecionar linhas do grupo' : 'Selecionar linhas carregadas'}
      checked={allSelected}
      ref={(node) => { if (node) node.indeterminate = selectedCount > 0 && !allSelected }}
      disabled={!headKeys.length}
      onChange={toggleHead}
    />, 'columnheader') : null
  const cellClass = (column: TableColumn<Row>, index: number) => ['bt-table__cell',
    !view && column.hideBelow && `bt-table__cell--hide-${column.hideBelow}`,
    view && index >= 3 && 'bt-table__cell--extra',
    column.align === 'end' && 'bt-table__cell--end',
    pinClass(placed[index]?.pin)].filter(Boolean).join(' ')
  const RowTag = onRowClick ? 'button' : 'div'
  // Entrar em edição seleciona a linha (se ainda não estiver).
  const beginEdit = (key: string) => {
    if (!selection || selection.selected.has(key)) return
    selection.onChange(new Set([key]))
    anchor.current = key
  }
  const cells = (row: Row, role: 'cell' | 'gridcell') => {
    const mark = severity?.(row)
    const key = rowKey(row)
    return placed.map(({ column, pin, label }, index) => {
      const severityMark = index === 0 && mark ? <i className={`bt-table__severity bt-table__severity--${mark.tone}`} role="img" aria-label={mark.label} /> : null
      const raw = column.cell(row)
      // Com `fit`, texto solto vai num span para cortar com reticências (texto direto num item flex não corta).
      const value = layout?.fitting && (typeof raw === 'string' || typeof raw === 'number') ? <span className="bt-table__text">{raw}</span> : raw
      const content = column.opens && selection && onRowClick
        ? <button type="button" className="bt-table__link" onClick={() => onRowClick(row)}>{value}</button>
        : value
      if (editable) {
        return (
          <TableGridCell key={column.key} row={row} label={label} edit={column.edit} readOnly={column.readOnly} status={column.edit ? cellStatus?.(row, column.key) : null}
            role="gridcell" className={cellClass(column, index)} style={pinStyle(pin)} onBegin={() => beginEdit(key)}>
            {severityMark}{content}
          </TableGridCell>
        )
      }
      return (
        <span key={column.key} role={role} className={cellClass(column, index)} style={pinStyle(pin)}>
          {severityMark}{content}
        </span>
      )
    })
  }

  const body = (
    <>
      {view && layout ? <ViewHead placed={placed} defs={layout.defs} view={view} chevron={chevron} cellClass={cellClass} quick={quickFilters} lead={headCheck} pinRoom={maxPinned === undefined ? Infinity : maxPinned - layout.pinnedWidth} layoutFor={(config) => viewLayout(columns, config, chevron, { lead, maxPinned, fluid: view.fluid, fit: view.fit })} /> : (
        <div className="bt-table__head" role="row">
          {headCheck}
          {placed.map(({ column }, index) => <span key={column.key} role="columnheader" className={cellClass(column, index)}>{column.header}</span>)}
          {chevron ? <span aria-hidden="true" /> : null}
        </div>
      )}
      {skeleton ? [0, 1, 2].map((index) => (
        <div key={index} className="bt-table__row bt-table__row--loading" role="row" aria-hidden="true">
          {selection ? leadCell(null, 'gridcell') : null}
          {placed.map(({ column, pin }, i) => <span key={column.key} className={cellClass(column, i)} style={pinStyle(pin)}><span className="bt-table__skeleton" /></span>)}
        </div>
      )) : null}
      {loader ? <div className="bt-table__loading">{loadingContent}</div> : null}
      {showRows && rows.length === 0 ? <div className="bt-table__empty">{empty}</div> : null}
      {showRows && win.before ? <div className="bt-table__spacer" aria-hidden="true" style={{ height: win.before }} /> : null}
      {showRows ? win.visible.map((row, offset) => {
        const index = win.start + offset
        // Pelo índice, e não por nth-child: com `virtual` a cor não pode trocar de linha ao rolar.
        const odd = index % 2 === 1 && 'bt-table__row--odd'
        const virtualAttrs = win.measure ? { ref: win.measure, 'data-index': index, 'aria-rowindex': index + 2 } : {}
        if (selection) {
          const key = rowKey(row)
          const checked = selection.selected.has(key)
          return (
            <div
              key={key}
              {...virtualAttrs}
              className={['bt-table__row', 'bt-table__row--selectable', odd, checked && 'is-selected'].filter(Boolean).join(' ')}
              role="row"
              tabIndex={0}
              aria-selected={checked}
              // Shift+clique não seleciona texto.
              onMouseDown={(event) => { if (event.shiftKey && !fromControl(event)) event.preventDefault() }}
              onClick={(event) => { if (!fromControl(event)) select(key, event.shiftKey ? 'range' : event.ctrlKey || event.metaKey ? 'toggle' : 'only') }}
              onDoubleClick={onRowClick ? (event) => { if (!fromControl(event) && !(event.target as HTMLElement).closest('.bt-table__cell--editable')) onRowClick(row) } : undefined}
              onKeyDown={onRowClick ? (event) => { if (event.key === 'Enter' && event.target === event.currentTarget) { event.preventDefault(); onRowClick(row) } } : undefined}
              onContextMenu={actionsOf ? (event) => {
                if (wantsNativeMenu(event)) return
                const targets = checked ? listed.filter((other) => selection.selected.has(rowKey(other))) : [row]
                const actions = actionsOf(row, targets)
                if (actions.length === 0) return
                if (!checked) { selection.onChange(new Set([key])); anchor.current = key }
                context.onContextMenu(event, actions)
              } : undefined}
            >
              {leadCell(<Checkbox className="bt-table__check" label={selection.label?.(row) ?? 'Selecionar linha'} checked={checked} onChange={() => select(key, 'toggle')} />, 'gridcell')}
              {cells(row, 'gridcell')}
              {onRowClick ? (
                <button type="button" className="bt-table__open" aria-label="Abrir" title="Abrir" onClick={() => onRowClick(row)}>
                  {chevronIcon}
                </button>
              ) : null}
            </div>
          )
        }
        return (
          <RowTag
            key={rowKey(row)}
            {...virtualAttrs}
            type={onRowClick ? 'button' : undefined}
            className={odd ? `bt-table__row ${odd}` : 'bt-table__row'}
            role="row"
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            onContextMenu={actionsOf ? (event) => { context.onContextMenu(event, actionsOf(row, [row])) } : undefined}
          >
            {cells(row, editable ? 'gridcell' : 'cell')}
            {onRowClick ? chevronIcon : null}
          </RowTag>
        )
      }) : null}
      {showRows && win.after ? <div className="bt-table__spacer" aria-hidden="true" style={{ height: win.after }} /> : null}
      {afterRows}
    </>
  )

  return (
    <div
      ref={rootRef}
      className={['bt-table', view && 'bt-table--view', layout?.minWidth && 'bt-table--fluid', layout?.fitting && 'bt-table--fit', xbar && 'bt-table--xbar', editable && 'bt-table--grid', selection && 'bt-table--selectable', columnLines && 'bt-table--lines', striped && 'bt-table--striped', density !== 'default' && 'bt-table--dense', density === 'minimal' && 'bt-table--minimal', sticky && 'bt-table--sticky', fill && 'bt-table--fill', fill && !skeleton && rows.length === 0 && 'is-empty', scrolled && 'is-scrolled', className].filter(Boolean).join(' ')}
      style={{ ...style, ['--bt-table-columns' as string]: template.full, ['--bt-table-columns-compact' as string]: template.compact, ...(sticky && maxHeight ? { ['--bt-table-max-height' as string]: maxHeight } : {}), ...(layout?.minWidth ? { ['--bt-table-min-width' as string]: layout.minWidth } : {}) }}
      role={grid ? 'grid' : 'table'}
      aria-rowcount={win.measure ? rows.length + 1 : undefined}
      aria-multiselectable={selection ? true : undefined}
      aria-busy={loading || undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // Esc com o foco na tabela limpa a seleção (menu, filtro e diálogo tratam o próprio Esc).
        if (selection && event.key === 'Escape' && !event.defaultPrevented && selection.selected.size && !(event.target as HTMLElement).closest('[role="menu"], [role="dialog"], .bt-colfilter')) {
          selection.onChange(new Set())
          anchor.current = null
        }
      }}
      {...rest}
    >
      {scrollArea ? <div ref={setScrollNode} className="bt-table__scroll" onScroll={(event) => { const next = event.currentTarget.scrollLeft > 0; if (next !== scrolled) setScrolled(next) }}>{body}</div> : body}
      {xbar ? <StickyScrollbar scroll={scrollRef} /> : null}
      {footer != null ? <div className="bt-table__footer">{footer}</div> : null}
      {context.menu}
    </div>
  )
}

/**
 * Barra horizontal presa ao pé (`stickyScrollbar`): a da tabela fica no fim da lista, e quem não chega lá não vê as colunas
 * da direita. Acompanha a rolagem da tabela nos dois sentidos e some quando as colunas cabem.
 */
function StickyScrollbar({ scroll }: { scroll: RefObject<HTMLDivElement | null> }) {
  const bar = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = scroll.current
    const track = bar.current
    const inner = fill.current
    if (!node || !track || !inner) return
    const update = () => {
      const extra = node.scrollWidth - node.clientWidth
      track.hidden = extra <= 1
      if (track.hidden) return
      inner.style.width = `${track.clientWidth + extra}px`
      track.scrollLeft = node.scrollLeft
    }
    // Diferença de até 1 px não sincroniza: evita o vaivém entre as duas.
    const fromTable = () => { if (Math.abs(track.scrollLeft - node.scrollLeft) > 1) track.scrollLeft = node.scrollLeft }
    const fromBar = () => { if (Math.abs(node.scrollLeft - track.scrollLeft) > 1) node.scrollLeft = track.scrollLeft }
    update()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(node)
    // O cabeçalho tem a largura das colunas (max-content): muda ao mostrar, ocultar ou alargar coluna.
    const head = node.querySelector<HTMLElement>('.bt-table__head')
    if (head) observer?.observe(head)
    node.addEventListener('scroll', fromTable, { passive: true })
    track.addEventListener('scroll', fromBar, { passive: true })
    return () => {
      observer?.disconnect()
      node.removeEventListener('scroll', fromTable)
      track.removeEventListener('scroll', fromBar)
    }
  })
  return (
    <div ref={bar} className="bt-table__xbar" aria-hidden="true" hidden>
      <div ref={fill} className="bt-table__xbar-fill" />
    </div>
  )
}

const COLUMN_MIME = 'text/x-bt-column'
/** `startWidth`: largura desenhada ao apertar. `from`: valor de `width` que significa "não mudou". `solve`: só com `fit` (ver `fitSolver`). */
type Resize = { key: string; pointerId: number; startX: number; startWidth: number; from: number; width: number; solve: ((drawn: number) => number) | null; frame: number; moved: boolean; handle: HTMLElement; done: () => void }
/** Cabeçalho e linhas montadas, irmãos na área da tabela: as caixas que usam as trilhas. */
const TRACKED = ':scope > .bt-table__head, :scope > .bt-table__row'

/** Cabeçalho com visão: o título abre o menu (ordenar, filtrar, ocultar), arrastar reordena, alça de largura e atalhos de teclado, com anúncio em `aria-live`. */
function ViewHead<Row>({ placed, defs, view, chevron, cellClass, quick, pinRoom, lead, layoutFor }: { placed: Placed<Row>[]; defs: ViewColumnDef[]; view: TableView; chevron: boolean; cellClass: (column: TableColumn<Row>, index: number) => string; quick?: TableQuickFilters; pinRoom: number; lead?: ReactNode; layoutFor: (config: ViewConfig) => { template: string; minWidth: string | null; fitting: boolean } }) {
  const headRef = useRef<HTMLDivElement>(null)
  const resize = useRef<Resize | null>(null)
  const suppressClick = useRef(false)
  // Arraste de posição como na Geral: o navegador desenha a coluna sob o ponteiro e a visão muda uma vez, ao soltar.
  const [dropAt, setDropAt] = useState<{ key: string; after: boolean } | null>(null)
  const [message, setMessage] = useState('')
  const first = defs[0]?.key
  const sort = view.config.sort
  // Coluna com o painel "Filtrar por" aberto; o painel ancora no gatilho do menu dessa coluna.
  const [filterAt, setFilterAt] = useState<string | null>(null)
  const closeFilter = useCallback(() => setFilterAt(null), [])
  const filterField = filterAt ? quick?.fields.find((f) => f.key === filterAt && !f.advancedOnly) : undefined
  const filterAnchor = filterAt ? headRef.current?.querySelector<HTMLElement>(`.bt-colhead[data-col="${CSS.escape(filterAt)}"]`) ?? null : null
  const cellOf = (key: string) => headRef.current?.querySelector<HTMLElement>(`[data-col="${CSS.escape(key)}"]`) ?? null
  const announce = (key: string, config: ViewConfig) => {
    const visible = visibleColumns(config)
    const label = defs.find((d) => d.key === key)?.label ?? key
    setMessage(`Coluna ${label} na posição ${visible.findIndex((c) => c.key === key) + 1} de ${visible.length}`)
  }
  const togglePin = (key: string, label: string, pinned: boolean) => {
    update((config) => (pinned ? unpinColumn : pinColumn)(config, defs, key))
    setMessage(pinned ? `Coluna ${label} solta` : `Coluna ${label} fixada`)
  }

  const update = (fn: (config: ViewConfig) => ViewConfig) => view.onChange(fn)
  useEffect(() => () => { const state = resize.current; if (state) { cancelAnimationFrame(state.frame); state.done() } }, [])
  const moveBy = (key: string, step: -1 | 1) => {
    const index = placed.findIndex((p) => p.column.key === key)
    const next = moveVisibleColumn(view.config, defs, key, index + step)
    update(() => next)
    announce(key, next)
  }

  // Estado mais recente para o arraste de largura, que ouve eventos fora do ciclo do React.
  const latest = useRef({ placed, view, layoutFor })
  latest.current = { placed, view, layoutFor }

  function onCellDragStart(event: DragEvent<HTMLElement>, key: string) {
    if (resize.current || (event.target as HTMLElement).closest('.bt-table__resize')) { event.preventDefault(); return }
    event.dataTransfer.setData(COLUMN_MIME, key)
    event.dataTransfer.effectAllowed = 'move'
  }
  function onCellDragOver(event: DragEvent<HTMLElement>, key: string) {
    if (!event.dataTransfer.types.includes(COLUMN_MIME)) return
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    // Nada entra antes da primeira coluna.
    const after = key === first || event.clientX > rect.left + rect.width / 2
    setDropAt((d) => (d?.key === key && d.after === after ? d : { key, after }))
  }
  function onCellDrop(event: DragEvent<HTMLElement>, index: number) {
    const from = event.dataTransfer.getData(COLUMN_MIME)
    const after = dropAt?.after ?? false
    setDropAt(null)
    const fromIndex = placed.findIndex((p) => p.column.key === from)
    if (fromIndex < 0) return
    event.preventDefault()
    const slot = index + (after ? 1 : 0)
    const target = Math.max(1, fromIndex < slot ? slot - 1 : slot)
    if (target === fromIndex) return
    const next = moveVisibleColumn(view.config, defs, from, target)
    update(() => next)
    announce(from, next)
  }

  // Largura desenhada da trilha (com `fluid` a coluna pode estar mais larga que a da visão); sem layout (jsdom), a da visão.
  const drawnWidth = (key: string, width: number) => {
    const head = headRef.current
    const index = latest.current.placed.findIndex((p) => p.column.key === key)
    if (!head || index < 0) return width
    const value = parseFloat(getComputedStyle(head).gridTemplateColumns.split(' ')[index + (lead ? 1 : 0)] ?? '')
    return Number.isFinite(value) && value > 0 ? Math.round(value) : width
  }
  // Com `fit` a largura da visão é o teto e a coluna sai desenhada menor. Quem redimensiona escolhe a largura desenhada:
  // gravar essa largura direto fazia a coluna encolher de novo (arrastar para a direita podia estreitá-la). O espaço das
  // colunas que encolhem sai das trilhas que o cabeçalho resolveu: a soma delas, mais a sobra da última trilha, menos o
  // que passa da borda. Devolve a largura da visão que desenha a coluna com os px pedidos; sem `fit` ou sem layout, null.
  const fitSolver = (key: string) => {
    const head = headRef.current
    const { placed, view } = latest.current
    if (!head || !view.fit || view.fluid) return null
    const offset = lead ? 1 : 0
    const tracks = getComputedStyle(head).gridTemplateColumns.split(' ').map(parseFloat)
    const shrinking = placed.flatMap((p, i) => (!p.pin && p.width >= FIT_FROM ? [{ key: p.column.key, width: p.width, drawn: tracks[i + offset] }] : []))
    const index = shrinking.findIndex((s) => s.key === key)
    const scroller = head.closest('.bt-table__scroll')
    const spare = Math.max(0, tracks[placed.length + offset] - (chevron ? 24 : 0)) - (scroller ? scroller.scrollWidth - scroller.clientWidth : 0)
    const room = shrinking.reduce((sum, s) => sum + s.drawn, 0) + spare
    if (index < 0 || !Number.isFinite(room)) return null
    const widths = shrinking.map((s) => s.width)
    return (drawn: number) => fitWidthFor(widths, index, room, drawn)
  }
  // Arraste de largura: a trilha vai em linha no cabeçalho e nas linhas montadas, um quadro por vez, sem renderizar a
  // tabela; a visão (e quem a grava) só muda ao soltar. Esc devolve a largura de antes. As variáveis `--bt-table-*` são
  // herdadas: trocá-las a cada quadro recalculava o estilo de todas as células (60 ms por movimento com 100 linhas),
  // enquanto `grid-template-columns` em linha só refaz as caixas das linhas. Por isso as variáveis só mudam ao soltar.
  const paint = (config: ViewConfig, dragging: boolean) => {
    const head = headRef.current
    const table = head?.closest<HTMLElement>('.bt-table')
    if (!head?.parentElement || !table) return
    const { template, minWidth, fitting } = latest.current.layoutFor(config)
    const tracked = head.parentElement.querySelectorAll<HTMLElement>(TRACKED)
    if (dragging) {
      // Com `fit` a trilha é um `min()`/`calc()` longo em `cqw`, caro de resolver linha a linha: o cabeçalho resolve uma
      // vez e as linhas (mesma largura, recuo e espaço) recebem o resultado em px.
      head.style.setProperty('grid-template-columns', template)
      const resolved = fitting ? getComputedStyle(head).gridTemplateColumns : ''
      const rowTemplate = /^[\d.]+px( [\d.]+px)*$/.test(resolved) ? resolved : template
      tracked.forEach((el) => {
        if (el !== head) el.style.setProperty('grid-template-columns', rowTemplate)
        if (minWidth) el.style.setProperty('min-width', minWidth)
      })
      return
    }
    table.style.setProperty('--bt-table-columns', template)
    table.style.setProperty('--bt-table-columns-compact', template)
    if (minWidth) table.style.setProperty('--bt-table-min-width', minWidth)
    tracked.forEach((el) => {
      el.style.removeProperty('grid-template-columns')
      el.style.removeProperty('min-width')
    })
  }
  const schedulePaint = () => {
    const state = resize.current
    if (!state || !state.moved || state.frame) return
    state.frame = requestAnimationFrame(() => {
      state.frame = 0
      paint(resizeColumn(latest.current.view.config, state.key, state.width), true)
    })
  }
  function onResizePointerDown(event: PointerEvent<HTMLElement>, key: string, width: number) {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    const handle = event.currentTarget
    const pointerId = event.pointerId
    handle.setPointerCapture?.(pointerId)
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      finishResize(pointerId, false)
    }
    // Linha que a rolagem virtual monta no meio do arraste nasce na largura antiga: pede outro quadro.
    const mounted = new MutationObserver(schedulePaint)
    const area = headRef.current?.parentElement
    if (area) mounted.observe(area, { childList: true })
    window.addEventListener('keydown', esc, true)
    document.documentElement.classList.add('bt-resizing')
    handle.dataset.active = ''
    const done = () => { window.removeEventListener('keydown', esc, true); mounted.disconnect(); document.documentElement.classList.remove('bt-resizing'); delete handle.dataset.active }
    const startWidth = drawnWidth(key, width)
    const solve = fitSolver(key)
    const from = solve ? width : startWidth
    resize.current = { key, pointerId, startX: event.clientX, startWidth, from, width: from, solve, frame: 0, moved: false, handle, done }
  }
  function onResizePointerMove(event: PointerEvent<HTMLElement>) {
    const state = resize.current
    if (!state || state.pointerId !== event.pointerId) return
    const drawn = state.startWidth + event.clientX - state.startX
    state.width = drawn === state.startWidth ? state.from : Math.round(Math.min(Math.max(state.solve ? state.solve(drawn) : drawn, MIN_COLUMN_WIDTH), MAX_COLUMN_WIDTH))
    state.moved = true
    schedulePaint()
  }
  function finishResize(pointerId: number, commit: boolean) {
    const state = resize.current
    if (!state || state.pointerId !== pointerId) return
    resize.current = null
    cancelAnimationFrame(state.frame)
    state.done()
    if (state.handle.hasPointerCapture?.(pointerId)) state.handle.releasePointerCapture(pointerId)
    suppressClick.current = true
    window.setTimeout(() => { suppressClick.current = false }, 0)
    const config = latest.current.view.config
    const changed = commit && state.width !== state.from
    // As variáveis ficam iguais ao que o React vai renderizar (a largura nova ou, sem mudança, a da visão atual) e o
    // estilo em linha sai: todas as linhas voltam a ler a variável.
    paint(changed ? resizeColumn(config, state.key, state.width) : config, false)
    if (changed) update((current) => resizeColumn(current, state.key, state.width))
  }
  const onResizePointerUp = (event: PointerEvent<HTMLElement>) => finishResize(event.pointerId, true)
  function onResizeKeyDown(event: KeyboardEvent<HTMLElement>, key: string, width: number) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    event.stopPropagation()
    const drawn = drawnWidth(key, width) + (event.key === 'ArrowRight' ? RESIZE_STEP : -RESIZE_STEP)
    const next = fitSolver(key)?.(drawn) ?? drawn
    update((config) => resizeColumn(config, key, next))
  }
  function onCellKeyDown(event: KeyboardEvent<HTMLElement>, key: string) {
    if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') || key === first) return
    event.preventDefault()
    moveBy(key, event.key === 'ArrowRight' ? 1 : -1)
  }

  const groupFields = view.groupable && quick ? groupableFields(quick.fields) : []
  const current = view.config.group
  const groupMenu = (key: string) => {
    const field = groupFields.find((f) => f.key === key)
    if (!field) return undefined
    const date = field.kind === 'date'
    const active: ColumnGroupBy | null = current?.key !== key ? null : date ? current.by ?? 'month' : 'value'
    return { date, active, onChange: (next: ColumnGroupBy | null) => update((config) => setGroup(config, next === null ? null : next === 'value' ? { key } : { key, by: next })) }
  }

  return (
    <>
    <div ref={headRef} className="bt-table__head" role="row">
      {lead}
      {placed.map(({ column, width, label, pin, pinned }, index) => {
        const sorted = sort?.key === column.key ? sort.dir : null
        const movable = column.key !== first
        return (
          <span
            key={column.key}
            data-col={column.key}
            role="columnheader"
            aria-sort={column.sortable ? (sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none') : undefined}
            aria-label={movable ? `${label}. Alt e setas movem a coluna.` : undefined}
            className={[cellClass(column, index), 'bt-table__headcell', movable && 'bt-table__headcell--movable', dropAt?.key === column.key && (dropAt.after ? 'is-drop-after' : 'is-drop-before')].filter(Boolean).join(' ')}
            style={pinStyle(pin)}
            draggable={movable || undefined}
            onDragStart={movable ? (event) => onCellDragStart(event, column.key) : undefined}
            onDragOver={(event) => onCellDragOver(event, column.key)}
            onDragLeave={(event) => { if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return; setDropAt((d) => (d?.key === column.key ? null : d)) }}
            onDrop={(event) => onCellDrop(event, index)}
            onDragEnd={() => setDropAt(null)}
            onKeyDown={(event) => onCellKeyDown(event, column.key)}
          >
            <ColumnMenu
              label={label}
              columnKey={column.key}
              sortable={Boolean(column.sortable)}
              sortIcon={sorted ? <span className={['bt-colhead__sort', sorted === 'desc' && 'is-desc'].filter(Boolean).join(' ')} aria-hidden="true">{icons.up}</span> : null}
              filterable={Boolean(quick?.fields.some((f) => f.key === column.key && !f.advancedOnly))}
              filtered={Boolean(quick?.filtered?.includes(column.key))}
              canHide={placed.length > 1}
              suppressClick={() => suppressClick.current}
              onSort={(descending) => update((config) => sortBy(config, column.key, descending ? 'desc' : 'asc'))}
              onFilter={() => setFilterAt(column.key)}
              onClearFilter={() => quick?.onChange(column.key, null)}
              onHide={() => update((config) => toggleColumn(config, defs, column.key))}
              pinned={pinned}
              onTogglePin={view.pinnable ? () => togglePin(column.key, label, pinned) : undefined}
              canPin={pinned || width <= pinRoom}
              group={groupMenu(column.key)}
            />
            <span
              className="bt-table__resize"
              role="separator"
              aria-orientation="vertical"
              aria-label={`Largura de ${label}`}
              aria-valuenow={width}
              aria-valuemin={90}
              aria-valuemax={1200}
              tabIndex={0}
              onPointerDown={(event) => onResizePointerDown(event, column.key, width)}
              onPointerMove={onResizePointerMove}
              onPointerUp={onResizePointerUp}
              onPointerCancel={onResizePointerUp}
              onLostPointerCapture={onResizePointerUp}
              onDoubleClick={() => update((config) => resizeColumn(config, column.key, null))}
              onKeyDown={(event) => onResizeKeyDown(event, column.key, width)}
            />
          </span>
        )
      })}
      {chevron ? <span aria-hidden="true" /> : null}
    </div>
    <span className="bt-table__live" aria-live="polite">{message}</span>
    {quick && filterField && filterAnchor ? (
      <ColumnFilter anchor={filterAnchor} field={filterField} value={quick.value[filterField.key]} search={quick.search} onChange={(condition) => quick.onChange(filterField.key, condition)} onClose={closeFilter} />
    ) : null}
    </>
  )
}

/** Título e identificador para a primeira coluna: título em uma linha, apoio em 11px. */
export function TableTitle({ title, meta }: { title: ReactNode; meta?: ReactNode }) {
  return (
    <span className="bt-table__title">
      <strong>{title}</strong>
      {meta != null ? <span>{meta}</span> : null}
    </span>
  )
}
