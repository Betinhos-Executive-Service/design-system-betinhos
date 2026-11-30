import { useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useQueryBandeira, useQueryTexto } from './nav/queryState'
import { BarChart3, BellRing, Check, ChevronRight, CircleCheck, ClipboardList, Clock, Copy, EllipsisVertical, Eye, FileText, FolderKanban, Home, Inbox, LayoutDashboard, Lightbulb, ListChecks, Pencil, Plus, PlugZap, Receipt, RefreshCw, RotateCcw, SearchX, Settings, Signature, Trash2, TriangleAlert, Truck, Users, X } from 'lucide-react'
import {
  Alert, AlertCard, AppShell, Avatar, BlackBoxTimeline, BottomNav, Breadcrumb, Button, DayStrip, DeltaBadge, Checkbox, ChoiceGroup, Cluster, DateTile, Dialog, Drawer, EmptyState, Field, Grid, Input, Menu, MetricCard, ModuleNav, type ModuleNavItem, PageHeader, PageToolbar, Pagination, Progress, ProgressRing, Radio, SearchBox, SegmentedControl, Select, Sheet, Skeleton, Spinner, Stack, StatCard, StatusBadge, Surface, Switch, Table, TableTitle, Tabs, Textarea, ToastProvider, Tooltip, Upload, ViewBar,
  TableGroups, groupRows, createMemoryViewStore, defaultConfig, type ColumnCatalog, type ColumnCatalogEntry, filterOptions, matchesFilters, useTableFilters, type FilterField, type FilterOption, serializeConfig, selectionMenuActions, type SelectionAction, tableViewColumns, toggleColumn, useShellHeader, useTableView, useToast, type TableColumn, type TableCellStatus, type ViewConfig, type RowGroup, type AlertTone, type BlackBox, type DayStripDay, type ButtonSize, type ButtonVariant, type ControlSize, type SelectOption, type StatusTone, type UploadFile,
} from '@betinhos/ui'
import { PageLayout } from './PageLayout'

const CLIENTES: SelectOption[] = ['Cliente Alfa', 'Cliente Beta', 'Cliente Gama', 'Cliente Delta'].map((label) => ({ value: label, label }))
const VEICULOS: SelectOption[] = [
  { value: 'v1', label: 'Corolla · ABC1D23', group: 'Sedan' },
  { value: 'v2', label: 'Civic · EFG4H56', group: 'Sedan' },
  { value: 'v3', label: 'SW4 · IJK7L89', group: 'SUV' },
  { value: 'v4', label: 'Commander · MNO1P23', group: 'SUV' },
  { value: 'v5', label: 'Sprinter · QRS4T56', group: 'Van' },
]
const STATUS: SelectOption[] = ['Aberto', 'Em andamento', 'Concluído', 'Cancelado'].map((label) => ({ value: label, label, disabled: label === 'Cancelado' }))
const MOTORISTAS: SelectOption[] = ['André Luís', 'Bruno Araújo', 'Cláudio Ferraz', 'Érica Nunes', 'João Conceição', 'Márcio Sá', 'Patrícia Gusmão', 'Sérgio Antônio'].map((label) => ({ value: label, label }))
const PESSOAS: SelectOption[] = [
  { value: 'p1', label: 'Marina Lopes', subtitle: 'Cliente Alfa', search: 'mari' },
  { value: 'p2', label: 'Carlos Prado', subtitle: 'Cliente Beta' },
  { value: 'p3', label: 'Ana Ribeiro', subtitle: 'Cliente Gama' },
  { value: 'p4', label: 'João Araújo', subtitle: 'Cliente Alfa' },
  { value: 'p5', label: 'Renata Sá', subtitle: 'Cliente Delta' },
]

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'action', 'ghost', 'danger']
const SIZES: ButtonSize[] = ['compact', 'default', 'touch']
const CONTROLS = ['Input', 'Textarea'] as const
/** Componentes do Design System que ainda não são React; entram aqui conforme forem revisados. */
const PENDING: string[] = []

type Ocorrencia = { id: string; titulo: string; local: string; cliente: string; responsavel: string; prazo: string; status: StatusTone; statusLabel: string; gravidade: 'success' | 'warning' | 'danger'; gravidadeLabel: string }
const OCORRENCIAS: Ocorrencia[] = [
  { id: 'OC-0412', titulo: 'Atraso na apresentação do motorista', local: 'Aeroporto de Guarulhos', cliente: 'Cliente Alfa', responsavel: 'Marina Lopes', prazo: '2026-09-28', status: 'danger', statusLabel: 'Atrasado', gravidade: 'danger', gravidadeLabel: 'Gravidade crítica' },
  { id: 'OC-0409', titulo: 'Veículo diferente do confirmado', local: 'São José dos Campos', cliente: 'Cliente Delta', responsavel: 'Carlos Prado', prazo: '2026-10-06', status: 'info', statusLabel: 'Em andamento', gravidade: 'warning', gravidadeLabel: 'Gravidade média' },
  { id: 'OC-0403', titulo: 'Voucher enviado sem telefone do passageiro', local: 'Congonhas', cliente: 'Cliente Beta', responsavel: 'Ana Ribeiro', prazo: '2026-10-12', status: 'success', statusLabel: 'Concluído', gravidade: 'success', gravidadeLabel: 'Gravidade baixa' },
]
const dataBR = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR')

function Section({ name, summary, children }: { name: string; summary: string; children: ReactNode }) {
  return (
    <section className="surface showcase" aria-labelledby={`showcase-${name}`}>
      <header>
        <h2 id={`showcase-${name}`} className="showcase__title">{name}</h2>
        <p className="showcase__summary">{summary}</p>
      </header>
      {children}
    </section>
  )
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (value: T) => void }) {
  return (
    <label className="showcase__control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="showcase__toggle">
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  )
}

function ButtonShowcase() {
  const [variant, setVariant] = useState<ButtonVariant>('primary')
  const [size, setSize] = useState<ButtonSize>('default')
  const [label, setLabel] = useState('Registrar ocorrência')
  const [icon, setIcon] = useState(true)
  const [iconEnd, setIconEnd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [fullWidth, setFullWidth] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(0)

  const save = () => {
    setSaving(true)
    setTimeout(() => { setSaving(false); setSaved((count) => count + 1) }, 1400)
  }

  return (
    <Section name="Button" summary="Botão de ação com cinco variantes, três alturas, ícones, carregamento e largura total.">
      <div className="showcase__stage">
        <Button
          variant={variant}
          size={size}
          loading={loading}
          disabled={disabled}
          fullWidth={fullWidth}
          icon={icon ? <Plus size={16} /> : undefined}
          iconEnd={iconEnd ? <ChevronRight size={14} /> : undefined}
          aria-label={label ? undefined : 'Adicionar'}
        >
          {label || undefined}
        </Button>
      </div>
      <Cluster gap="4">
        <Choice label="variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <Choice label="size" value={size} options={SIZES} onChange={setSize} />
        <label className="showcase__control">
          <span>children</span>
          <input type="text" value={label} placeholder="vazio = só ícone" onChange={(event) => setLabel(event.target.value)} />
        </label>
        <Toggle label="icon" value={icon} onChange={setIcon} />
        <Toggle label="iconEnd" value={iconEnd} onChange={setIconEnd} />
        <Toggle label="loading" value={loading} onChange={setLoading} />
        <Toggle label="disabled" value={disabled} onChange={setDisabled} />
        <Toggle label="fullWidth" value={fullWidth} onChange={setFullWidth} />
      </Cluster>

      <p className="showcase__label">Variantes</p>
      <Cluster gap="3">
        <Button icon={<Plus size={16} />}>Registrar ocorrência</Button>
        <Button variant="secondary">Exportar lista</Button>
        <Button variant="action" size="compact" icon={<Plus size={14} />}>Adicionar nota</Button>
        <Button variant="ghost" iconEnd={<ChevronRight size={14} />}>Ver ocorrência</Button>
        <Button variant="danger">Excluir opção</Button>
        <Button variant="secondary" icon={<X size={16} />} aria-label="Fechar painel" />
      </Cluster>

      <p className="showcase__label">Maiúsculas acentuadas (o acento não pode ser cortado)</p>
      <Cluster gap="3">
        <Button variant="secondary">Últimos 7 dias</Button>
        <Button variant="secondary" size="compact">Ônibus</Button>
        <Button variant="secondary" size="touch">Édito</Button>
      </Cluster>

      <p className="showcase__label">Em uso: clique para salvar</p>
      <Cluster gap="3">
        <Button loading={saving} onClick={save}>{saving ? 'Salvando' : 'Salvar alterações'}</Button>
        <span className="showcase__summary" role="status">{saved ? `Alterações salvas ${saved} ${saved > 1 ? 'vezes' : 'vez'}.` : ''}</span>
      </Cluster>
    </Section>
  )
}

function FieldShowcase() {
  const [control, setControl] = useState<(typeof CONTROLS)[number]>('Input')
  const [size, setSize] = useState<ControlSize>('default')
  const [label, setLabel] = useState('Cliente')
  const [hint, setHint] = useState(true)
  const [error, setError] = useState(false)
  const [required, setRequired] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const [affix, setAffix] = useState(false)

  const [form, setForm] = useState({ titulo: '', gravidade: '', valor: '', descricao: '' })
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)
  const missing = { titulo: !form.titulo.trim(), gravidade: !form.gravidade }
  const update = (key: keyof typeof form) => (event: { target: { value: string } }) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setSaved(false)
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    setSaved(!missing.titulo && !missing.gravidade)
  }

  return (
    <Section name="Field" summary="Rótulo, controle, ajuda e erro ligados por id. Controles: Input e Textarea.">
      <div className="showcase__stage showcase__stage--form">
        <Field
          label={label || 'Rótulo'}
          hint={hint ? 'Como aparece no contrato.' : undefined}
          error={error ? 'Informe o cliente para salvar a ocorrência.' : undefined}
          required={required}
          disabled={disabled}
        >
          {control === 'Input' ? <Input size={size} placeholder="Ex.: Cliente Alfa" prefix={affix ? 'R$' : undefined} suffix={affix ? 'km' : undefined} /> : null}
          {control === 'Textarea' ? <Textarea placeholder="Descreva o que aconteceu" /> : null}
        </Field>
      </div>
      <Cluster gap="4">
        <Choice label="controle" value={control} options={[...CONTROLS]} onChange={setControl} />
        <Choice label="size" value={size} options={SIZES} onChange={setSize} />
        <label className="showcase__control">
          <span>label</span>
          <input type="text" value={label} onChange={(event) => setLabel(event.target.value)} />
        </label>
        <Toggle label="hint" value={hint} onChange={setHint} />
        <Toggle label="error" value={error} onChange={setError} />
        <Toggle label="required" value={required} onChange={setRequired} />
        <Toggle label="disabled" value={disabled} onChange={setDisabled} />
        <Toggle label="prefix / suffix" value={affix} onChange={setAffix} />
      </Cluster>

      <p className="showcase__label">Em uso: envie vazio para ver a validação</p>
      <form onSubmit={submit} noValidate>
        <Stack gap="3">
          <Grid gap="3" min={220}>
            <Field label="Título" required error={submitted && missing.titulo ? 'Informe um título para a ocorrência.' : undefined}>
              <Input value={form.titulo} onChange={update('titulo')} placeholder="Ex.: Atraso na apresentação" />
            </Field>
            <Field label="Cliente" required error={submitted && missing.gravidade ? 'Informe o cliente.' : undefined}>
              <Input value={form.gravidade} onChange={update('gravidade')} placeholder="Ex.: Cliente Alfa" />
            </Field>
            <Field label="Valor do reembolso" hint="Opcional.">
              <Input value={form.valor} onChange={update('valor')} inputMode="decimal" prefix="R$" placeholder="0,00" />
            </Field>
          </Grid>
          <Field label="Descrição" hint="O que aconteceu, em poucas linhas.">
            <Textarea value={form.descricao} onChange={update('descricao')} />
          </Field>
          <Cluster gap="3">
            <Button type="submit">Registrar ocorrência</Button>
            <span className="showcase__summary" role="status">{saved ? 'Ocorrência registrada.' : ''}</span>
          </Cluster>
        </Stack>
      </form>
    </Section>
  )
}

