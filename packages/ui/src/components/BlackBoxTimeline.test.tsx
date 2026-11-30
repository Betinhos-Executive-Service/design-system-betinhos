// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { BLACK_BOX_SNAPSHOT_LIMIT, BlackBoxTimeline, blackBoxFileName, blackBoxToJson, formatBlackBoxMoment, formatBlackBoxTime, type BlackBox } from './BlackBoxTimeline'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

/** Abre o <details> do retrato como o navegador faz: muda `open` e dispara `toggle`. */
function openSnapshot(container: HTMLElement) {
  const details = container.querySelector('details')!
  details.open = true
  fireEvent(details, new Event('toggle'))
  return details
}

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
  expect(formatBlackBoxTime(Number.NaN)).toBe('—')
})

it('tempo ausente ou não numérico mostra "—", e o arredondamento não gera "-0 ms" nem "-1000 ms"', () => {
  expect(formatBlackBoxTime(undefined as unknown as number)).toBe('—')
  expect(formatBlackBoxTime('12' as unknown as number)).toBe('—')
  expect(formatBlackBoxTime(-0.3)).toBe('0 s')
  expect(formatBlackBoxTime(-0)).toBe('0 s')
  expect(formatBlackBoxTime(-999.6)).toBe('-1,0 s')
  expect(formatBlackBoxTime(999.4)).toBe('+999 ms')
})

it('lê plural e singular certos, e "sem tempo registrado" quando falta o tempo', () => {
  const spoken = (t: unknown) => {
    const { container } = render(<BlackBoxTimeline blackBox={{ ...box, passos: [{ t: t as number, tipo: 'tela', rotulo: 'X' }] }} />)
    const text = container.querySelector('.bt-bbx__time .bt-sr-only')?.textContent
    cleanup()
    return text
  }
  expect(spoken(-1000)).toBe('1 segundo antes do erro')
  expect(spoken(-1)).toBe('1 milissegundo antes do erro')
  expect(spoken(-60_000)).toBe('1 minuto antes do erro')
  expect(spoken(-61_000)).toBe('1 minuto e 1 segundo antes do erro')
  expect(spoken(-125_000)).toBe('2 minutos e 5 segundos antes do erro')
  expect(spoken(-999.6)).toBe('1 segundo antes do erro')
  expect(spoken(undefined)).toBe('sem tempo registrado')
})

it('passo sem tempo mostra "—" e vai para o fim da lista', () => {
  const { container } = render(<BlackBoxTimeline blackBox={{ ...box, passos: [{ t: undefined as unknown as number, tipo: 'estado', rotulo: 'Sem hora' }, ...box.passos] }} />)
  const items = container.querySelectorAll('.bt-bbx__step')
  expect(items[items.length - 1].textContent).toContain('—')
  expect(items[items.length - 1].querySelector('.bt-bbx__label')?.textContent).toBe('Sem hora')
})

it('tipo desconhecido usa ícone genérico, "Outro" para o leitor de tela e entra no filtro "Outro"', () => {
  const { container } = render(<BlackBoxTimeline blackBox={{ ...box, passos: [...box.passos, { t: -200, tipo: 'sensor' as never, rotulo: 'Girou o aparelho' }] }} />)
  const li = screen.getByText('Girou o aparelho').closest('li')!
  expect(li.className).toContain('bt-bbx__step--outro')
  expect(li.className).not.toContain('--fail')
  expect(li.querySelector('.bt-bbx__dot svg')).not.toBeNull()
  expect(li.querySelector('.bt-bbx__text .bt-sr-only')?.textContent).toBe('Outro: ')
  fireEvent.click(screen.getByRole('button', { name: /^Outro/ }))
  expect(container.querySelectorAll('.bt-bbx__step')).toHaveLength(1)
})

it('passos ausentes ou nulos não derrubam o componente', () => {
  for (const passos of [undefined, null, 'x']) {
    render(<BlackBoxTimeline blackBox={{ ...box, passos: passos as never }} />)
    expect(screen.getByText('Nenhum passo registrado')).not.toBeNull()
    cleanup()
  }
})

