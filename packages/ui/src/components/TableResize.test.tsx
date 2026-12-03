// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defaultConfig, type ViewConfig } from '../tableView/config'
import { Table, fitWidths, tableViewColumns, viewLayout, type TableColumn } from './Table'

type Row = { id: string; nome: string; status: string }
const rows: Row[] = [{ id: '1', nome: 'Ana', status: 'Ativo' }]
const columns: TableColumn<Row>[] = [
  { key: 'nome', header: 'Nome', cell: (r) => r.nome },
  { key: 'status', header: 'Status', cell: (r) => r.status, defaultWidth: 100 },
]
const defs = tableViewColumns(columns)

function Harness({ spy, fit }: { spy: (c: ViewConfig) => void; fit?: boolean }) {
  const [config, setConfig] = useState(defaultConfig(defs))
  return <Table columns={columns} rows={rows} rowKey={(r) => r.id} view={{ config, fit, onChange: (fn) => setConfig((c) => { const next = fn(c); spy(next); return next }) }} />
}
const handle = () => screen.getByRole('separator', { name: 'Largura de Status' })
const table = () => handle().closest<HTMLElement>('.bt-table')!
const frame = () => act(() => { vi.runAllTimers() })
const tracked = () => Array.from(table().querySelectorAll<HTMLElement>('.bt-table__head, .bt-table__row'))
const inline = (el: HTMLElement) => el.style.getPropertyValue('grid-template-columns')

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout'] })
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
})
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals() })

it('arrastar a largura muda só o estilo e grava a visão uma vez, ao soltar', () => {
  const spy = vi.fn()
  render(<Harness spy={spy} />)
  const before = table().style.getPropertyValue('--bt-table-columns')
  fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 500 })
  expect(document.documentElement.classList.contains('bt-resizing')).toBe(true)
  fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 520 })
  fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 540 })
  frame()
  expect(spy).not.toHaveBeenCalled()
  // Durante o arraste a trilha vai em linha no cabeçalho e nas linhas; a variável herdada da tabela não muda.
  expect(tracked().length).toBe(2)
  for (const el of tracked()) expect(inline(el)).toContain('140px')
  expect(table().style.getPropertyValue('--bt-table-columns')).toBe(before)
  fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 540 })
  expect(table().style.getPropertyValue('--bt-table-columns')).toContain('140px')
  for (const el of tracked()) expect(inline(el)).toBe('')
  expect(spy).toHaveBeenCalledTimes(1)
  expect(spy.mock.calls[0][0].columns.find((c: { key: string }) => c.key === 'status').width).toBe(140)
  expect(document.documentElement.classList.contains('bt-resizing')).toBe(false)
  expect(handle().getAttribute('aria-valuenow')).toBe('140')
})

it('Esc durante o arraste devolve a largura de antes sem gravar', () => {
  const spy = vi.fn()
  render(<Harness spy={spy} />)
  const before = table().style.getPropertyValue('--bt-table-columns')
  fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 500 })
  fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 600 })
  frame()
  for (const el of tracked()) expect(inline(el)).toContain('200px')
  fireEvent.keyDown(window, { key: 'Escape' })
  fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 600 })
  expect(spy).not.toHaveBeenCalled()
  expect(table().style.getPropertyValue('--bt-table-columns')).toBe(before)
  for (const el of tracked()) expect(inline(el)).toBe('')
})

it('apertar e soltar sem mover não põe estilo em linha', () => {
  render(<Harness spy={vi.fn()} />)
  fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 500 })
  frame()
  for (const el of tracked()) expect(inline(el)).toBe('')
  fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 500 })
  for (const el of tracked()) expect(inline(el)).toBe('')
})

it('linha montada no meio do arraste recebe a trilha no quadro seguinte', async () => {
  render(<Harness spy={vi.fn()} />)
  fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 500 })
  fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 540 })
  frame()
  const late = document.createElement('div')
  late.className = 'bt-table__row'
  handle().closest('.bt-table__head')!.parentElement!.appendChild(late)
  await act(async () => { await Promise.resolve() })
  frame()
  expect(inline(late)).toContain('140px')
  fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 540 })
  expect(inline(late)).toBe('')
  late.remove()
})

it('com fit, arrastar para a direita grava uma largura que desenha a coluna mais larga', () => {
  const spy = vi.fn()
  render(<Harness spy={spy} fit />)
  const head = handle().closest<HTMLElement>('.bt-table__head')!
  const real = globalThis.getComputedStyle
  // Status (100 na visão) desenhada com 80: as duas colunas encolhidas, sem sobra na última trilha.
  vi.stubGlobal('getComputedStyle', (el: Element, pseudo?: string | null) => el === head ? { gridTemplateColumns: '200px 80px 0px' } : real(el, pseudo))
  fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 500 })
  fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 520 })
  fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 520 })
  const config: ViewConfig = spy.mock.calls[0][0]
  const widths = viewLayout(columns, config, false, { fit: true }).placed.map((p) => p.width)
  // Gravar 100 (80 desenhados + 20) deixava a coluna nos mesmos 80: a largura gravada tem de desenhar 100.
  expect(widths[1]).toBeGreaterThan(100)
  expect(Math.abs(fitWidths(widths, 280)[1] - 100)).toBeLessThan(1)
})

it('com fit, as linhas recebem a trilha que o cabeçalho resolveu em px', () => {
  render(<Harness spy={vi.fn()} fit />)
  const head = handle().closest<HTMLElement>('.bt-table__head')!
  const real = globalThis.getComputedStyle
  vi.stubGlobal('getComputedStyle', (el: Element, pseudo?: string | null) => el === head ? { gridTemplateColumns: '210.5px 133px 40px' } : real(el, pseudo))
  fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 500 })
  fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 540 })
  frame()
  for (const el of tracked()) if (el !== head) expect(inline(el)).toBe('210.5px 133px 40px')
  fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 540 })
  for (const el of tracked()) expect(inline(el)).toBe('')
})
