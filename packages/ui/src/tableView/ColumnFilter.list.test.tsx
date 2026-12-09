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

it('mostra as opções no painel, com a busca marcada para o foco e sem Aplicar', () => {
  mount()
  expect(nomes()).toEqual(['Ágora', 'Banco Sul', 'Lumen', 'Zênite'])
  // O foco na busca ao abrir é provado no navegador (verificar-tabela-filtros): no jsdom o popover não fica visível.
  expect(screen.getByRole('textbox', { name: 'Buscar em Cliente', hidden: true }).hasAttribute('data-autofocus')).toBe(true)
  expect(screen.queryByRole('button', { name: 'Aplicar', hidden: true })).toBeNull()
})

it('marcar já filtra; desmarcar o último tira o filtro', () => {
  const { onChange, onClose } = mount()
  fireEvent.click(box('Lumen'))
  expect(onChange).toHaveBeenLastCalledWith(em('Lumen'))
  fireEvent.click(box('Lumen'))
  expect(onChange).toHaveBeenLastCalledWith(null)
  expect(onClose).not.toHaveBeenCalled()
})

it('Enter na busca marca a única opção que sobrou (sem acento) e limpa a busca', () => {
  const { onChange } = mount()
  const busca = screen.getByRole('textbox', { name: 'Buscar em Cliente', hidden: true }) as HTMLInputElement
  fireEvent.change(busca, { target: { value: 'agora' } })
  expect(nomes()).toEqual(['Ágora'])
  fireEvent.keyDown(busca, { key: 'Enter' })
  expect(onChange).toHaveBeenLastCalledWith(em('Ágora'))
  expect(busca.value).toBe('')
})

it('marcados vão para o topo ao abrir; contador e Desmarcar', () => {
  const { onChange } = mount(em('Zênite'))
  expect(nomes()[0]).toBe('Zênite')
  expect(screen.getByRole('status', { hidden: true }).textContent).toContain('1 marcado')
  fireEvent.click(screen.getByRole('button', { name: 'Desmarcar', hidden: true }))
  expect(onChange).toHaveBeenLastCalledWith(null)
})

it('Esc e Concluir fecham sem mexer no filtro', () => {
  const { onChange, onClose } = mount(em('Lumen'))
  fireEvent.keyDown(screen.getByRole('dialog', { hidden: true }), { key: 'Escape' })
  fireEvent.click(screen.getByRole('button', { name: 'Concluir', hidden: true }))
  expect(onClose).toHaveBeenCalledTimes(2)
  expect(onChange).not.toHaveBeenCalled()
})
