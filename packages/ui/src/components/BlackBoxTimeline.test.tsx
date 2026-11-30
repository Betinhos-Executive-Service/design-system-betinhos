// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { BlackBoxTimeline, blackBoxFileName, blackBoxToJson, formatBlackBoxMoment, formatBlackBoxTime, type BlackBox } from './BlackBoxTimeline'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

const box: BlackBox = {
  versao: 'v2.1.861',
  sessao: 'sess-7f3a9c',
  aparelho: 'Android 14 · Moto G',
  erroEm: '2026-11-30T12:12:18Z',
  assinatura: 'rede:retrieveMultiple:403',
  passos: [
    { t: 0, tipo: 'erro', rotulo: 'Falha ao carregar o serviço', detalhe: '403 · 0 itens' },
    { t: -12400, tipo: 'tela', rotulo: 'Abriu Meus serviços' },
    { t: -3100, tipo: 'toque', rotulo: 'Tocou Finalizar serviço' },
    { t: -400, tipo: 'rede', rotulo: 'GET reservas', detalhe: '200 · 412 ms · 14 itens' },
  ],
  retrato: { tela: 'finalizar', motorista: '***', itens: [1, 2] },
}

it('formata o tempo relativo ao erro', () => {
  expect(formatBlackBoxTime(-12400)).toBe('-12,4 s')
  expect(formatBlackBoxTime(-412)).toBe('-412 ms')
  expect(formatBlackBoxTime(0)).toBe('0 s')
  expect(formatBlackBoxTime(1200)).toBe('+1,2 s')
  expect(formatBlackBoxTime(-65000)).toBe('-1 min 05 s')
  expect(formatBlackBoxTime(-59960)).toBe('-1 min 00 s')
  expect(formatBlackBoxTime(Number.NaN)).toBe('0 s')
})

it('formata o momento em America/Sao_Paulo e mantém o texto se inválido', () => {
  expect(formatBlackBoxMoment('2026-11-30T12:12:18Z')).toBe('30/11/2026 09:12:18')
  expect(formatBlackBoxMoment('quando?')).toBe('quando?')
})

it('lista os passos em ordem de tempo, do mais antigo ao erro', () => {
  render(<BlackBoxTimeline blackBox={box} />)
  const items = within(screen.getByRole('list', { name: /Passos até o erro/ })).getAllByRole('listitem')
  expect(items.map((li) => li.querySelector('.bt-bbx__label')?.textContent)).toEqual([
    'Abriu Meus serviços', 'Tocou Finalizar serviço', 'GET reservas', 'Falha ao carregar o serviço',
  ])
  expect(items[0].textContent).toContain('-12,4 s')
  expect(items[2].textContent).toContain('200 · 412 ms · 14 itens')
})

it('destaca o passo de erro com a classe e o selo visível, e lê o tipo e o tempo', () => {
  render(<BlackBoxTimeline blackBox={box} />)
  const fail = screen.getByText('Falha ao carregar o serviço').closest('li')!
  expect(fail.className).toContain('bt-bbx__step--fail')
  expect(fail.querySelector('.bt-bbx__badge')?.textContent).toBe('Erro')
  expect(fail.textContent).toContain('no momento do erro')
  const tap = screen.getByText('Tocou Finalizar serviço').closest('li')!
  expect(tap.className).not.toContain('--fail')
  expect(tap.textContent).toContain('3,1 segundos antes do erro')
  expect(tap.textContent).toContain('Toque:')
})

it('travamento também é destacado', () => {
  render(<BlackBoxTimeline blackBox={{ ...box, passos: [{ t: 0, tipo: 'travamento', rotulo: 'Tela carregando há 20 s' }] }} />)
  const li = screen.getByText('Tela carregando há 20 s').closest('li')!
  expect(li.className).toContain('bt-bbx__step--fail')
  expect(li.querySelector('.bt-bbx__badge')?.textContent).toBe('Travamento')
})