function SelectShowcase() {
  const [motorista, setMotorista] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>('Aberto')
  const [solicitante, setSolicitante] = useState<string | null>(null)
  const [passageiros, setPassageiros] = useState<string[]>(['p1', 'p4'])
  const [remoto, setRemoto] = useState<string | null>(null)
  const [found, setFound] = useState<SelectOption[]>([])
  const [loading, setLoading] = useState(false)
  const [bloqueado] = useState<string | null>('Cliente Alfa')
  const [veiculo, setVeiculo] = useState<string | null>(null)
  const [centros, setCentros] = useState<SelectOption[]>(['Operação', 'Comercial', 'Frota'].map((label) => ({ value: label, label })))
  const [centro, setCentro] = useState<string | null>(null)
  const [compacto, setCompacto] = useState<string | null>(null)

  // Simula a busca no Dataverse: responde depois de 600 ms, como o seletor de passageiros do Formulário Geral.
  const search = (query: string) => {
    setLoading(true)
    setTimeout(() => { setFound(filterOptions(PESSOAS, query)); setLoading(false) }, 600)
  }

  return (
    <Section name="Select" summary="Um componente, nove usos: com busca, sem busca, pessoa com subtítulo, múltiplo, busca remota, agrupado, criável, compacto e desabilitado.">
      <Grid gap="4" min={240}>
        <Field label="Motorista" hint="Com busca: ignora acento e caixa.">
          <Select options={MOTORISTAS} value={motorista} onChange={setMotorista} />
        </Field>
        <Field label="Status" required hint="Sem busca; obrigatório não mostra o limpar.">
          <Select options={STATUS} searchable={false} value={status} onChange={setStatus} />
        </Field>
        <Field label="Solicitante" hint="Opção com subtítulo; a busca também acha pelo cliente.">
          <Select options={PESSOAS} placeholder="Selecionar solicitante" value={solicitante} onChange={setSolicitante} />
        </Field>
        <Field label="Passageiros" hint="Múltiplo: o painel fica aberto e o gatilho mostra +N.">
          <Select multiple options={PESSOAS} placeholder="Selecione passageiros" value={passageiros} onChange={setPassageiros} />
        </Field>
        <Field label="Passageiro (busca remota)" hint="As opções chegam de fora, com estado de carregamento.">
          <Select options={found} loading={loading} loadingText="Pesquisando passageiros…" emptyText="Nenhum passageiro encontrado." onSearchChange={search} placeholder="Selecionar passageiro" value={remoto} onChange={setRemoto} />
        </Field>
        <Field label="Veículo" hint="Opções agrupadas por categoria.">
          <Select options={VEICULOS} value={veiculo} onChange={setVeiculo} />
        </Field>
        <Field label="Centro de custo" hint="Criável: digite um nome novo e escolha “Adicionar”.">
          <Select options={centros} value={centro} onChange={setCentro} onCreate={(label) => { setCentros((list) => [...list, { value: label, label }]); setCentro(label) }} />
        </Field>
        <Field label="Tamanho compacto" hint="32px, para filtros e áreas densas.">
          <Select size="compact" options={CLIENTES} value={compacto} onChange={setCompacto} />
        </Field>
        <Field label="Cliente" disabled hint="Desabilitado.">
          <Select options={CLIENTES} value={bloqueado} onChange={() => {}} />
        </Field>
      </Grid>
    </Section>
  )
}

function SearchBoxShowcase() {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<SelectOption[] | null>(null)
  const [compact, setCompact] = useState('')

  // Simula a busca no Dataverse: só roda depois da pausa de digitação.
  const search = (text: string) => {
    if (!text.trim()) { setResults(null); return }
    setSearching(true)
    setTimeout(() => { setResults(filterOptions([...MOTORISTAS, ...PESSOAS], text)); setSearching(false) }, 500)
  }

  return (
    <Section name="SearchBox" summary="Busca de página: lupa, campo, limpar e espera de digitação antes de buscar.">
      <Stack gap="3">
        <SearchBox value={query} onChange={setQuery} onSearch={search} loading={searching} placeholder="Buscar por nome, cliente ou motorista" aria-label="Buscar pessoas" />
        <p className="showcase__summary" role="status">
          {searching ? 'Buscando…' : results === null ? 'Digite para buscar; a busca dispara 250 ms depois da última tecla. Esc limpa.' : results.length ? `${results.length} resultado(s): ${results.map((item) => item.label).join(', ')}` : 'Nenhum resultado encontrado para estes termos.'}
        </p>
        <p className="showcase__label">Compacto, para filtros</p>
        <div style={{ maxWidth: 320 }}>
          <SearchBox size="compact" value={compact} onChange={setCompact} placeholder="Filtrar lista" aria-label="Filtrar lista" />
        </div>
      </Stack>
    </Section>
  )
}

const TONES: StatusTone[] = ['neutral', 'info', 'success', 'warning', 'danger']

function StatusBadgeShowcase() {
  const [tone, setTone] = useState<StatusTone>('info')
  const [label, setLabel] = useState('Em andamento')
  const [dot, setDot] = useState(false)
  const [icon, setIcon] = useState(false)
  const icons: Record<StatusTone, ReactNode> = { neutral: null, info: <Clock />, success: <Check />, warning: <Clock />, danger: <TriangleAlert /> }

  return (
    <Section name="StatusBadge" summary="Pílula de status com cinco tons; cada tom é um par de tokens, texto forte sobre fundo suave.">
      <div className="showcase__stage">
        <StatusBadge tone={tone} dot={dot} icon={icon ? icons[tone] : undefined}>{label || 'Status'}</StatusBadge>
      </div>
      <Cluster gap="4">
        <Choice label="tone" value={tone} options={TONES} onChange={setTone} />
        <label className="showcase__control">
          <span>children</span>
          <input type="text" value={label} onChange={(event) => setLabel(event.target.value)} />
        </label>
        <Toggle label="dot" value={dot} onChange={setDot} />
        <Toggle label="icon" value={icon} onChange={setIcon} />
      </Cluster>
      <p className="showcase__label">Os cinco estados do sistema</p>
      <Cluster gap="2">
        <StatusBadge>Rascunho</StatusBadge>
        <StatusBadge tone="info">Aberto</StatusBadge>
        <StatusBadge tone="success">Concluído</StatusBadge>
        <StatusBadge tone="warning">Em análise</StatusBadge>
        <StatusBadge tone="danger">Atrasado</StatusBadge>
      </Cluster>
      <p className="showcase__label">Com segundo sinal: ponto ou ícone</p>
      <Cluster gap="2">
        <StatusBadge tone="success" dot>Conectado</StatusBadge>
        <StatusBadge tone="warning" dot>Pendente</StatusBadge>
        <StatusBadge tone="danger" icon={<TriangleAlert />}>Atrasado</StatusBadge>
        <StatusBadge tone="success" icon={<Check />}>Confirmado</StatusBadge>
        <StatusBadge tone="info" icon={<Clock />}>Aguardando validação</StatusBadge>
      </Cluster>
    </Section>
  )
}

function EmptyStateShowcase() {
  // Os estados de navegação da galeria (aba, visão, gaveta, diálogo…) vivem na URL (`#/components?drawer=1&aba=acoes`).
  const [semFiltro, setSemFiltro] = useQueryBandeira('vazio')
  const filtered = !semFiltro
  const setFiltered = (value: boolean) => setSemFiltro(!value)
  return (
    <Section name="EmptyState" summary="Estado vazio ou de erro: ícone, título, explicação curta e a ação que leva ao próximo passo.">
      <Grid gap="4" min={300}>
        <div className="surface">
          {filtered
            ? <EmptyState icon={<Inbox />} title="Nenhuma ocorrência encontrada para estes filtros." action={<Button variant="secondary" onClick={() => setFiltered(false)}>Limpar filtros</Button>}>Ajuste o período ou limpe os filtros para ver mais resultados.</EmptyState>
            : <EmptyState icon={<Inbox />} title="Nenhuma ocorrência registrada ainda." action={<Button icon={<Plus size={16} />} onClick={() => setFiltered(true)}>Registrar ocorrência</Button>}>A primeira ocorrência aparece aqui assim que for registrada.</EmptyState>}
        </div>
        <div className="surface">
          <EmptyState tone="danger" icon={<PlugZap />} title="Dataverse sem resposta." action={<Button variant="secondary">Tentar de novo</Button>}>Verifique a conexão e tente de novo. Se continuar, avise a TI.</EmptyState>
        </div>
      </Grid>
      <p className="showcase__label">Alinhado à esquerda (páginas do shell) e compacto (blocos pequenos)</p>
      <Grid gap="4" min={300}>
        <div className="surface">
          <EmptyState align="start" icon={<SearchX />} title="Este endereço não corresponde a nenhuma tela">Escolha uma tela no menu.</EmptyState>
        </div>
        <div className="surface">
          <EmptyState compact icon={<Inbox />} title="Sem notas nesta ocorrência.">Adicione a primeira pelo botão acima.</EmptyState>
        </div>
      </Grid>
    </Section>
  )
}

