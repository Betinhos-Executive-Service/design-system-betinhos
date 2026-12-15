// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ColumnFilter } from './ColumnFilter'
import type { FilterCondition, FilterField } from './filters'

const cliente: FilterField = {
  key: 'cliente', label: 'Cliente', kind: 'choice',
  options: ['Ágora', 'Banco Sul', 'Lumen', 'Zênite'].map((n) => ({ value: n, label: n })),
}
const em = (...nomes: string[]): FilterCondition => ({ type: 'condition', id: 'rapido-cliente', field: 'cliente', op: 'in', values: nomes.map((n) => ({ value: n, label: n })) })

beforeEach(() => { vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const mount = (value?: FilterCondition) => {
  const anchor = document.createElement('button')
  document.body.appendChild(anchor)
  const onChange = vi.fn()
  const onClose = vi.fn()
  const view = render(<ColumnFilter anchor={anchor} field={cliente} value={value} onChange={onChange} onClose={onClose} />)
  return { onChange, onClose, view }
}
const box = (name: string) => screen.getByRole('checkbox', { name, hidden: true }) as HTMLInputElement
const nomes = () => screen.getAllByRole('checkbox', { hidden: true }).map((el) => el.closest('label')?.textContent)

const clique = (name: string) => fireEvent.click(screen.getByRole('button', { name, hidden: true }))

it('mostra as opções no painel, com a busca marcada para o foco e o Aplicar', () => {
  mount()
  expect(nomes()).toEqual(['Ágora', 'Banco Sul', 'Lumen', 'Zênite'])
  // O foco na busca ao abrir é provado no navegador (verificar-tabela-filtros): no jsdom o popover não fica visível.
  expect(screen.getByRole('textbox', { name: 'Buscar em Cliente', hidden: true }).hasAttribute('data-autofocus')).toBe(true)
  expect(screen.queryByRole('button', { name: 'Concluir', hidden: true })).toBeNull()
})

it('marcar várias não filtra nem fecha; Aplicar grava todas e fecha', () => {
  const { onChange, onClose } = mount()
  fireEvent.click(box('Lumen'))
  fireEvent.click(box('Ágora'))
  expect(onChange).not.toHaveBeenCalled()
  expect(onClose).not.toHaveBeenCalled()
  expect(box('Lumen').checked && box('Ágora').checked).toBe(true)
  clique('Aplicar')
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenLastCalledWith(em('Lumen', 'Ágora'))
  expect(onClose).toHaveBeenCalledTimes(1)
})

it('sem nada marcado e sem filtro, Aplicar fica desabilitado', () => {
  mount()
  expect((screen.getByRole('button', { name: 'Aplicar', hidden: true }) as HTMLButtonElement).disabled).toBe(true)
})

it('desmarcar tudo de um filtro ativo e Aplicar tira o filtro', () => {
  const { onChange } = mount(em('Lumen'))
  fireEvent.click(box('Lumen'))
  clique('Aplicar')
  expect(onChange).toHaveBeenLastCalledWith(null)
})

it('Enter na busca marca a única opção que sobrou (sem acento) e limpa a busca', () => {
  const { onChange } = mount()
  const busca = screen.getByRole('textbox', { name: 'Buscar em Cliente', hidden: true }) as HTMLInputElement
  fireEvent.change(busca, { target: { value: 'agora' } })
  expect(nomes()).toEqual(['Ágora'])
  fireEvent.keyDown(busca, { key: 'Enter' })
  expect(box('Ágora').checked).toBe(true)
  expect(busca.value).toBe('')
  expect(onChange).not.toHaveBeenCalled()
})

it('marcados vão para o topo ao abrir; contador e Desmarcar', () => {
  mount(em('Zênite'))
  expect(nomes()[0]).toBe('Zênite')
  expect(screen.getByRole('status', { hidden: true }).textContent).toContain('1 marcado')
  clique('Desmarcar')
  expect(box('Zênite').checked).toBe(false)
})

it('Esc fecha descartando a marcação; Limpar tira o filtro e fecha', () => {
  const { onChange, onClose } = mount(em('Lumen'))
  fireEvent.click(box('Ágora'))
  fireEvent.keyDown(screen.getByRole('dialog', { hidden: true }), { key: 'Escape' })
  expect(onChange).not.toHaveBeenCalled()
  clique('Limpar')
  expect(onChange).toHaveBeenLastCalledWith(null)
  expect(onClose).toHaveBeenCalledTimes(2)
})
