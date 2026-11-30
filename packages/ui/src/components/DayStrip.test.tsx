// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { DAY_STRIP_STATE_LABELS, DayStrip, dayStripDateLabel, dayStripLabel, type DayStripDay } from './DayStrip'

afterEach(cleanup)

const days: DayStripDay[] = [
  { date: '2026-11-27', state: 'used' },
  { date: '2026-11-28', state: 'unused' },
  { date: '2026-11-29', state: 'error', detail: '3 erros' },
  { date: '2026-11-30', state: 'nodata' },
]

it('uma imagem por dia, com data e estado no aria-label (não só a cor)', () => {
  render(<DayStrip days={days} />)
  expect(screen.getAllByRole('img')).toHaveLength(4)
  expect(screen.getByRole('img', { name: 'sex., 27/11/2026, usou' })).not.toBeNull()
  expect(screen.getByRole('img', { name: 'sáb., 28/11/2026, não usou' })).not.toBeNull()
  expect(screen.getByRole('img', { name: 'dom., 29/11/2026, com erro, 3 erros' })).not.toBeNull()
  expect(screen.getByRole('img', { name: 'seg., 30/11/2026, sem dado' })).not.toBeNull()
})

it('a lista tem nome com a quantidade de dias e aceita outro', () => {
  const { rerender } = render(<DayStrip days={days} />)
  expect(screen.getByRole('list', { name: 'Dias de uso, 4 dias' })).not.toBeNull()
  rerender(<DayStrip days={days} aria-label="Uso de Ana" />)
  expect(screen.getByRole('list', { name: 'Uso de Ana' })).not.toBeNull()
})

it('cada estado ganha uma classe própria e o tamanho vira modificador', () => {
  const { container } = render(<DayStrip days={days} size="compact" />)
  expect(container.firstElementChild?.className).toContain('bt-daystrip--compact')
  for (const state of ['used', 'unused', 'error', 'nodata']) {
    expect(container.querySelector(`.bt-daystrip__cell--${state}`)).not.toBeNull()
  }
  expect(render(<DayStrip days={days} />).container.firstElementChild?.className).toContain('bt-daystrip--default')
})

it('aceita 14 e 30 dias', () => {
  const make = (n: number): DayStripDay[] => Array.from({ length: n }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, state: 'used' }))
  const { rerender } = render(<DayStrip days={make(14)} size="compact" />)
  expect(screen.getAllByRole('img')).toHaveLength(14)
  rerender(<DayStrip days={make(30)} />)
  expect(screen.getAllByRole('img')).toHaveLength(30)
})

it('resumo à direita e legenda com os quatro estados', () => {
  render(<DayStrip days={days} summary="23/30" legend />)
  expect(screen.getByText('23/30')).not.toBeNull()
  const legend = screen.getByRole('list', { name: 'Legenda da faixa de dias' })
  for (const label of Object.values(DAY_STRIP_STATE_LABELS)) expect(within(legend).getByText(label)).not.toBeNull()
})

it('sem legenda nem resumo por padrão', () => {
  const { container } = render(<DayStrip days={days} />)
  expect(container.querySelector('.bt-daystrip__legend')).toBeNull()
  expect(container.querySelector('.bt-daystrip__summary')).toBeNull()
})

it('mês ou dia fora do calendário volta o texto original', () => {
  expect(dayStripDateLabel('2026-13-05')).toBe('2026-13-05') // o mês 13 rolava para janeiro do ano seguinte
  expect(dayStripDateLabel('2026-00-10')).toBe('2026-00-10')
  expect(dayStripDateLabel('2026-12-32')).toBe('2026-12-32')
  expect(dayStripDateLabel('2026-12-31')).toBe('qui., 31/12/2026')
  render(<DayStrip days={[{ date: '2026-13-05', state: 'used' }]} />)
  expect(screen.getByRole('img', { name: '2026-13-05, usou' })).not.toBeNull()
})

it('data inválida volta o texto original', () => {
  expect(dayStripDateLabel('2026-02-31')).toBe('2026-02-31')
  expect(dayStripDateLabel('ontem')).toBe('ontem')
  expect(dayStripLabel({ date: 'ontem', state: 'used' })).toBe('ontem, usou')
})