function SegmentedShowcase() {
  const [periodo, setPeriodo] = useQueryTexto('periodo', 'semana')
  const [modo, setModo] = useQueryTexto('modo', 'timeline')
  return (
    <Section name="SegmentedControl" summary="Seletor de opções mutuamente exclusivas (2 a 5), item ativo em navy; setas trocam a opção.">
      <Cluster gap="4">
        <SegmentedControl aria-label="Período" value={periodo} onChange={setPeriodo} options={[{ value: 'hoje', label: 'Hoje' }, { value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mês' }, { value: 'todas', label: 'Todas' }]} />
        <SegmentedControl aria-label="Modo de exibição" size="compact" value={modo} onChange={setModo} options={[{ value: 'timeline', label: 'Linha do tempo' }, { value: 'motorista', label: 'Por motorista' }, { value: 'mapa', label: 'Mapa', disabled: true }]} />
      </Cluster>
      <p className="showcase__summary" role="status">Período: {periodo} · Modo: {modo}</p>
      <div style={{ maxWidth: 420 }}>
        <SegmentedControl aria-label="Período em largura total" fullWidth value={periodo} onChange={setPeriodo} options={[{ value: 'hoje', label: 'Hoje' }, { value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mês' }]} />
      </div>
    </Section>
  )
}

function SurfaceShowcase() {
  return (
    <Section name="Surface" summary="O card base: branco, borda, raio de 12px e sombra baixa, com cabeçalho opcional.">
      <Grid gap="4" min={280}>
        <Surface eyebrow="Prioridade" title="Próximas ações" action={<Button variant="ghost" size="compact" iconEnd={<ChevronRight size={14} />}>Ver todas</Button>}>
          <p className="showcase__summary" style={{ margin: 0 }}>Três ações vencem até sexta-feira. A mais antiga está atrasada há dois dias.</p>
        </Surface>
        <Surface compact title="Compacto">
          <p className="showcase__summary" style={{ margin: 0 }}>Padding menor, para blocos densos.</p>
        </Surface>
        <Surface flush title="Sem padding (flush)">
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {['Listas e tabelas encostam na borda', 'Cada item com seu próprio padding'].map((item) => <li key={item} style={{ padding: '10px 16px', borderTop: '1px solid var(--bt-color-border)', fontSize: 13 }}>{item}</li>)}
          </ul>
        </Surface>
      </Grid>
    </Section>
  )
}

/** Registra o botão de atualizar no cabeçalho do celular enquanto estiver montado. */
function MobileRefresh() {
  const toast = useToast()
  const actions = useMemo(() => (
    <Button variant="secondary" icon={<RefreshCw size={18} />} aria-label="Atualizar" onClick={() => toast({ tone: 'info', message: 'Lista atualizada.' })} />
  ), [toast])
  useShellHeader({ actions })
  return null
}

function PageHeaderShowcase() {
  const [view, setView] = useQueryTexto('visao', 'lista')
  const [query, setQuery] = useState('')
  const [mobile, setMobile] = useState(false)
  return (
    <Section name="PageHeader e PageToolbar" summary="Topo de toda tela React: cabeçalho com slots, barra de filtros ou utilitária e ações no cabeçalho do celular. Nenhuma tela cria CSS próprio de header.">
      <p className="showcase__label">Simples: eyebrow, título, descrição e duas ações</p>
      <div className="showcase__stage showcase__stage--form" style={{ maxWidth: 'none' }}>
        <PageHeader eyebrow="Qualidade" title="Gestão de ocorrências" description="Registre, acompanhe e encerre as ocorrências da operação." actions={<><Button variant="secondary">Exportar lista</Button><Button icon={<Plus size={16} />}>Registrar ocorrência</Button></>} />
      </div>
      <p className="showcase__label">Detalhe: caminho, meta ao lado do título e KPIs abaixo</p>
      <div className="showcase__stage showcase__stage--form" style={{ maxWidth: 'none' }}>
        <PageHeader
          breadcrumb={<Breadcrumb items={[{ label: 'Financeiro', href: '#/componentes' }, { label: 'Pagantes', href: '#/componentes' }, { label: 'Lote 0187' }]} />}
          title="Lote 0187"
          meta={<><span>12 serviços</span><StatusBadge tone="warning" dot>Não balanceado</StatusBadge></>}
          actions={<><Button variant="secondary">Fechar</Button><Button>Gerar pagantes</Button></>}
        >
          <Grid min={180}>
            <MetricCard label="Total do lote" value="R$ 18.420,00" />
            <MetricCard tone="warning" label="Diferença" value="R$ 340,00" />
          </Grid>
        </PageHeader>
      </div>
      <p className="showcase__label">PageToolbar: filtros (quebra no celular) e utilitária (some no celular)</p>
      <div className="showcase__stage showcase__stage--form" style={{ maxWidth: 'none' }}>
        <Stack gap="3">
          <PageToolbar
            variant="utility"
            start={<StatusBadge tone="info" dot>Ambiente DEV</StatusBadge>}
            end={<><Button variant="secondary" size="compact">Limpar cache</Button><Button variant="secondary" size="compact" icon={<RefreshCw size={16} />}>Atualizar</Button></>}
          />
          <PageToolbar
            start={<><SearchBox size="compact" value={query} onChange={setQuery} placeholder="Buscar ocorrência" aria-label="Buscar ocorrência" /><SegmentedControl size="compact" aria-label="Modo de exibição" value={view} onChange={setView} options={[{ value: 'lista', label: 'Lista' }, { value: 'quadro', label: 'Quadro' }]} /></>}
            end={<Button variant="secondary" size="compact">Exportar</Button>}
          />
        </Stack>
      </div>
      <p className="showcase__label">Cabeçalho do celular (abaixo de 820 px)</p>
      <Switch label="Registrar atualizar no cabeçalho do celular" description={mobile ? 'Ligado: o botão aparece ao lado do título; ao desligar, o registro é limpo.' : 'Desligado: o cabeçalho mostra só o título.'} checked={mobile} onChange={(event) => setMobile(event.target.checked)} />
      {mobile ? <MobileRefresh /> : null}
    </Section>
  )
}

function StatCardShowcase() {
  const [loading, setLoading] = useState(false)
  const [aberto, setAberto] = useState('nenhum')
  const abrir = (rotulo: string) => () => setAberto(rotulo)
  return (
    <Section name="StatCard" summary="Card de KPI: rótulo, valor com selo de variação na mesma linha, frase de apoio ou barra de meta e sparkline na base. Com onOpen, o card inteiro abre o detalhe.">
      <p className="showcase__label">Dashboard: selo +/−/neutro, meta, s/dado, com e sem sparkline e drill-down</p>
      <Grid gap="3" min={150}>
        <StatCard label="Faturamento" value="R$ 2,00M" delta={<DeltaBadge trend="up">+78,1%</DeltaBadge>} hint="vs R$ 1,12M no ano anterior" trend={[3, 4, 3.6, 5, 4.8, 6, 7.2, 6.8, 8]} onOpen={abrir('Faturamento')} loading={loading} />
        <StatCard label="Serviços" value="1.284" delta={<DeltaBadge trend="down">−3,1%</DeltaBadge>} hint="vs 1.325 no mês anterior" trend={[8, 7.5, 8.2, 7, 7.4, 6.8, 7.1, 6.6, 6.9]} onOpen={abrir('Serviços')} loading={loading} />
        <StatCard label="Meta do mês" value="R$ 2,00M" delta={<DeltaBadge>62%</DeltaBadge>} progress={{ value: 62, label: 'Meta', valueLabel: 'R$ 3,20M' }} onOpen={abrir('Meta do mês')} loading={loading} />
        <StatCard label="Ticket médio" value="R$ 1.557" delta={<DeltaBadge trend="up">+4,2%</DeltaBadge>} hint="vs R$ 1.494 no mês anterior" loading={loading} />
        <StatCard label="CP pendente" tone="warning" value="R$ 48,3k" delta={<DeltaBadge trend="down" tone="positive">−12,0%</DeltaBadge>} hint="vs R$ 54,9k no mês anterior" trend={[9, 8.4, 8.8, 7.6, 7, 7.3, 6.2, 6, 5.4]} onOpen={abrir('CP pendente')} loading={loading} />
        <StatCard label="Inadimplência" value={null} hint="Contas a receber não respondeu" loading={loading} />
      </Grid>
      <p className="showcase__label">Dashboard moderno: selo no canto (deltaPlacement="top"), sparkline com área em gradiente e anel de progresso</p>
      <Grid gap="3" min={200}>
        <StatCard label="Faturamento" value="R$ 2,00M" delta={<DeltaBadge trend="up">+77,7%</DeltaBadge>} deltaPlacement="top" hint="vs R$ 1,13M no ano anterior" trend={[3, 4, 3.6, 5, 4.8, 6, 7.2, 6.8, 8]} loading={loading} />
        <StatCard label="Serviços" tone="success" value="2.668" delta={<DeltaBadge trend="up">+177,6%</DeltaBadge>} deltaPlacement="top" hint="vs 961 no ano anterior" trend={[3, 3.4, 3.2, 4.4, 4, 5, 4.6, 5.4, 5.2]} loading={loading} />
        <StatCard label="Ticket médio" tone="danger" value="R$ 1.397" delta={<DeltaBadge trend="down">−3,2%</DeltaBadge>} deltaPlacement="top" hint="vs R$ 1,4k no ano anterior" trend={[7, 5.6, 7.4, 6, 6.6, 5.4, 6, 5, 5.4]} loading={loading} />
        <StatCard label="Sem área" value="R$ 1,00M" delta={<DeltaBadge trend="up">+4,2%</DeltaBadge>} deltaPlacement="top" hint="trendArea={false}" trend={[3, 4, 3.6, 5, 4.8, 6]} trendArea={false} loading={loading} />
      </Grid>
      <Cluster gap="4">
        <Surface>
          <Cluster gap="3">
            <ProgressRing value={0.12} tone="warn" label="12%" caption="recebido" />
            <ProgressRing value={0.86} tone="ok" size={96} label="86%" />
            <ProgressRing value={0.4} size={96} label="40%" />
            <ProgressRing value={0.2} tone="danger" size={96} label="20%" />
          </Cluster>
        </Surface>
      </Cluster>
      <p className="showcase__label">Com ícone (Treinamentos, Frota, Documentos)</p>
      <Grid gap="3" min={180}>
        <StatCard icon={<Users />} label="Participantes" value="20" hint="Motoristas ativos" loading={loading} />
        <StatCard icon={<Eye />} label="Abriram" value="12 de 20" hint="60% abriram no app" loading={loading} />
        <StatCard icon={<Signature />} label="Assinaram" value="9 de 20" hint="11 sem assinar" loading={loading} />
        <StatCard icon={<CircleCheck />} tone="success" label="Concluíram" value="8 de 20" progress={{ value: 8, max: 20, label: 'Concluídos' }} loading={loading} />
      </Grid>
      <Cluster gap="3">
        <Toggle label="loading" value={loading} onChange={setLoading} />
        <span className="showcase__summary" aria-live="polite">Último detalhe aberto: {aberto}</span>
      </Cluster>
    </Section>
  )
}

function AlertCardShowcase() {
  const [aberto, setAberto] = useState('nenhum')
  return (
    <Section name="AlertCard" summary="Alerta numa fileira: número no tom, rótulo e selo de status com ícone. O chevron só aparece com detalhe.">
      <Grid gap="3" min={220}>
        <AlertCard value="12" label="Serviços sem motorista" status="Resolver hoje" tone="danger" onOpen={() => setAberto('Serviços sem motorista')} />
        <AlertCard value="4" label="Vouchers sem telefone" status="Atenção" tone="warning" onOpen={() => setAberto('Vouchers sem telefone')} />
        <AlertCard value="0" label="Preventivas vencidas" status="Em dia" tone="success" />
        <AlertCard value="s/dado" label="Multas a indicar" status="s/dado" tone="neutral" />
      </Grid>
      <span className="showcase__summary" aria-live="polite">Último detalhe aberto: {aberto}</span>
    </Section>
  )
}

function MetricCardShowcase() {
  const [loading, setLoading] = useState(false)
  return (
    <Section name="MetricCard" summary="Obsoleto desde a 3.1.0: use StatCard com icon e tone. Continua funcionando até uma major futura.">
      <Grid gap="3" min={200}>
        <MetricCard tone="info" icon={<Inbox />} label="Ocorrências abertas" value="128" hint="Últimos 30 dias" loading={loading} />
        <MetricCard tone="danger" icon={<TriangleAlert />} label="Ações atrasadas" value="7" hint="3 críticas" loading={loading} />
        <MetricCard tone="warning" icon={<Clock />} label="Vencem esta semana" value="14" hint="Até 09/10/2026" loading={loading} />
        <MetricCard tone="success" icon={<CircleCheck />} label="Concluídas" value="96" hint="75% do total" loading={loading} />
      </Grid>
      <Cluster gap="3"><Toggle label="loading" value={loading} onChange={setLoading} /></Cluster>
    </Section>
  )
}

function DateTileShowcase() {
  return (
    <Section name="DateTile" summary="Bloco de data em navy, dia grande e mês abaixo, para linhas de agenda; atrasado vira danger.">
      <Cluster gap="4">
        <DateTile date="2026-10-06" />
        <DateTile date="2026-09-28" overdue />
        <DateTile date="2026-10-12" size="compact" />
        <DateTile date="2026-09-28" size="compact" overdue />
      </Cluster>
      <Surface compact>
        <Cluster gap="3">
          <DateTile date="2026-09-28" overdue />
          <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
            <Cluster gap="2"><span className="showcase__label">Ação corretiva</span><StatusBadge tone="danger">Atrasado</StatusBadge></Cluster>
            <strong style={{ fontSize: 13 }}>Contato com o cliente sobre o atraso</strong>
            <span className="showcase__summary" style={{ margin: 0 }}>Marina Lopes</span>
          </div>
        </Cluster>
      </Surface>
    </Section>
  )
}

function TableShowcase() {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [empty, setEmpty] = useState(false)
  return (
    <Section name="Table" summary="Lista operacional em linhas clicáveis, com cabeçalho off-white, barra de gravidade, carregamento, vazio, rodapé e menu de contexto no clique direito.">
      <Table<Ocorrencia>
        rows={empty ? [] : OCORRENCIAS}
        rowKey={(row) => row.id}
        loading={loading}
        onRowClick={(row) => toast({ tone: 'info', message: `Abrir ${row.id}: ${row.titulo}` })}
        rowActions={(row) => [
          { id: 'abrir', label: 'Abrir', icon: <Pencil />, onSelect: () => toast({ tone: 'info', message: `Abrir ${row.id}: ${row.titulo}` }) },
          { id: 'duplicar', label: 'Duplicar', icon: <Copy />, onSelect: () => toast({ message: `${row.id} duplicada.` }) },
          { id: 'excluir', label: 'Excluir', icon: <Trash2 />, tone: 'danger', group: '', onSelect: () => toast({ message: `Excluir ${row.id}?` }) },
        ]}
        severity={(row) => ({ tone: row.gravidade, label: row.gravidadeLabel })}
        columns={[
          { key: 'titulo', header: 'Ocorrência', width: 'minmax(240px, 1.6fr)', cell: (row) => <TableTitle title={row.titulo} meta={`${row.id} · ${row.local}`} /> },
          { key: 'cliente', header: 'Cliente', width: 'minmax(120px, .8fr)', hideBelow: 'mobile', cell: (row) => row.cliente },
          { key: 'responsavel', header: 'Responsável', width: 'minmax(120px, .8fr)', hideBelow: 'compact', cell: (row) => row.responsavel },
          { key: 'prazo', header: 'Prazo', width: '100px', hideBelow: 'mobile', cell: (row) => <span style={row.status === 'danger' ? { color: 'var(--bt-color-danger)', fontWeight: 800 } : undefined}>{dataBR(row.prazo)}</span> },
          { key: 'status', header: 'Status', width: '120px', align: 'end', cell: (row) => <StatusBadge tone={row.status}>{row.statusLabel}</StatusBadge> },
        ]}
        empty={<EmptyState icon={<Inbox />} title="Nenhuma ocorrência encontrada para estes filtros." action={<Button variant="secondary" onClick={() => setEmpty(false)}>Limpar filtros</Button>}>Ajuste o período ou limpe os filtros.</EmptyState>}
        footer={<><span>1–3 de 128</span><Cluster gap="1"><Button variant="secondary" size="compact" disabled>Anterior</Button><Button variant="secondary" size="compact">Próxima</Button></Cluster></>}
      />
      <Cluster gap="3"><Toggle label="loading" value={loading} onChange={setLoading} /><Toggle label="vazio" value={empty} onChange={setEmpty} /></Cluster>
    </Section>
  )
}

const OCORRENCIA_COLUNAS: TableColumn<Ocorrencia>[] = [
  { key: 'titulo', header: 'Ocorrência', defaultWidth: 280, sortable: true, cell: (row) => <TableTitle title={row.titulo} meta={`${row.id} · ${row.local}`} /> },
  { key: 'status', header: 'Status', defaultWidth: 130, sortable: true, cell: (row) => <StatusBadge tone={row.status}>{row.statusLabel}</StatusBadge> },
  { key: 'prazo', header: 'Prazo', defaultWidth: 110, sortable: true, cell: (row) => dataBR(row.prazo) },
  { key: 'cliente', header: 'Cliente', sortable: true, cell: (row) => row.cliente },
  { key: 'responsavel', header: 'Responsável', sortable: true, cell: (row) => row.responsavel },
  { key: 'local', header: 'Local', defaultHidden: true, cell: (row) => row.local },
  { key: 'gravidade', header: 'Gravidade', defaultHidden: true, cell: (row) => row.gravidadeLabel },
]
const OCORRENCIA_DEFS = tableViewColumns(OCORRENCIA_COLUNAS)

// Mais linhas, com valor e reincidência (campos só do filtro avançado), para exercitar os filtros (§10.9.2).
type OcorrenciaFiltro = Ocorrencia & { valor: number; reincidente: boolean }
const STATUS_OPCOES = [{ value: 'danger', label: 'Atrasado' }, { value: 'info', label: 'Em andamento' }, { value: 'success', label: 'Concluído' }]
const GRAVIDADE_OPCOES = [{ value: 'danger', label: 'Gravidade crítica' }, { value: 'warning', label: 'Gravidade média' }, { value: 'success', label: 'Gravidade baixa' }]
const CLIENTES_FILTRO = ['Cliente Alfa', 'Cliente Beta', 'Cliente Gama', 'Cliente Delta']
const OCORRENCIAS_FILTRO: OcorrenciaFiltro[] = Array.from({ length: 14 }, (_, i) => {
  const base = OCORRENCIAS[i % OCORRENCIAS.length]
  const status = STATUS_OPCOES[i % 3]
  const gravidade = GRAVIDADE_OPCOES[(i + 1) % 3]
  const day = new Date(Date.UTC(2026, 9, 15 + (i - 6) * 2)).toISOString().slice(0, 10)
  return {
    ...base, id: `OC-${String(420 - i).padStart(4, '0')}`, cliente: CLIENTES_FILTRO[i % 4], prazo: day,
    status: status.value as StatusTone, statusLabel: status.label, gravidade: gravidade.value as Ocorrencia['gravidade'], gravidadeLabel: gravidade.label,
    valor: 120 + i * 85.5, reincidente: i % 4 === 0,
  }
})
const OCORRENCIA_FILTROS: FilterField[] = [
  { key: 'titulo', label: 'Ocorrência', kind: 'text' },
  { key: 'status', label: 'Status', kind: 'choice', options: STATUS_OPCOES },
  { key: 'prazo', label: 'Prazo', kind: 'date' },
  { key: 'cliente', label: 'Cliente', kind: 'lookup', attribute: '_cr40f_cliente_value' },
  { key: 'responsavel', label: 'Responsável', kind: 'text' },
  { key: 'local', label: 'Local', kind: 'text' },
  { key: 'gravidade', label: 'Gravidade', kind: 'choice', options: GRAVIDADE_OPCOES },
  { key: 'valor', label: 'Valor', kind: 'number', money: true, advancedOnly: true },
  { key: 'reincidente', label: 'Reincidente', kind: 'bool', advancedOnly: true },
]
// Lookup de exemplo: em produção a tela busca no Dataverse (mínimo de 2 letras).
const buscarCliente = async (_field: FilterField, text: string): Promise<FilterOption[]> =>
  CLIENTES_FILTRO.filter((c) => c.toLowerCase().includes(text.toLowerCase())).map((c) => ({ value: c, label: c }))

// Catálogo de exemplo para "Adicionar coluna": campos da ocorrência e das relações N:1 (Cliente › Gestor).
const CATALOGO: Record<string, ColumnCatalogEntry[]> = {
  '': [{ id: 'criadoem', label: 'Criado em', type: 'date' }, { id: 'valor', label: 'Valor', type: 'number' }, { id: 'cliente', label: 'Cliente', relation: true, description: 'Clientes' }],
  cliente: [{ id: 'cidade', label: 'Cidade', type: 'text' }, { id: 'segmento', label: 'Segmento', type: 'choice' }, { id: 'gestor', label: 'Gestor da conta', relation: true, description: 'Funcionários' }],
  'cliente/gestor': [{ id: 'nome', label: 'Nome', type: 'text' }, { id: 'telefone', label: 'Telefone', type: 'text' }, { id: 'cargo', label: 'Cargo', relation: true, description: 'Cargos' }],
  'cliente/gestor/cargo': [{ id: 'nome', label: 'Nome', type: 'text' }],
}
const catalogoExemplo: ColumnCatalog = { label: 'Ocorrências', load: async (path) => { await new Promise((r) => setTimeout(r, 250)); return CATALOGO[path.join('/')] ?? [] } }
const valorExtra = (row: OcorrenciaFiltro, key: string) => {
  const path = key.slice(2)
  if (path === 'valor') return row.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  if (path === 'criadoem') return dataBR(row.prazo)
  const n = CLIENTES_FILTRO.indexOf(row.cliente)
  return ({ 'cliente/cidade': ['Taubaté', 'São José dos Campos', 'Jacareí', 'Guaratinguetá'][n], 'cliente/segmento': ['Indústria', 'Serviços', 'Varejo', 'Indústria'][n],
    'cliente/gestor/nome': ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Reis'][n], 'cliente/gestor/telefone': `(12) 99${n}12-34${n}5`, 'cliente/gestor/cargo/nome': 'Gerente de contas' } as Record<string, string>)[path] ?? ''
}

function TableViewShowcase() {
  const toast = useToast()
  const [gestor, setGestor] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [busca, setBusca] = useState('')
  // Uma pública já existente; o store recomeça ao trocar o perfil.
  const store = useMemo(() => createMemoryViewStore([
    { id: 'pub-1', name: 'Atrasadas por cliente', publica: true, mine: false, ordem: 1, config: serializeConfig({ ...toggleColumn(defaultConfig(OCORRENCIA_DEFS), OCORRENCIA_DEFS, 'responsavel'), sort: { key: 'cliente', dir: 'asc' } }) },
    { id: 'minha-1', name: 'Minhas da semana', publica: false, mine: true, config: serializeConfig(defaultConfig(OCORRENCIA_DEFS)) },
  ], { canPublish: gestor }), [gestor])
  const view = useTableView({ tela: 'componentes.ocorrencias', columns: OCORRENCIA_DEFS, store, defaultSort: { key: 'prazo', dir: 'asc' } })
  const { filters, fetchXml, quickFilters } = useTableFilters(view, OCORRENCIA_FILTROS, buscarCliente)
  const sort = view.config.sort
  const rows = useMemo(() => {
    // Vitrine: dados todos locais, então filtra em memória. Telas reais mandam `fetchXml` para o Dataverse.
    const q = busca.trim().toLowerCase()
    const filtered = OCORRENCIAS_FILTRO.filter((row) => matchesFilters(row, filters, OCORRENCIA_FILTROS, (r, key) => (key === 'status' || key === 'gravidade' ? r[key] : r[key as keyof OcorrenciaFiltro]), '2026-10-15')
      && (!q || [row.titulo, row.cliente, row.responsavel, row.local].some((v) => v.toLowerCase().includes(q))))
    if (!sort) return filtered
    const value = (row: OcorrenciaFiltro) => String(row[sort.key as keyof OcorrenciaFiltro] ?? '')
    return [...filtered].sort((a, b) => value(a).localeCompare(value(b), 'pt-BR') * (sort.dir === 'asc' ? 1 : -1))
  }, [sort, filters, busca])
  // §10.9.6: uma lista de ações para a linha de comando, o ⋮, a barra do celular e o clique direito.
  const acoesSelecao = (ids: string[]): SelectionAction[] => {
    const linhas = OCORRENCIAS_FILTRO.filter((r) => ids.includes(r.id))
    const concluidas = linhas.filter((r) => r.status === 'success').length
    return [
      { id: 'abrir', label: 'Abrir', icon: <Pencil size={16} />, single: true, inline: true, onSelect: () => toast({ tone: 'info', message: `Abrir ${ids[0]}` }) },
      { id: 'copiar', label: 'Copiar ocorrências', icon: <Copy size={16} />, inline: true, onSelect: () => toast({ message: `Copiadas: ${ids.join(', ')}` }) },
      { id: 'concluir', label: 'Concluir', icon: <Check size={16} />, inline: true, blocked: concluidas ? 'Há ocorrências já concluídas na seleção.' : null, onSelect: () => toast({ tone: 'success', message: `${ids.length} concluída(s)` }) },
      { id: 'excluir', label: 'Excluir', icon: <Trash2 size={16} />, tone: 'danger', onSelect: () => toast({ tone: 'danger', message: `${ids.length} excluída(s)` }) },
    ]
  }
  // §10.9.1 Agrupar por: grupos montados em memória sobre a lista filtrada; uma tabela por grupo aberto.
  const grupos = useMemo(() => groupRows(rows, view.config.group, OCORRENCIA_FILTROS, (r, key) => r[key as keyof OcorrenciaFiltro]), [rows, view.config.group])
  // Sem linha nenhuma, a tabela única mostra o estado vazio (com "Limpar filtros"); a seleção enxerga todos os grupos.
  const agrupado = grupos?.length ? grupos : null
  const tabela = (linhas: OcorrenciaFiltro[]) => (
      <Table<Ocorrencia>
        rows={linhas}
        rowKey={(row) => row.id}
        columns={OCORRENCIA_COLUNAS}
        view={{ config: view.config, onChange: view.setConfig, pinnable: true, groupable: true, extraCell: (id, key) => valorExtra(OCORRENCIAS_FILTRO.find((r) => r.id === id)!, key) }}
        quickFilters={quickFilters}
        columnLines
        stickyHeader
        maxHeight={agrupado ? undefined : '420px'}
        selection={{ selected, onChange: setSelected, label: (row) => `Selecionar ${row.id}` }}
        onRowClick={(row) => toast({ tone: 'info', message: `Abrir ${row.id}: ${row.titulo}` })}
        rowActions={(_row, sel) => selectionMenuActions({ count: sel.length, actions: acoesSelecao(sel.map((r) => r.id)) })}
        empty={<EmptyState icon={<SearchX />} title="Nenhum registro com estes filtros" action={<Button variant="secondary" onClick={() => view.setConfig((c) => ({ ...c, filters: {} }))}>Limpar filtros</Button>} />}
        footer={agrupado ? undefined : <span>Linhas: {rows.length}{selected.size ? ` · ${selected.size} selecionada(s)` : ''}</span>}
      />
  )
  const selecao = { count: selected.size, onClear: () => setSelected(new Set()), actions: acoesSelecao([...selected]) }
  return (
    <Section name="Visões, colunas e filtros" summary="§10.9.1 e §10.9.2: seletor de visão como título; Colunas e Filtros abrem painéis; o título de cada coluna abre o menu (ordenar, Filtrar por…, agrupar, fixar, ocultar); chips dos filtros ativos. A linha de comando fica numa linha só e encolhe medindo o espaço (texto some, depois itens vão para o ⋮). Seleção de linhas (clique, Ctrl/⌘, Shift, Esc) e clique direito sobre a seleção. Linhas entre colunas ligadas (`columnLines`) e cabeçalho fixo com rolagem por dentro (`stickyHeader`, `maxHeight`). Dados de exemplo com 'hoje' = 15/10/2026.">
      <ViewBar
        view={view}
        columns={OCORRENCIA_DEFS}
        pinnable
        catalog={catalogoExemplo}
        filters={{ fields: OCORRENCIA_FILTROS, search: buscarCliente }}
        onAudit={() => toast({ tone: 'info', message: selected.size ? `Auditoria de ${selected.size} ocorrência(s)` : 'Auditoria da tabela' })}
        search={<SearchBox placeholder="Filtrar por palavra-chave" aria-label="Filtrar por palavra-chave" value={busca} onChange={setBusca} />}
        more={[{ id: 'exportar', label: 'Exportar CSV', onSelect: () => toast({ message: 'Exportado.' }) }]}
        // Tudo em `primary` nunca sai da linha: o Atualizar (só ícone) fica sempre visível; "Nova ocorrência" perde o texto sem espaço.
        primary={<><Button variant="secondary" icon={<RefreshCw size={16} />} aria-label="Atualizar" title="Atualizar" onClick={() => toast({ tone: 'info', message: 'Lista atualizada.' })} /><Button icon={<Plus size={16} />}>Nova ocorrência</Button></>}
        selection={selecao}
      />
      {agrupado
        ? <TableGroups groups={agrupado} resetKey={JSON.stringify(view.config.group)}>{(linhas) => tabela(linhas)}</TableGroups>
        : tabela(rows)}
      <details className="showcase__fetch">
        <summary>FetchXML gerado para o Dataverse</summary>
        <pre>{fetchXml || '(nenhum filtro valendo)'}</pre>
      </details>
      <Cluster gap="3"><Toggle label="perfil gestor (publica visões)" value={gestor} onChange={setGestor} /></Cluster>
    </Section>
  )
}

// Grade editável (§10.9.5): 300 serviços para exercitar a virtualização; gravação simulada (valor com "erro" falha).
type Servico = { id: string; passageiro: string; status: string; valor: number; cidade: string; urgente: boolean }
const SERVICO_STATUS: SelectOption[] = [{ value: 'agendado', label: 'Agendado' }, { value: 'andamento', label: 'Em andamento' }, { value: 'concluido', label: 'Concluído' }]
const SERVICOS: Servico[] = Array.from({ length: 300 }, (_, i) => ({
  id: `OS-${String(11000 + i)}`, passageiro: ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Reis'][i % 4], status: SERVICO_STATUS[i % 3].value,
  valor: 180 + (i % 7) * 35, cidade: ['Taubaté', 'São José dos Campos', 'Jacareí'][i % 3], urgente: i % 5 === 0,
}))
const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function GradeEditavelShowcase() {
  const toast = useToast()
  const [rows, setRows] = useState(SERVICOS)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [status, setStatus] = useState<Record<string, TableCellStatus>>({})
  const gravar = (row: Servico, key: keyof Servico, value: Servico[keyof Servico], falha = false) => {
    const id = `${row.id}:${key}`
    setStatus((s) => ({ ...s, [id]: { state: 'saving' } }))
    window.setTimeout(() => {
      if (falha) { setStatus((s) => ({ ...s, [id]: { state: 'error', message: 'O servidor recusou o valor', onRetry: () => gravar(row, key, value) } })); return }
      setRows((list) => list.map((r) => (r.id === row.id ? { ...r, [key]: value } : r)))
      setStatus((s) => ({ ...s, [id]: { state: 'saved' } }))
      window.setTimeout(() => setStatus((s) => { const next = { ...s }; delete next[id]; return next }), 1200)
    }, 600)
  }
  const columns = useMemo((): TableColumn<Servico>[] => [
    { key: 'id', header: 'OS', defaultWidth: 110, opens: true, cell: (r) => r.id },
    {
      key: 'passageiro', header: 'Passageiro', defaultWidth: 200, cell: (r) => r.passageiro,
      edit: {
        typing: true,
        start: (r, typed) => typed ?? r.passageiro,
        commit: (r, draft: string) => { const v = draft.trim(); if (!v) return 'Informe o passageiro'; if (v !== r.passageiro) gravar(r, 'passageiro', v, v.toLowerCase().includes('erro')) },
        editor: (_r, { draft, setDraft, error, label }) => <Input size="compact" aria-label={label} invalid={error != null} value={draft} onChange={(e) => setDraft(e.target.value)} />,
      },
    },
    {
      key: 'status', header: 'Status', defaultWidth: 150, cell: (r) => SERVICO_STATUS.find((o) => o.value === r.status)?.label,
      edit: {
        start: (r) => r.status,
        commit: (r, draft: string | null) => { if (draft && draft !== r.status) gravar(r, 'status', draft) },
        enabled: (r) => r.status !== 'concluido',
        editor: (_r, { draft, commit, label }) => <Select size="compact" aria-label={label} options={SERVICO_STATUS} value={draft} onChange={(v) => commit(v)} />,
      },
    },
    {
      key: 'valor', header: 'Valor', defaultWidth: 130, align: 'end', cell: (r) => reais(r.valor),
      edit: {
        typing: true,
        start: (r, typed) => typed ?? String(r.valor).replace('.', ','),
        commit: (r, draft: string) => { const n = Number(draft.replace(/\./g, '').replace(',', '.')); if (!Number.isFinite(n) || n < 0) return 'Valor inválido'; if (n !== r.valor) gravar(r, 'valor', n) },
        editor: (_r, { draft, setDraft, error, label }) => <Input size="compact" inputMode="decimal" prefix="R$" aria-label={label} invalid={error != null} value={draft} onChange={(e) => setDraft(e.target.value)} />,
      },
    },
    { key: 'cidade', header: 'Cidade', defaultWidth: 180, readOnly: 'Vem do cadastro do cliente', cell: (r) => r.cidade },
    { key: 'urgente', header: 'Urgente', defaultWidth: 96, cell: (r) => (r.urgente ? 'Sim' : 'Não') },
  ], [])
  const [config, setConfig] = useState<ViewConfig>(() => defaultConfig(tableViewColumns(columns)))
  return (
    <Section name="Grade editável" summary="§10.9.5: edição na célula (Enter, F2, duplo clique ou digitando; Tab grava e vai para a próxima; Esc desiste), gravando/salvo/erro por célula, cadeado de só leitura e Status travado quando Concluído. Densa, cabeçalho fixo, larguras proporcionais (`view.fluid`), coluna-título que abre (`opens`) e virtualização (`virtual`) com 300 linhas. Passageiro com 'erro' simula falha de gravação.">
      <Table<Servico>
        rows={rows}
        rowKey={(r) => r.id}
        columns={columns}
        view={{ config, onChange: (fn) => setConfig(fn), fluid: true }}
        density="dense"
        columnLines
        stickyHeader
        maxHeight="480px"
        virtual
        selection={{ selected, onChange: setSelected, label: (r) => `Selecionar ${r.id}` }}
        onRowClick={(r) => toast({ tone: 'info', message: `Abrir ${r.id}` })}
        cellStatus={(r, key) => status[`${r.id}:${key}`]}
        footer={<span>Linhas: {rows.length}{selected.size ? ` · ${selected.size} selecionada(s)` : ''}</span>}
      />
    </Section>
  )
}

// Lista que rola com a página (§10.9): colunas que encolhem para caber (`view.fit`), barra horizontal presa ao pé
// (`stickyScrollbar`) e conteúdo de carga no lugar das linhas-esqueleto (`loadingContent`).
const LISTA_LONGA_COLUNAS: TableColumn<Servico>[] = [
  { key: 'id', header: 'OS', defaultWidth: 110, cell: (r) => <TableTitle title={r.id} /> },
  { key: 'passageiro', header: 'Passageiro', defaultWidth: 220, cell: (r) => r.passageiro },
  { key: 'status', header: 'Status', defaultWidth: 150, cell: (r) => SERVICO_STATUS.find((o) => o.value === r.status)?.label },
  { key: 'cidade', header: 'Cidade', defaultWidth: 200, cell: (r) => r.cidade },
  { key: 'origem', header: 'Origem', defaultWidth: 240, cell: (r) => `Av. Independência, ${100 + Number(r.id.slice(3)) % 900} – ${r.cidade}` },
  { key: 'destino', header: 'Destino', defaultWidth: 240, cell: () => 'Aeroporto de Guarulhos – Terminal 2' },
  { key: 'motorista', header: 'Motorista', defaultWidth: 180, cell: (r) => ['João Pereira', 'Marcos Alves', 'Paulo Costa'][Number(r.id.slice(3)) % 3] },
  { key: 'valor', header: 'Valor', defaultWidth: 130, align: 'end', cell: (r) => reais(r.valor) },
  { key: 'urgente', header: 'Urg.', defaultWidth: 56, cell: (r) => (r.urgente ? 'Sim' : 'Não') },
]

function ListaLongaShowcase() {
  const [config, setConfig] = useState<ViewConfig>(() => defaultConfig(tableViewColumns(LISTA_LONGA_COLUNAS)))
  const [carga, setCarga] = useState<'nada' | 'primeira' | 'recarga'>('nada')
  const simular = (tipo: 'primeira' | 'recarga') => { setCarga(tipo); window.setTimeout(() => setCarga('nada'), 1500) }
  return (
    <Section name="Lista que rola com a página" summary="§10.9: colunas que encolhem para caber (`view.fit`: largura da visão como teto, mínimo de 65%, texto com reticências; fixas não encolhem), barra horizontal presa ao pé da tela (`stickyScrollbar`) e conteúdo de carga no lugar das linhas-esqueleto (`loadingContent`). Estreite a janela para ver as colunas encolherem e, sem espaço, a barra aparecer no pé.">
      <Cluster gap="2">
        <Button variant="secondary" onClick={() => simular('primeira')}>Simular primeira carga</Button>
        <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={() => simular('recarga')}>Simular recarga</Button>
      </Cluster>
      <Table<Servico>
        rows={carga === 'primeira' ? [] : SERVICOS.slice(0, 40)}
        rowKey={(r) => r.id}
        columns={LISTA_LONGA_COLUNAS}
        view={{ config, onChange: (fn) => setConfig(fn), fit: true, pinnable: true }}
        density="dense"
        stickyScrollbar
        loading={carga !== 'nada'}
        loadingContent={<Cluster gap="2" className="showcase__loading"><Spinner size={16} label="Carregando a lista" /><span>Carregando a lista…</span></Cluster>}
        footer={<span>Linhas: 40</span>}
      />
    </Section>
  )
}

// Agrupar no servidor (§10.9.1, 3.8): a contagem vem pronta e cada grupo carrega sob demanda, 20 por vez, com atraso.
// "Em andamento" falha na segunda página uma vez, para mostrar o "Tentar novamente".
type CargaGrupo = { ids: string[]; more: boolean; loading: boolean; error: string | null }
const PAGINA_GRUPO = 20

function AgruparServidorShowcase() {
  const contagem = useMemo(() => SERVICO_STATUS.map((o) => ({ id: o.value, label: o.label, count: SERVICOS.filter((s) => s.status === o.value).length })), [])
  const [cargas, setCargasState] = useState<Record<string, CargaGrupo>>({})
  const [abertos, setAbertos] = useState<ReadonlySet<string>>(new Set())
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [config, setConfig] = useState<ViewConfig>(() => defaultConfig(tableViewColumns(LISTA_LONGA_COLUNAS)))
  // Estado atual num ref: o pedido ao "servidor" sai fora do setState (o modo estrito roda a atualização duas vezes).
  const atual = useRef<Record<string, CargaGrupo>>({})
  const falhou = useRef(false)
  const setCargas = (id: string, carga: CargaGrupo) => { atual.current = { ...atual.current, [id]: carga }; setCargasState(atual.current) }
  const carregar = (id: string) => {
    const antes = atual.current[id] ?? { ids: [], more: true, loading: false, error: null }
    if (antes.loading || !antes.more) return
    const pagina = antes.ids.length / PAGINA_GRUPO
    setCargas(id, { ...antes, loading: true, error: null })
    window.setTimeout(() => {
      if (id === 'andamento' && pagina === 1 && !falhou.current) { falhou.current = true; setCargas(id, { ...antes, loading: false, error: 'O servidor não respondeu a tempo.' }); return }
      const todos = SERVICOS.filter((s) => s.status === id).map((s) => s.id)
      const ids = todos.slice(0, antes.ids.length + PAGINA_GRUPO)
      setCargas(id, { ids, more: ids.length < todos.length, loading: false, error: null })
    }, 600)
  }
  const porId = useMemo(() => new Map(SERVICOS.map((s) => [s.id, s])), [])
  const grupos: RowGroup<Servico>[] = contagem.map((g) => {
    const carga = cargas[g.id]
    return { ...g, rows: (carga?.ids ?? []).map((id) => porId.get(id)!), more: carga?.more ?? true, loading: carga?.loading ?? false, error: carga?.error ?? null }
  })
  return (
    <Section name="Agrupar no servidor" summary="§10.9.1 (3.8): contagem real no cabeçalho do grupo (`count`) e linhas carregadas sob demanda, 20 por vez (`more`, `loading`, `onLoadMore`), com `TableGroups` controlado (`open`, `onToggle`). Rolar até o fim de um grupo aberto pede a próxima página; “Em andamento” falha na segunda página uma vez (`error`, `onRetry`).">
      <TableGroups
        groups={grupos}
        resetKey="status"
        open={abertos}
        onToggle={(id, abrir) => { setAbertos((a) => { const n = new Set(a); if (abrir) n.add(id); else n.delete(id); return n }); if (abrir && !atual.current[id]) carregar(id) }}
        onLoadMore={carregar}
        onRetry={carregar}
        emptyGroup="Nenhum serviço neste grupo"
      >
        {(linhas) => (
          <Table<Servico>
            rows={linhas}
            rowKey={(r) => r.id}
            columns={LISTA_LONGA_COLUNAS}
            view={{ config, onChange: (fn) => setConfig(fn), fit: true }}
            density="dense"
            selection={{ selected, onChange: setSelected, label: (r) => `Selecionar ${r.id}` }}
          />
        )}
      </TableGroups>
    </Section>
  )
}

const DIAS_MS = 86_400_000
/** Faixa fictícia de N dias terminando em 30/11/2026: usou na maior parte, um dia com erro, fins de semana sem uso e os primeiros sem dado. */
function diasFicticios(total: number, semDado = 0): DayStripDay[] {
  const fim = Date.UTC(2026, 10, 30)
  return Array.from({ length: total }, (_, i) => {
    const data = new Date(fim - (total - 1 - i) * DIAS_MS)
    const date = data.toISOString().slice(0, 10)
    const dow = data.getUTCDay()
    if (i < semDado) return { date, state: 'nodata' }
    if (i === total - 4) return { date, state: 'error', detail: '2 erros' }
    return { date, state: dow === 0 || (dow === 6 && i % 2 === 0) ? 'unused' : 'used' }
  })
}

function DayStripShowcase() {
  const catorze = diasFicticios(14, 2)
  const trinta = diasFicticios(30, 3)
  return (
    <Section name="DayStrip" summary="Faixa de dias de uso: um quadradinho por dia (14 na tabela, 30 na gaveta). O estado não depende só da cor: usou é cheio, não usou é vazio, com erro é cheio com um ponto e sem dado tem um traço no meio (tracejado no tamanho normal). Cada dia tem aria-label com data e estado.">
      <p className="showcase__label">Compacto · 14 dias (célula de tabela), os 2 primeiros sem dado</p>
      <div className="showcase__stage showcase__stage--wide">
        <DayStrip days={catorze} size="compact" summary="11/14" />
      </div>
      <p className="showcase__label">Normal · 30 dias (gaveta), com legenda</p>
      <div className="showcase__stage showcase__stage--wide">
        <DayStrip days={trinta} summary="23/30" legend />
      </div>
    </Section>
  )
}

const CAIXA_PRETA: BlackBox = {
  versao: 'v2.1.861',
  formato: 1,
  sessao: 'a41c7e90-3b2d-4f6a-9c11-0e5d8b7a2f34',
  aparelho: 'Android 14 · Aparelho A',
  erroEm: '2026-11-30T12:12:18Z',
  assinatura: 'rede:retrieveMultiple:403',
  passos: [
    { t: -312400, tipo: 'tela', rotulo: 'Abriu Meus serviços' },
    { t: -41200, tipo: 'rede', rotulo: 'GET reservas do dia', detalhe: '200 · 388 ms · 6 itens' },
    { t: -12400, tipo: 'toque', rotulo: 'Tocou no serviço do dia' },
    { t: -12100, tipo: 'tela', rotulo: 'Abriu Detalhe do serviço' },
    { t: -8300, tipo: 'estado', rotulo: 'Sem sinal de internet', detalhe: 'offline · 4G → nenhum' },
    { t: -3100, tipo: 'toque', rotulo: 'Tocou Finalizar serviço' },
    { t: -900, tipo: 'rede', rotulo: 'PATCH reserva', detalhe: '403 · 412 ms · 0 itens' },
    { t: 0, tipo: 'erro', rotulo: 'Falha ao finalizar o serviço', detalhe: 'Sem permissão para gravar a reserva' },
  ],
  retrato: {
    tela: 'detalhe-servico',
    online: false,
    motorista: { nome: 'M*** S***', cpf: '***.***.***-**', telefone: '(**) *****-****' },
    servico: { placa: '***-****', status: 'Em andamento', passageiros: 2 },
    fila: { pendentes: 1, ultimaTentativa: '2026-11-30T12:12:17Z' },
  },
}

/** Retrato fictício acima de 200 KB: a vitrine mostra o corte e o aviso. */
const CAIXA_PRETA_GRANDE: BlackBox = {
  ...CAIXA_PRETA,
  passos: CAIXA_PRETA.passos.slice(-3),
  retrato: { tela: 'detalhe-servico', fila: Array.from({ length: 4000 }, (_, i) => ({ id: i + 1, tipo: 'reserva', status: 'pendente', tentativas: i % 3 })) },
}

function BlackBoxShowcase() {
  const [open, setOpen] = useQueryBandeira('caixapreta')
  const [baixado, setBaixado] = useState('')
  return (
    <Section name="BlackBoxTimeline" summary="Visor da caixa-preta de um erro: os últimos passos do aparelho em ordem, com o tempo relativo ao erro (-12,4 s), ícone por tipo, o passo de erro em destaque, filtro por tipo e o retrato do estado (JSON já redigido) recolhível, com Baixar JSON. Ocupa a largura do contêiner: serve dentro de um Drawer. Dados fictícios.">
      <Cluster gap="3">
        <Button onClick={() => setOpen(true)}>Abrir em um Drawer</Button>
        {baixado ? <span className="showcase__label">Baixou {baixado}</span> : null}
      </Cluster>
      <p className="showcase__label">Na página</p>
      <div className="showcase__stage showcase__stage--wide showcase__stage--start">
        <BlackBoxTimeline blackBox={CAIXA_PRETA} onDownload={(_, json) => setBaixado(`${(json.length / 1024).toFixed(1).replace('.', ',')} KB`)} />
      </div>
      <p className="showcase__label">Sem caixa-preta</p>
      <div className="showcase__stage showcase__stage--wide">
        <BlackBoxTimeline blackBox={null} />
      </div>
      <p className="showcase__label">Retrato acima de 200 KB: aparece cortado, com aviso (abra "Retrato do estado"); o JSON baixado vem inteiro</p>
      <div className="showcase__stage showcase__stage--wide showcase__stage--start">
        <BlackBoxTimeline blackBox={CAIXA_PRETA_GRANDE} />
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} eyebrow="Erro" title="Falha ao finalizar o serviço">
        <BlackBoxTimeline blackBox={CAIXA_PRETA} />
      </Drawer>
    </Section>
  )
}

function DrawerShowcase() {
  const toast = useToast()
  const [open, setOpen] = useQueryBandeira('drawer')
  const [wide, setWide] = useQueryBandeira('largo')
  const [titulo, setTitulo] = useState('')
  const [files, setFiles] = useState<UploadFile[]>([])
  return (
    <Section name="Drawer" summary="Painel lateral modal pela direita: prende o foco, fecha por X, Esc e fundo; cabeçalho e rodapé fixos, conteúdo rola.">
      <Cluster gap="3">
        <Button onClick={() => setOpen(true)}>Abrir drawer</Button>
        <Toggle label="wide (720px)" value={wide} onChange={setWide} />
      </Cluster>
      <Drawer open={open} onClose={() => setOpen(false)} eyebrow="Ocorrência" title="Registrar ocorrência" size={wide ? 'wide' : 'default'}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={() => { setOpen(false); toast({ tone: 'success', message: 'Ocorrência registrada.' }) }}>Registrar</Button></>}>
        <Stack gap="3">
          <Alert tone="info">Os campos com * são obrigatórios.</Alert>
          <Field label="Título" required><Input value={titulo} onChange={(event) => setTitulo(event.target.value)} placeholder="Ex.: Atraso na apresentação" /></Field>
          <Field label="Descrição"><Textarea rows={4} /></Field>
          <Field label="Evidências" hint="PDF, JPG ou PNG até 10 MB, no máximo 5.">
            <Upload files={files} onChange={setFiles} accept="image/*,.pdf" maxSize={10 * 1048576} maxFiles={5} label="Arraste as evidências ou escolha os arquivos" hint="PDF, JPG ou PNG até 10 MB" />
          </Field>
        </Stack>
      </Drawer>
    </Section>
  )
}

function SheetShowcase() {
  const [open, setOpen] = useQueryBandeira('sheet')
  return (
    <Section name="Sheet" summary="Bottom sheet modal para celular: abre pela metade, expande para a altura cheia, arrasta pela alça e fecha por X, Esc, fundo ou gesto.">
      <Cluster gap="3">
        <Button onClick={() => setOpen(true)}>Abrir sheet</Button>
      </Cluster>
      <Sheet open={open} onClose={() => setOpen(false)} eyebrow="Serviço #4205" title="Aeroporto de Congonhas para Itaim Bibi"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Fechar</Button><Button onClick={() => setOpen(false)}>Ligar para o motorista</Button></>}>
        <Stack gap="3">
          <Alert tone="info">Saída às 14:30, motorista confirmado.</Alert>
          <Surface>Passageiro: Ana Souza · 2 malas · voo LA3040.</Surface>
          <Surface>Observação: aguardar na área de desembarque com placa.</Surface>
        </Stack>
      </Sheet>
    </Section>
  )
}

function UploadShowcase() {
  const [files, setFiles] = useState<UploadFile[]>([{ name: 'foto-painel.jpg', size: 348160, url: '#' }])
  return (
    <Section name="Upload" summary="Área de arrastar e soltar com lista dos arquivos, limites de tamanho e quantidade, e erro explicado.">
      <div style={{ maxWidth: 560 }}>
        <Upload files={files} onChange={setFiles} accept="image/*,.pdf" maxSize={2 * 1048576} maxFiles={3} label="Arraste as evidências ou escolha os arquivos" hint="PDF, JPG ou PNG até 2 MB, no máximo 3" />
      </div>
    </Section>
  )
}

function ChoiceShowcase() {
  const [notificar, setNotificar] = useState(true)
  const [canais, setCanais] = useState<string[]>(['email'])
  const [prioridade, setPrioridade] = useState('normal')
  const toggle = (value: string) => setCanais((list) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]))
  return (
    <Section name="Checkbox, Radio e Switch" summary="Escolhas: várias independentes (Checkbox), uma entre poucas (Radio) e ligar/desligar com efeito imediato (Switch).">
      <Grid gap="4" min={240}>
        <ChoiceGroup label="Avisar por" hint="Pode marcar mais de um." inline>
          <Checkbox label="E-mail" checked={canais.includes('email')} onChange={() => toggle('email')} />
          <Checkbox label="WhatsApp" checked={canais.includes('whats')} onChange={() => toggle('whats')} />
          <Checkbox label="SMS" disabled />
        </ChoiceGroup>
        <ChoiceGroup label="Prioridade" error={prioridade === 'alta' ? 'Prioridade alta exige justificativa no campo Descrição.' : undefined}>
          <Radio name="prio" label="Normal" value="normal" checked={prioridade === 'normal'} onChange={() => setPrioridade('normal')} />
          <Radio name="prio" label="Alta" description="Avisa a coordenação na hora." value="alta" checked={prioridade === 'alta'} onChange={() => setPrioridade('alta')} />
        </ChoiceGroup>
        <Stack gap="2">
          <Switch label="Notificar o cliente" description={notificar ? 'Ligado: o cliente recebe o resumo por e-mail.' : 'Desligado.'} checked={notificar} onChange={(event) => setNotificar(event.target.checked)} />
          <Switch label="Modo de manutenção" disabled />
        </Stack>
      </Grid>
    </Section>
  )
}

const PLANNER_ITEMS: ModuleNavItem[] = [
  { value: 'tarefas', label: 'Tarefas', icon: <ListChecks />, count: 14 },
  { value: 'gestao', label: 'Gestão', icon: <BarChart3 />, count: 2, tone: 'alert' },
  { value: 'ideias', label: 'Boas ideias', icon: <Lightbulb />, dot: true },
  { value: 'cotacoes', label: 'Cotações', icon: <Receipt /> },
  { value: 'projetos', label: 'Projetos', icon: <FolderKanban /> },
  { value: 'config', label: 'Configurações', icon: <Settings /> },
]
const EXTRA_ITEMS: ModuleNavItem[] = [
  ...PLANNER_ITEMS.slice(0, 5),
  { value: 'contatos', label: 'Contatos', icon: <Users /> },
  { value: 'qualidade', label: 'Qualidade', icon: <ClipboardList />, count: 128 },
  { value: 'relatorios', label: 'Relatórios', icon: <FileText /> },
  { value: 'frota', label: 'Frota', icon: <Truck />, disabled: true },
  PLANNER_ITEMS[5],
]

function PlannerActions({ chips = true }: { chips?: boolean }) {
  const toast = useToast()
  return (
    <>
      {chips ? <><StatusBadge title="Hoje: 8 pendências">8 hoje</StatusBadge><StatusBadge tone="danger">2 atrasadas</StatusBadge></> : null}
      <Button variant="ghost" size="compact" icon={<BellRing size={16} />} aria-label="Abrir notificações, 3 não lidas" title="Notificações" onClick={() => toast({ tone: 'info', message: '3 notificações não lidas.' })} />
      <Button variant="ghost" size="compact" icon={<RotateCcw size={16} />} aria-label="Atualizar dados" title="Atualizar dados" onClick={() => toast({ tone: 'info', message: 'Dados atualizados.' })} />
    </>
  )
}

function ModuleNavShowcase() {
  const [secao, setSecao] = useQueryTexto('secao', 'tarefas')
  const [compacta, setCompacta] = useState('cotacoes')
  const [extra, setExtra] = useState('config')
  const [largura, setLargura] = useState(760)
  const [link, setLink] = useQueryTexto('secao-link', 'gestao')
  return (
    <Section name="ModuleNav" summary="§10.1.1: faixa fixa no topo que navega entre as seções de um módulo (48 px; compacta 40 px). Itens com ícone, no máximo um indicador (contagem, contagem de alerta ou ponto) e ações à direita. O que não cabe vai para “Mais”, sem rolagem; o item ativo nunca fica escondido. Abaixo de 820 px a faixa some: as seções vão para uma barra flutuante embaixo (4 + Mais, some ao rolar) e o título e as ações sobem para o cabeçalho do AppShell (useShellHeader).">
      <div className="showcase__mobile-only">
        <p className="showcase__label">Celular: a faixa some e as seções vão para a barra flutuante embaixo</p>
        <div className="showcase__stage showcase__stage--shell">
          <AppShell brand={{ name: 'Betinhos' }} groups={[{ id: 'central', label: 'Central de Trabalho', icon: <Home size={20} />, href: '#/componentes', items: [] }]} activeId="central" title="Central de Trabalho">
            <ModuleNav aria-label="Seções da Central de Trabalho" items={PLANNER_ITEMS} value={secao} onNavigate={setSecao} actions={<PlannerActions />} mobileActions={<PlannerActions chips={false} />} />
            <p className="showcase__summary" style={{ padding: 'var(--bt-space-4)' }}>Conteúdo de {PLANNER_ITEMS.find((item) => item.value === secao)?.label}. Troque de seção pela barra embaixo; role para baixo e ela some.</p>
          </AppShell>
        </div>
      </div>
      <div className="showcase__desktop-only">
        <p className="showcase__label">Central de Trabalho (caso do Planner)</p>
        <div className="showcase__stage showcase__stage--nav">
          <ModuleNav aria-label="Seções da Central de Trabalho" items={PLANNER_ITEMS} value={secao} onNavigate={setSecao} actions={<PlannerActions />} shellHeader={false} />
        </div>
        <p className="showcase__label">Densidade compacta (40 px)</p>
        <div className="showcase__stage showcase__stage--nav">
          <ModuleNav aria-label="Seções (compacta)" density="compact" items={PLANNER_ITEMS} value={compacta} onNavigate={setCompacta} actions={<Button variant="ghost" size="compact" icon={<RotateCcw size={16} />} aria-label="Atualizar dados" />} shellHeader={false} />
        </div>
        <p className="showcase__label">Excesso de itens: arraste a largura; o ativo (Configurações) troca de lugar com o último visível</p>
        <label className="showcase__control">
          <span>Largura: {largura} px</span>
          <input type="range" min={320} max={1200} step={10} value={largura} onChange={(event) => setLargura(Number(event.target.value))} />
        </label>
        <div className="showcase__stage showcase__stage--nav" style={{ maxWidth: largura }}>
          <ModuleNav aria-label="Seções (excesso)" items={EXTRA_ITEMS} value={extra} onNavigate={setExtra} shellHeader={false} />
        </div>
        <p className="showcase__label">Estados: links (href), contagem acima de 99, ponto, desabilitado</p>
        <div className="showcase__stage showcase__stage--nav">
          <ModuleNav
            aria-label="Seções (links)"
            items={[
              { value: 'gestao', label: 'Gestão', icon: <LayoutDashboard />, href: '#/componentes?secao-link=gestao', count: 3, tone: 'alert' },
              { value: 'qualidade', label: 'Qualidade', icon: <ClipboardList />, href: '#/componentes?secao-link=qualidade', count: 128 },
              { value: 'ideias', label: 'Boas ideias', icon: <Lightbulb />, href: '#/componentes?secao-link=ideias', dot: true },
              { value: 'frota', label: 'Frota', icon: <Truck />, href: '#/componentes?secao-link=frota', disabled: true },
            ]}
            value={link}
            onNavigate={setLink}
            shellHeader={false}
          />
        </div>
      </div>
    </Section>
  )
}

function TabsShowcase() {
  const [tab, setTab] = useQueryTexto('aba', 'detalhes')
  return (
    <Section name="Tabs" summary="Abas de uma mesma tela, com sublinhado azul; setas, Home e End trocam a aba.">
      <Surface>
        <Tabs aria-label="Seções da ocorrência" value={tab} onChange={setTab} tabs={[{ value: 'detalhes', label: 'Detalhes' }, { value: 'acoes', label: 'Plano de ações', badge: 3 }, { value: 'historico', label: 'Histórico' }, { value: 'anexos', label: 'Anexos', disabled: true }]}>
          <p className="showcase__summary" style={{ margin: 0 }}>{tab === 'detalhes' ? 'Contexto, causa e solução da ocorrência.' : tab === 'acoes' ? 'Três ações corretivas, uma atrasada.' : 'Registro de alterações e notas.'}</p>
        </Tabs>
      </Surface>
    </Section>
  )
}

function DialogMenuShowcase() {
  const toast = useToast()
  const [dialogo, setDialogo] = useQueryTexto('dialogo')
  const confirm = dialogo === 'excluir'
  const info = dialogo === 'aviso'
  const setConfirm = (open: boolean) => setDialogo(open ? 'excluir' : '')
  const setInfo = (open: boolean) => setDialogo(open ? 'aviso' : '')
  return (
    <Section name="Dialog e Menu" summary="Dialog: decisão curta no centro (confirmar, excluir). Menu: ações do registro atrás de um botão ⋯.">
      <Cluster gap="3">
        <Button variant="danger" onClick={() => setConfirm(true)}>Excluir opção</Button>
        <Button variant="secondary" onClick={() => setInfo(true)}>Aviso informativo</Button>
        <Menu
          trigger={(props) => <Button variant="secondary" icon={<EllipsisVertical size={16} />} aria-label="Mais ações" {...props} />}
          actions={[
            { id: 'editar', label: 'Editar', icon: <Pencil />, onSelect: () => toast({ message: 'Editar ocorrência.' }) },
            { id: 'copiar', label: 'Duplicar', icon: <Copy />, onSelect: () => toast({ message: 'Ocorrência duplicada.' }) },
            { id: 'excluir', label: 'Excluir', icon: <Trash2 />, tone: 'danger', onSelect: () => setConfirm(true) },
          ]}
        />
      </Cluster>
      <Dialog open={confirm} onClose={() => setConfirm(false)} tone="danger" title="Excluir esta opção?" actions={<><Button variant="secondary" onClick={() => setConfirm(false)}>Cancelar</Button><Button variant="danger" onClick={() => { setConfirm(false); toast({ tone: 'success', message: 'Opção excluída.' }) }}>Excluir</Button></>}>
        Registros vinculados podem ser afetados. Esta ação não pode ser desfeita.
      </Dialog>
      <Dialog open={info} onClose={() => setInfo(false)} title="Opções sincronizadas com o Dataverse" actions={<Button onClick={() => setInfo(false)}>Entendi</Button>}>
        Alterações feitas aqui valem para todos os usuários do módulo.
      </Dialog>
    </Section>
  )
}

function MiscShowcase() {
  const [page, setPage] = useState(1)
  const [progress, setProgress] = useState(64)
  return (
    <Section name="Tooltip, Pagination, Skeleton, Spinner, Avatar, Breadcrumb e Progress" summary="Peças pequenas que completam as telas.">
      <Grid gap="4" min={260}>
        <Stack gap="3">
          <p className="showcase__label">Tooltip e Spinner</p>
          <Cluster gap="3">
            <Tooltip text="Atualiza a lista com os dados do Dataverse"><Button variant="secondary" icon={<Clock size={16} />} aria-label="Atualizar" /></Tooltip>
            <Spinner label="Carregando ocorrências" />
            <Avatar name="Marina Lopes" size="sm" /><Avatar name="Carlos Prado" /><Avatar name="Ana Ribeiro" size="lg" />
          </Cluster>
          <p className="showcase__label">Breadcrumb</p>
          <Breadcrumb items={[{ label: 'Operacional', href: '#/' }, { label: 'Ocorrências', href: '#/componentes' }, { label: 'OC-0412' }]} />
        </Stack>
        <Stack gap="3">
          <p className="showcase__label">Skeleton</p>
          <Cluster gap="3"><Skeleton shape="circle" /><Stack gap="2"><Skeleton width={180} /><Skeleton width={120} /></Stack></Cluster>
          <Skeleton shape="rect" height={56} />
          <p className="showcase__label">Progress</p>
          <Progress label="Ações concluídas" value={progress} tone={progress >= 100 ? 'success' : 'info'} />
          <Cluster gap="2"><Button size="compact" variant="secondary" onClick={() => setProgress((v) => Math.max(0, v - 16))}>−16</Button><Button size="compact" variant="secondary" onClick={() => setProgress((v) => Math.min(100, v + 16))}>+16</Button></Cluster>
        </Stack>
      </Grid>
      <p className="showcase__label">Pagination</p>
      <Pagination page={page} pageSize={20} total={128} noun="ocorrências" onChange={setPage} />
      <p className="showcase__label">BottomNav: aparece só no celular (até 820px), com até 5 atalhos</p>
      <BottomNav activeId="componentes" items={[{ id: 'inicio', label: 'Início', href: '#/cr40f_homebetinhos', icon: <Home /> }, { id: 'dashboard', label: 'Dashboard', href: '#/new_dashboard', icon: <LayoutDashboard /> }, { id: 'reservas', label: 'Reservas', href: '#/cr40f_reservadeveculos', icon: <Truck />, badge: 3 }, { id: 'componentes', label: 'Componentes', href: '#/componentes', icon: <Inbox /> }]} />
    </Section>
  )
}

const ALERT_TONES: AlertTone[] = ['info', 'success', 'warning', 'danger']

function AlertShowcase() {
  const toast = useToast()
  const [tone, setTone] = useState<AlertTone>('warning')
  const [withTitle, setWithTitle] = useState(true)
  const [dismissible, setDismissible] = useState(true)
  const [withAction, setWithAction] = useState(false)
  const [visible, setVisible] = useState(true)
  const texts: Record<AlertTone, { title: string; text: string }> = {
    info: { title: 'Opções sincronizadas com o Dataverse', text: 'Alterações valem para todos os usuários do módulo.' },
    success: { title: 'Ocorrência registrada', text: 'O responsável recebe o aviso por e-mail.' },
    warning: { title: 'Registros vinculados podem ser afetados', text: 'Confira o uso da opção antes de excluir.' },
    danger: { title: 'Não foi possível salvar', text: 'Revise os campos destacados e tente de novo.' },
  }

  return (
    <Section name="Alert" summary="Aviso na página (Alert) e aviso flutuante (Toast, via useToast), nos quatro tons de status.">
      <div className="showcase__stage showcase__stage--form" style={{ maxWidth: 560 }}>
        {visible ? (
          <Alert
            tone={tone}
            title={withTitle ? texts[tone].title : undefined}
            action={withAction ? <Button variant="secondary" size="compact" onClick={() => setVisible(false)}>Entendi</Button> : undefined}
            onDismiss={dismissible ? () => setVisible(false) : undefined}
          >
            {texts[tone].text}
          </Alert>
        ) : <Button variant="ghost" onClick={() => setVisible(true)}>Mostrar de novo</Button>}
      </div>
      <Cluster gap="4">
        <Choice label="tone" value={tone} options={ALERT_TONES} onChange={setTone} />
        <Toggle label="title" value={withTitle} onChange={setWithTitle} />
        <Toggle label="onDismiss" value={dismissible} onChange={setDismissible} />
        <Toggle label="action" value={withAction} onChange={setWithAction} />
      </Cluster>
      <p className="showcase__label">Toast: dispare e veja no topo da tela</p>
      <Cluster gap="3">
        <Button variant="secondary" onClick={() => toast({ tone: 'success', message: 'Ocorrência registrada.' })}>Sucesso (some em 4 s)</Button>
        <Button variant="secondary" onClick={() => toast({ tone: 'danger', message: 'Não foi possível salvar. Revise os campos destacados.' })}>Erro (fica até fechar)</Button>
        <Button variant="secondary" onClick={() => toast({ tone: 'info', message: 'Lista atualizada.' })}>Informação</Button>
      </Cluster>
    </Section>
  )
}

type Tema = 'light' | 'dark' | 'auto'
const TEMAS: { value: Tema; label: string }[] = [{ value: 'light', label: 'Claro' }, { value: 'dark', label: 'Escuro' }, { value: 'auto', label: 'Sistema' }]

/** Tema escuro é opt-in: `data-theme` no `<html>` ("dark" força, "auto" segue o sistema). */
function ThemeSwitcher() {
  // Lê o atributo atual: ao remontar (HMR), o seletor mostra o tema que a página está usando.
  const [tema, setTema] = useState<Tema>(() => {
    const atual = document.documentElement.dataset.theme
    return atual === 'dark' || atual === 'auto' ? atual : 'light'
  })
  const trocar = (proximo: Tema) => {
    document.documentElement.dataset.theme = proximo
    setTema(proximo)
  }
  return <SegmentedControl size="compact" aria-label="Tema" value={tema} onChange={trocar} options={TEMAS} />
}

/** Vitrine dos componentes de `@betinhos/ui`, só no `pnpm dev`. */
export function ComponentsPage() {
  return (
    <ToastProvider>
    <PageLayout eyebrow="Design System" title="Componentes" actions={<ThemeSwitcher />}>
      <Stack gap="4">
        <ButtonShowcase />
        <FieldShowcase />
        <SelectShowcase />
        <SearchBoxShowcase />
        <StatusBadgeShowcase />
        <AlertShowcase />
        <EmptyStateShowcase />
        <SegmentedShowcase />
        <SurfaceShowcase />
        <PageHeaderShowcase />
        <StatCardShowcase />
        <AlertCardShowcase />
        <MetricCardShowcase />
        <DateTileShowcase />
        <TableShowcase />
        <TableViewShowcase />
        <GradeEditavelShowcase />
        <ListaLongaShowcase />
        <AgruparServidorShowcase />
        <DayStripShowcase />
        <BlackBoxShowcase />
        <DrawerShowcase />
        <SheetShowcase />
        <UploadShowcase />
        <ChoiceShowcase />
        <ModuleNavShowcase />
        <TabsShowcase />
        <DialogMenuShowcase />
        <MiscShowcase />
        {PENDING.length ? (
          <Section name="Em revisão" summary="Ainda não são componentes React. Entram nesta página um a um, depois de revisados.">
            <ul className="showcase__pending">
              {PENDING.map((name) => <li key={name}>{name}</li>)}
            </ul>
          </Section>
        ) : null}
      </Stack>
    </PageLayout>
    </ToastProvider>
  )
}
