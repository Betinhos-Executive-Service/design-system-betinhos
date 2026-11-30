import type { HTMLAttributes, ReactNode } from 'react'

export type DayStripState = 'used' | 'unused' | 'error' | 'nodata'

export type DayStripDay = {
  /** Dia no formato AAAA-MM-DD (calendário, sem fuso). */
  date: string
  state: DayStripState
  /** Complemento lido junto do estado: "3 erros". */
  detail?: string
}

export type DayStripProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Os dias na ordem em que aparecem (do mais antigo ao mais recente). A quantidade é de quem chama: 14 numa tabela, 30 numa gaveta. */
  days: DayStripDay[]
  /** `compact` (barras estreitas, cabem numa célula de tabela) ou `default` (quadradinhos que dividem a largura). */
  size?: 'compact' | 'default'
  /** Texto fixo à direita da faixa, ex.: "23/30". */
  summary?: ReactNode
  /** Mostra a legenda dos quatro estados abaixo da faixa. */
  legend?: boolean
}

/** Texto lido (e mostrado na dica) por estado; também usado na legenda. */
export const DAY_STRIP_STATE_LABELS: Record<DayStripState, string> = {
  used: 'usou',
  unused: 'não usou',
  error: 'com erro',
  nodata: 'sem dado',
}

const STATES: DayStripState[] = ['used', 'unused', 'error', 'nodata']
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** "seg., 30/11/2026" a partir de AAAA-MM-DD; texto original quando a data é inválida. */
export function dayStripDateLabel(date: string): string {
  const match = DATE.exec(date)
  if (!match) return date
  const [, year, month, day] = match
  const instant = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  // Date.UTC rola o mês 13 para janeiro do ano seguinte: confere ano, mês e dia de volta.
  if (Number.isNaN(instant.getTime()) || instant.getUTCFullYear() !== Number(year) || instant.getUTCMonth() !== Number(month) - 1 || instant.getUTCDate() !== Number(day)) return date
  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' }).format(instant)
  return `${weekday}, ${day}/${month}/${year}`
}

/** Frase de um dia para leitor de tela e dica: data, estado e detalhe. */
export function dayStripLabel(day: DayStripDay): string {
  return [dayStripDateLabel(day.date), DAY_STRIP_STATE_LABELS[day.state], day.detail].filter(Boolean).join(', ')
}

/**
 * Faixa de dias de uso: um quadradinho por dia. O estado não depende só da cor: usou é cheio, não usou é vazio,
 * com erro é cheio com um ponto e sem dado é tracejado. Cada dia é uma imagem com `aria-label` de data e estado.
 */
export function DayStrip({ days, size = 'default', summary, legend = false, className, 'aria-label': ariaLabel, ...rest }: DayStripProps) {
  return (
    <div className={['bt-daystrip', `bt-daystrip--${size}`, className].filter(Boolean).join(' ')} {...rest}>
      <div className="bt-daystrip__row">
        <ol className="bt-daystrip__days" aria-label={ariaLabel ?? `Dias de uso, ${days.length} dias`}>
          {days.map((day, index) => {
            const label = dayStripLabel(day)
            return (
              <li key={`${day.date}-${index}`} className="bt-daystrip__item">
                <span className={`bt-daystrip__cell bt-daystrip__cell--${day.state}`} role="img" aria-label={label} title={label} />
              </li>
            )
          })}
        </ol>
        {summary != null ? <span className="bt-daystrip__summary">{summary}</span> : null}
      </div>
      {legend ? (
        <ul className="bt-daystrip__legend" aria-label="Legenda da faixa de dias">
          {STATES.map((state) => (
            <li key={state} className="bt-daystrip__legend-item">
              <span className={`bt-daystrip__cell bt-daystrip__cell--${state}`} aria-hidden="true" />
              {DAY_STRIP_STATE_LABELS[state]}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
