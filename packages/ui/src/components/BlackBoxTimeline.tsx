import { useId, useMemo, useState, type HTMLAttributes, type ReactNode, type SyntheticEvent } from 'react'
import { Button } from './Button'
import { EmptyState } from './EmptyState'
import { StatusBadge } from './StatusBadge'

export type BlackBoxStepType = 'tela' | 'toque' | 'rede' | 'estado' | 'erro' | 'travamento'

export type BlackBoxStep = {
  /** Milissegundos em relação ao momento do erro: negativo = antes (-12400), 0 = o erro, positivo = depois. */
  t: number
  tipo: BlackBoxStepType
  /** O que aconteceu, curto: "Tocou Finalizar serviço". */
  rotulo: string
  /** Complemento curto: "200 · 412 ms · 14 itens". Nada de valor pessoal: o JSON já chega redigido. */
  detalhe?: string
}

/** A caixa-preta de um erro: os últimos passos do aparelho e um retrato do estado, já redigidos. */
export type BlackBox = {
  /** Versão do app que gerou o erro, ex.: "v2.1.861". */
  versao: string
  /** Versão do formato deste arquivo; 1 quando omitida. */
  formato?: number
  sessao: string
  aparelho: string
  /** Momento do erro em ISO 8601. */
  erroEm: string
  /** Assinatura que agrupa erros iguais. */
  assinatura: string
  passos: BlackBoxStep[]
  /** Retrato do estado no erro (JSON já redigido; qualquer estrutura serializável). */
  retrato: unknown
}

export type BlackBoxTimelineProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /** Sem caixa-preta (`null` ou `undefined`) mostra o estado vazio. */
  blackBox: BlackBox | null | undefined
  /** Chamado pelo botão "Baixar JSON" com o arquivo inteiro (todos os passos, sem o filtro) e o texto. Sem ele, baixa pelo navegador. */
  onDownload?: (blackBox: BlackBox, json: string) => void
  /** Troca o ícone de um ou mais tipos (Lucide de 14 px, por exemplo). */
  icons?: Partial<Record<BlackBoxStepType, ReactNode>>
}

export const BLACK_BOX_TYPE_LABELS: Record<BlackBoxStepType, string> = {
  tela: 'Tela',
  toque: 'Toque',
  rede: 'Rede',
  estado: 'Estado',
  erro: 'Erro',
  travamento: 'Travamento',
}

/** Tipo desconhecido (arquivo de um app mais novo) vira "outro": ícone genérico e rótulo "Outro". */
type StepKind = BlackBoxStepType | 'outro'

const TYPE_ORDER: StepKind[] = ['tela', 'toque', 'rede', 'estado', 'erro', 'travamento', 'outro']
const kindLabel = (kind: StepKind) => (kind === 'outro' ? 'Outro' : BLACK_BOX_TYPE_LABELS[kind])
const kindOf = (tipo: unknown): StepKind => (typeof tipo === 'string' && tipo !== 'outro' && TYPE_ORDER.includes(tipo as StepKind) ? (tipo as StepKind) : 'outro')
const isFailure = (kind: StepKind) => kind === 'erro' || kind === 'travamento'
const hasTime = (t: unknown): t is number => typeof t === 'number' && Number.isFinite(t)

/** Tamanho (em caracteres, ~bytes) a partir do qual o retrato aparece cortado na tela; o JSON baixado vem inteiro. */
export const BLACK_BOX_SNAPSHOT_LIMIT = 200 * 1024

const decimal = (value: number) => value.toFixed(1).replace('.', ',')

const SECONDS_LIMIT = 59_950 // acima disso o arredondamento de uma casa já vira "60,0 s"

