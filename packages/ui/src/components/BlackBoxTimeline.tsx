import { useId, useMemo, useState, type HTMLAttributes, type ReactNode } from 'react'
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

const TYPE_ORDER: BlackBoxStepType[] = ['tela', 'toque', 'rede', 'estado', 'erro', 'travamento']
const isFailure = (tipo: BlackBoxStepType) => tipo === 'erro' || tipo === 'travamento'

const decimal = (value: number) => value.toFixed(1).replace('.', ',')

const SECONDS_LIMIT = 59_950 // acima disso o arredondamento de uma casa já vira "60,0 s"

/** Tempo relativo ao erro: "-412 ms", "-12,4 s", "-1 min 05 s", "0 s" (o erro) ou "+1,2 s". */
export function formatBlackBoxTime(t: number): string {
  if (!Number.isFinite(t) || t === 0) return '0 s'
  const sign = t < 0 ? '-' : '+'
  const abs = Math.abs(t)
  if (abs < 1000) return `${sign}${Math.round(abs)} ms`
  if (abs < SECONDS_LIMIT) return `${sign}${decimal(abs / 1000)} s`
  const total = Math.round(abs / 1000)
  return `${sign}${Math.floor(total / 60)} min ${String(total % 60).padStart(2, '0')} s`
}

function spokenTime(t: number): string {
  if (!Number.isFinite(t) || t === 0) return 'no momento do erro'
  const abs = Math.abs(t)
  let text: string
  if (abs < 1000) text = `${Math.round(abs)} milissegundos`
  else if (abs < SECONDS_LIMIT) text = `${decimal(abs / 1000)} segundos`
  else {
    const total = Math.round(abs / 1000)
    text = `${Math.floor(total / 60)} minutos e ${total % 60} segundos`
  }
  return `${text} ${t < 0 ? 'antes' : 'depois'} do erro`
}

/** Momento do erro em America/Sao_Paulo: "30/11/2026 09:12:18"; o texto original quando a data é inválida. */
export function formatBlackBoxMoment(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Sao_Paulo' }).format(date).replace(',', '')
}

/** JSON do arquivo da caixa-preta, formatado. */
export function blackBoxToJson(blackBox: BlackBox): string {
  return JSON.stringify(blackBox, null, 2)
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
    setTimeout(() => URL.revokeObjectURL(url), 0)
  } catch { /* sem Blob ou sem DOM: nada a baixar */ }
}

const Glyph = ({ children }: { children: ReactNode }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>
)
const DEFAULT_ICONS: Record<BlackBoxStepType, ReactNode> = {
  tela: <Glyph><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></Glyph>,
  toque: <Glyph><path d="M5 3l14 7-6 2-2 6z" /></Glyph>,
  rede: <Glyph><path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3" /></Glyph>,
  estado: <Glyph><path d="M8 4c-2 0-3 1-3 3v2c0 1-1 3-2 3 1 0 2 2 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 3 2 3-1 0-2 2-2 3v2c0 2-1 3-3 3" /></Glyph>,
  erro: <Glyph><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18h.01" /></Glyph>,
  travamento: <Glyph><path d="M6 3h12M6 21h12M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4" /></Glyph>,
}
const DownloadIcon = <Glyph><path d="M12 3v12M7 11l5 5 5-5M4 21h16" /></Glyph>

/**
 * Visor da caixa-preta de um erro: os passos em ordem com o tempo relativo ao erro, ícone por tipo, filtro por tipo,
 * retrato do estado recolhível e "Baixar JSON". Ocupa a largura do contêiner, então serve dentro de um Drawer.
 */
export function BlackBoxTimeline({ blackBox, onDownload, icons, className, ...rest }: BlackBoxTimelineProps) {
  const [selected, setSelected] = useState<BlackBoxStepType[]>([])
  const snapshotId = useId()
  const steps = useMemo(() => (blackBox ? [...blackBox.passos].sort((a, b) => a.t - b.t) : []), [blackBox])
  const json = useMemo(() => (blackBox ? blackBoxToJson(blackBox) : ''), [blackBox])
  const snapshot = useMemo(() => {
    if (!blackBox || blackBox.retrato === undefined) return ''
    try { return JSON.stringify(blackBox.retrato, null, 2) ?? '' } catch { return '' }
  }, [blackBox])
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

  const present = TYPE_ORDER.filter((tipo) => steps.some((step) => step.tipo === tipo))
  const visible = selected.length ? steps.filter((step) => selected.includes(step.tipo)) : steps
  const toggle = (tipo: BlackBoxStepType) => setSelected((current) => (current.includes(tipo) ? current.filter((item) => item !== tipo) : [...current, tipo]))
  const download = () => (onDownload ? onDownload(blackBox, json) : downloadInBrowser(blackBox, json))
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
            {present.map((tipo) => (
              <button
                key={tipo}
                type="button"
                className="bt-bbx__filter"
                aria-pressed={selected.includes(tipo)}
                onClick={() => toggle(tipo)}
              >
                {BLACK_BOX_TYPE_LABELS[tipo]}
                <span className="bt-bbx__filter-count">{steps.filter((step) => step.tipo === tipo).length}</span>
              </button>
            ))}
            {selected.length ? <button type="button" className="bt-bbx__filter bt-bbx__filter--clear" onClick={() => setSelected([])}>Mostrar todos</button> : null}
          </div>

          {visible.length === 0 ? (
            <EmptyState compact title="Nenhum passo deste tipo" />
          ) : (
            <ol className="bt-bbx__steps" aria-label={`Passos até o erro, ${visible.length} de ${steps.length}`}>
              {visible.map((step, index) => (
                <li key={`${step.t}-${index}`} className={['bt-bbx__step', `bt-bbx__step--${step.tipo}`, isFailure(step.tipo) && 'bt-bbx__step--fail'].filter(Boolean).join(' ')}>
                  <span className="bt-bbx__time">
                    <span aria-hidden="true">{formatBlackBoxTime(step.t)}</span>
                    <span className="bt-sr-only">{spokenTime(step.t)}</span>
                  </span>
                  <span className="bt-bbx__dot" aria-hidden="true">{icons?.[step.tipo] ?? DEFAULT_ICONS[step.tipo]}</span>
                  <span className="bt-bbx__text">
                    <span className="bt-sr-only">{BLACK_BOX_TYPE_LABELS[step.tipo]}: </span>
                    <span className="bt-bbx__label">{step.rotulo}</span>
                    {step.detalhe ? <span className="bt-bbx__detail">{step.detalhe}</span> : null}
                  </span>
                  {isFailure(step.tipo) ? <StatusBadge tone="danger" className="bt-bbx__badge">{BLACK_BOX_TYPE_LABELS[step.tipo]}</StatusBadge> : null}
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      <details className="bt-bbx__snapshot">
        <summary id={snapshotId}>Retrato do estado</summary>
        {snapshot ? (
          <pre className="bt-bbx__json" tabIndex={0} aria-labelledby={snapshotId}><code>{snapshot}</code></pre>
        ) : (
          <p className="bt-bbx__none">Este erro não trouxe retrato do estado.</p>
        )}
      </details>
    </section>
  )
}