it('JSON com BigInt ou referência circular não lança', () => {
  const circular: Record<string, unknown> = { nome: 'raiz' }
  circular.volta = circular
  const repetido = { a: 1 }
  const text = blackBoxToJson({ ...box, retrato: { grande: 10n, circular, uma: repetido, outra: repetido } })
  const parsed = JSON.parse(text)
  expect(parsed.retrato.grande).toBe('10')
  expect(parsed.retrato.circular.volta).toBe('[circular]')
  expect(parsed.retrato.uma).toEqual({ a: 1 })
  expect(parsed.retrato.outra).toEqual({ a: 1 }) // mesma referência fora de um ciclo não é circular
  // o retrato na tela também aguenta
  const { container } = render(<BlackBoxTimeline blackBox={{ ...box, retrato: { circular, grande: 5n } }} />)
  openSnapshot(container)
  expect(container.querySelector('pre code')?.textContent).toContain('[circular]')
  fireEvent.click(screen.getByRole('button', { name: 'Baixar JSON' }))
})

it('toJSON que lança vira mensagem no arquivo, sem derrubar', () => {
  const ruim = { toJSON() { throw new Error('falhou') } }
  expect(JSON.parse(blackBoxToJson({ ...box, retrato: ruim }))).toHaveProperty('erro')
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

it('retrato recolhido por padrão e só formatado ao abrir', () => {
  const spy = vi.spyOn(JSON, 'stringify')
  const { container } = render(<BlackBoxTimeline blackBox={box} />)
  const details = container.querySelector('details')!
  expect(details.open).toBe(false)
  expect(details.querySelector('summary')?.textContent).toBe('Retrato do estado')
  expect(details.querySelector('pre')).toBeNull()
  expect(spy).not.toHaveBeenCalled() // fechado: nem o retrato nem o arquivo inteiro são serializados
  openSnapshot(container)
  const pre = details.querySelector('pre')!
  expect(pre.querySelector('code')?.textContent).toBe(JSON.stringify(box.retrato, null, 2))
  expect(pre.getAttribute('role')).toBe('region')
  expect(pre.getAttribute('aria-labelledby')).toBe(details.querySelector('summary')!.id)
})

it('o JSON do arquivo só é gerado no clique de "Baixar JSON"', () => {
  const onDownload = vi.fn()
  const spy = vi.spyOn(JSON, 'stringify')
  render(<BlackBoxTimeline blackBox={box} onDownload={onDownload} />)
  expect(spy).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Baixar JSON' }))
  expect(spy).toHaveBeenCalled()
  expect(onDownload).toHaveBeenCalledTimes(1)
})

it('retrato acima de 200 KB aparece cortado, com aviso; o JSON baixado segue inteiro', () => {
  const grande = { texto: 'a'.repeat(BLACK_BOX_SNAPSHOT_LIMIT + 5000) }
  const onDownload = vi.fn()
  const { container } = render(<BlackBoxTimeline blackBox={{ ...box, retrato: grande }} onDownload={onDownload} />)
  openSnapshot(container)
  expect(screen.getByRole('note').textContent).toBe('Retrato grande: mostrando os primeiros 200 KB; baixe o JSON para ver tudo')
  expect(container.querySelector('pre code')?.textContent).toHaveLength(BLACK_BOX_SNAPSHOT_LIMIT)
  fireEvent.click(screen.getByRole('button', { name: 'Baixar JSON' }))
  expect(JSON.parse(onDownload.mock.calls[0][1]).retrato.texto).toHaveLength(BLACK_BOX_SNAPSHOT_LIMIT + 5000)
})

it('retrato pequeno não mostra o aviso de corte', () => {
  const { container } = render(<BlackBoxTimeline blackBox={box} />)
  openSnapshot(container)
  expect(screen.queryByRole('note')).toBeNull()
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