/** Tempo relativo ao erro: "-412 ms", "-12,4 s", "-1 min 05 s", "0 s" (o erro), "+1,2 s" ou "—" quando o passo veio sem tempo. */
export function formatBlackBoxTime(t: number): string {
  if (!hasTime(t)) return '—'
  const abs = Math.abs(t)
  const ms = Math.round(abs)
  if (ms === 0) return '0 s' // sem "-0 ms"
  const sign = t < 0 ? '-' : '+'
  if (ms < 1000) return `${sign}${ms} ms`
  if (abs < SECONDS_LIMIT) return `${sign}${decimal(abs / 1000)} s` // 999,6 ms vira "-1,0 s", nunca "-1000 ms"
  const total = Math.round(abs / 1000)
  return `${sign}${Math.floor(total / 60)} min ${String(total % 60).padStart(2, '0')} s`
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

function spokenTime(t: unknown): string {
  if (!hasTime(t)) return 'sem tempo registrado'
  const abs = Math.abs(t)
  const ms = Math.round(abs)
  if (ms === 0) return 'no momento do erro'
  let text: string
  if (ms < 1000) text = plural(ms, 'milissegundo', 'milissegundos')
  else if (abs < SECONDS_LIMIT) {
    const seconds = Math.round(abs / 100) / 10 // uma casa; abaixo de 2 fica no singular
    text = `${String(seconds).replace('.', ',')} ${seconds < 2 ? 'segundo' : 'segundos'}`
  } else {
    const total = Math.round(abs / 1000)
    const minutes = plural(Math.floor(total / 60), 'minuto', 'minutos')
    text = total % 60 ? `${minutes} e ${plural(total % 60, 'segundo', 'segundos')}` : minutes
  }
  return `${text} ${t < 0 ? 'antes' : 'depois'} do erro`
}

/** Momento do erro em America/Sao_Paulo: "30/11/2026 09:12:18"; o texto original quando a data é inválida. */
export function formatBlackBoxMoment(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Sao_Paulo' }).format(date).replace(',', '')
}

/** JSON formatado que nunca lança: BigInt vira texto, referência circular vira "[circular]"; `undefined` quando nada serializa. */
function safeStringify(value: unknown): string | undefined {
  const ancestors: unknown[] = []
  try {
    return JSON.stringify(value, function (this: unknown, _key, item: unknown) {
      if (typeof item === 'bigint') return item.toString()
      if (typeof item !== 'object' || item === null) return item
      while (ancestors.length && ancestors[ancestors.length - 1] !== this) ancestors.pop()
      if (ancestors.includes(item)) return '[circular]'
      ancestors.push(item)
      return item
    }, 2)
  } catch {
    return undefined
  }
}

/** JSON do arquivo da caixa-preta, formatado. Nunca lança: se algo não serializa, o arquivo leva a mensagem do problema. */
export function blackBoxToJson(blackBox: BlackBox): string {
  return safeStringify(blackBox) ?? JSON.stringify({ erro: 'Não foi possível gerar o JSON desta caixa-preta.' }, null, 2)
}

/** Nome do arquivo baixado: caixa-preta-<sessão>-<assinatura>.json, só com letras, números e hífen. */
export function blackBoxFileName(blackBox: BlackBox): string {
  const part = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 12)
  return ['caixa-preta', part(blackBox.sessao), part(blackBox.assinatura)].filter(Boolean).join('-') + '.json'
}

function downloadInBrowser(blackBox: BlackBox, json: string) {
  try {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = blackBoxFileName(blackBox)
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000) // dá tempo ao navegador de iniciar o download
  } catch { /* sem Blob ou sem DOM: nada a baixar */ }
}

const Glyph = ({ children }: { children: ReactNode }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>
)
const DEFAULT_ICONS: Record<StepKind, ReactNode> = {
  tela: <Glyph><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></Glyph>,
  toque: <Glyph><path d="M5 3l14 7-6 2-2 6z" /></Glyph>,
  rede: <Glyph><path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3" /></Glyph>,
  estado: <Glyph><path d="M8 4c-2 0-3 1-3 3v2c0 1-1 3-2 3 1 0 2 2 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 3 2 3-1 0-2 2-2 3v2c0 2-1 3-3 3" /></Glyph>,
  erro: <Glyph><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18h.01" /></Glyph>,
  travamento: <Glyph><path d="M6 3h12M6 21h12M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4" /></Glyph>,
  outro: <Glyph><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></Glyph>,
}
const DownloadIcon = <Glyph><path d="M12 3v12M7 11l5 5 5-5M4 21h16" /></Glyph>

/**
 * Visor da caixa-preta de um erro: os passos em ordem com o tempo relativo ao erro, ícone por tipo, filtro por tipo,
 * retrato do estado recolhível e "Baixar JSON". Ocupa a largura do contêiner, então serve dentro de um Drawer.
 */