it('filtra por tipo, soma tipos e limpa com "Mostrar todos"', () => {
  render(<BlackBoxTimeline blackBox={box} />)
  const rede = screen.getByRole('button', { name: /^Rede/ })
  expect(rede.getAttribute('aria-pressed')).toBe('false')
  fireEvent.click(rede)
  expect(rede.getAttribute('aria-pressed')).toBe('true')
  expect(screen.queryByText('Abriu Meus serviços')).toBeNull()
  expect(screen.getByText('GET reservas')).not.toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /^Toque/ }))
  expect(screen.getByText('Tocou Finalizar serviço')).not.toBeNull()
  expect(screen.getByRole('list', { name: 'Passos até o erro, 2 de 4' })).not.toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Mostrar todos' }))
  expect(screen.getByRole('list', { name: 'Passos até o erro, 4 de 4' })).not.toBeNull()
  expect(screen.queryByRole('button', { name: 'Mostrar todos' })).toBeNull()
})

it('só oferece filtro dos tipos que existem, com a contagem', () => {
  render(<BlackBoxTimeline blackBox={box} />)
  expect(screen.queryByRole('button', { name: /^Estado/ })).toBeNull()
  expect(screen.getByRole('button', { name: /^Rede/ }).textContent).toContain('1')
})

it('retrato recolhido por padrão, com JSON formatado dentro', () => {
  const { container } = render(<BlackBoxTimeline blackBox={box} />)
  const details = container.querySelector('details')!
  expect(details.open).toBe(false)
  expect(details.querySelector('summary')?.textContent).toBe('Retrato do estado')
  expect(details.querySelector('pre code')?.textContent).toBe(JSON.stringify(box.retrato, null, 2))
  fireEvent.click(details.querySelector('summary')!)
})

it('avisa quando o erro veio sem retrato', () => {
  render(<BlackBoxTimeline blackBox={{ ...box, retrato: undefined }} />)
  expect(screen.getByText('Este erro não trouxe retrato do estado.')).not.toBeNull()
})

it('"Baixar JSON" chama o callback com o arquivo inteiro, mesmo com filtro ativo', () => {
  const onDownload = vi.fn()
  render(<BlackBoxTimeline blackBox={box} onDownload={onDownload} />)
  fireEvent.click(screen.getByRole('button', { name: /^Rede/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Baixar JSON' }))
  expect(onDownload).toHaveBeenCalledTimes(1)
  expect(onDownload.mock.calls[0][0]).toBe(box)
  expect(onDownload.mock.calls[0][1]).toBe(blackBoxToJson(box))
  expect(JSON.parse(onDownload.mock.calls[0][1]).passos).toHaveLength(4)
})

it('sem callback baixa um Blob JSON pelo navegador, com o nome do arquivo', () => {
  const blobs: Blob[] = []
  const create = vi.fn((blob: Blob) => { blobs.push(blob); return 'blob:fake' })
  const revoke = vi.fn()
  Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })
  const names: string[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { names.push(this.download) })
  render(<BlackBoxTimeline blackBox={box} />)
  fireEvent.click(screen.getByRole('button', { name: 'Baixar JSON' }))
  expect(create).toHaveBeenCalledTimes(1)
  expect(blobs[0].type).toBe('application/json')
  expect(names).toEqual(['caixa-preta-sess-7f3a9c-rede-retriev.json'])
})

it('nome do arquivo só tem letras, números e hífen', () => {
  expect(blackBoxFileName({ ...box, sessao: 'A/B 1', assinatura: '' })).toBe('caixa-preta-a-b-1.json')
})

it('sem caixa-preta mostra o estado vazio', () => {
  const { rerender } = render(<BlackBoxTimeline blackBox={null} />)
  expect(screen.getByText('Sem caixa-preta para este erro')).not.toBeNull()
  rerender(<BlackBoxTimeline blackBox={undefined} />)
  expect(screen.getByText('Sem caixa-preta para este erro')).not.toBeNull()
  expect(screen.queryByRole('button', { name: 'Baixar JSON' })).toBeNull()
})

it('caixa-preta sem passos mostra o vazio dos passos e mantém o download', () => {
  render(<BlackBoxTimeline blackBox={{ ...box, passos: [] }} />)
  expect(screen.getByText('Nenhum passo registrado')).not.toBeNull()
  expect(screen.getByRole('button', { name: 'Baixar JSON' })).not.toBeNull()
})

it('ícone por tipo pode ser trocado', () => {
  const { container } = render(<BlackBoxTimeline blackBox={box} icons={{ rede: <i data-testid="meu-icone" /> }} />)
  expect(container.querySelector('.bt-bbx__step--rede [data-testid="meu-icone"]')).not.toBeNull()
  expect(container.querySelector('.bt-bbx__step--toque svg')).not.toBeNull()
})