export function BlackBoxTimeline({ blackBox, onDownload, icons, className, ...rest }: BlackBoxTimelineProps) {
  const [selected, setSelected] = useState<StepKind[]>([])
  const [snapshotOpen, setSnapshotOpen] = useState(false)
  const snapshotId = useId()
  const steps = useMemo(() => {
    const list = blackBox && Array.isArray(blackBox.passos) ? blackBox.passos.filter((step) => step && typeof step === 'object') : []
    const at = (step: BlackBoxStep) => (hasTime(step.t) ? step.t : Number.POSITIVE_INFINITY) // sem tempo vai para o fim
    return list.map((step) => ({ step, kind: kindOf(step.tipo) })).sort((a, b) => (at(a.step) === at(b.step) ? 0 : at(a.step) < at(b.step) ? -1 : 1))
  }, [blackBox])
  // O retrato só é formatado com o <details> aberto: fechado, o render não paga o JSON.
  const snapshot = useMemo(() => {
    if (!snapshotOpen || !blackBox || blackBox.retrato === undefined) return null
    const text = safeStringify(blackBox.retrato) ?? ''
    return text.length > BLACK_BOX_SNAPSHOT_LIMIT ? { text: text.slice(0, BLACK_BOX_SNAPSHOT_LIMIT), truncated: true } : { text, truncated: false }
  }, [snapshotOpen, blackBox])
  const rootClass = ['bt-bbx', className].filter(Boolean).join(' ')

  if (!blackBox) {
    return (
      <section className={rootClass} aria-label="Caixa-preta" {...rest}>
        <EmptyState compact title="Sem caixa-preta para este erro">
          Só os erros graves enviam o rastro dos últimos passos, e só na primeira ocorrência de cada tipo na sessão.
        </EmptyState>
      </section>
    )
  }

  const present = TYPE_ORDER.filter((kind) => steps.some((item) => item.kind === kind))
  const visible = selected.length ? steps.filter((item) => selected.includes(item.kind)) : steps
  const toggle = (tipo: StepKind) => setSelected((current) => (current.includes(tipo) ? current.filter((item) => item !== tipo) : [...current, tipo]))
  const download = () => {
    const json = blackBoxToJson(blackBox) // só no clique
    if (onDownload) onDownload(blackBox, json)
    else downloadInBrowser(blackBox, json)
  }
  const onSnapshotToggle = (event: SyntheticEvent<HTMLDetailsElement>) => setSnapshotOpen(event.currentTarget.open)
  const meta: [string, string][] = [
    ['Erro em', formatBlackBoxMoment(blackBox.erroEm)],
    ['Versão', blackBox.versao],
    ['Aparelho', blackBox.aparelho],
    ['Sessão', blackBox.sessao],
    ['Assinatura', blackBox.assinatura],
  ]

  return (
    <section className={rootClass} aria-label="Caixa-preta" {...rest}>
      <header className="bt-bbx__head">
        <dl className="bt-bbx__meta">
          {meta.map(([term, value]) => (
            <div key={term} className="bt-bbx__meta-item">
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Button variant="secondary" size="compact" icon={DownloadIcon} onClick={download}>Baixar JSON</Button>
      </header>

      {steps.length === 0 ? (
        <EmptyState compact title="Nenhum passo registrado">O erro chegou sem rastro: o aparelho não tinha passos guardados.</EmptyState>
      ) : (
        <>
          <div className="bt-bbx__filters" role="group" aria-label="Filtrar passos por tipo">
            {present.map((kind) => (
              <button
                key={kind}
                type="button"
                className="bt-bbx__filter"
                aria-pressed={selected.includes(kind)}
                onClick={() => toggle(kind)}
              >
                {kindLabel(kind)}
                <span className="bt-bbx__filter-count">{steps.filter((item) => item.kind === kind).length}</span>
              </button>
            ))}
            {selected.length ? <button type="button" className="bt-bbx__filter bt-bbx__filter--clear" onClick={() => setSelected([])}>Mostrar todos</button> : null}
          </div>

          {visible.length === 0 ? (
            <EmptyState compact title="Nenhum passo deste tipo" />
          ) : (
            <ol className="bt-bbx__steps" aria-label={`Passos até o erro, ${visible.length} de ${steps.length}`}>
              {visible.map(({ step, kind }, index) => (
                <li key={`${index}-${String(step.t)}`} className={['bt-bbx__step', `bt-bbx__step--${kind}`, isFailure(kind) && 'bt-bbx__step--fail'].filter(Boolean).join(' ')}>
                  <span className="bt-bbx__time">
                    <span aria-hidden="true">{formatBlackBoxTime(step.t)}</span>
                    <span className="bt-sr-only">{spokenTime(step.t)}</span>
                  </span>
                  <span className="bt-bbx__dot" aria-hidden="true">{(kind !== 'outro' ? icons?.[kind] : undefined) ?? DEFAULT_ICONS[kind]}</span>
                  <span className="bt-bbx__text">
                    <span className="bt-sr-only">{kindLabel(kind)}: </span>
                    <span className="bt-bbx__label">{step.rotulo}</span>
                    {step.detalhe ? <span className="bt-bbx__detail">{step.detalhe}</span> : null}
                  </span>
                  {isFailure(kind) ? <StatusBadge tone="danger" className="bt-bbx__badge">{kindLabel(kind)}</StatusBadge> : null}
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      <details className="bt-bbx__snapshot" onToggle={onSnapshotToggle}>
        <summary id={snapshotId}>Retrato do estado</summary>
        {blackBox.retrato === undefined || (snapshotOpen && snapshot && !snapshot.text) ? (
          <p className="bt-bbx__none">Este erro não trouxe retrato do estado.</p>
        ) : snapshot ? (
          <>
            {snapshot.truncated ? <p className="bt-bbx__notice" role="note">Retrato grande: mostrando os primeiros 200 KB; baixe o JSON para ver tudo</p> : null}
            <pre className="bt-bbx__json" role="region" tabIndex={0} aria-labelledby={snapshotId}><code>{snapshot.text}</code></pre>
          </>
        ) : null}
      </details>
    </section>
  )
}
