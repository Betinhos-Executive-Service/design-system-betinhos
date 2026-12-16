import { describe, expect, it } from 'vitest'
import { instalarViewport } from './viewport'

const instalar = (janela: object) => instalarViewport(janela as unknown as Window)

function janela(opcoes: { vv?: boolean; fixo?: boolean } = {}) {
  const props = new Map<string, string>()
  const atributos = new Set<string>()
  const filas: Array<() => void> = []
  const contagem = { add: 0, remove: 0, scrollTo: 0, escritas: 0, estilos: 0 }
  const alvo = (): EventTarget => {
    const t = new EventTarget()
    const add = t.addEventListener.bind(t)
    const remove = t.removeEventListener.bind(t)
    t.addEventListener = (...a: Parameters<EventTarget['addEventListener']>) => { contagem.add++; add(...a) }
    t.removeEventListener = (...a: Parameters<EventTarget['removeEventListener']>) => { contagem.remove++; remove(...a) }
    return t
  }
  const vv = Object.assign(alvo(), { height: 441, offsetTop: 0, offsetLeft: 0, scale: 1 })
  const win = Object.assign(alvo(), {
    innerHeight: 844, scrollX: 0, scrollY: 0,
    scrollTo: () => { contagem.scrollTo++ },
    requestAnimationFrame: (cb: () => void) => filas.push(cb),
    cancelAnimationFrame: () => { filas.length = 0 },
    document: Object.assign(alvo(), {
      documentElement: {
        style: { setProperty: (n: string, v: string) => { contagem.escritas++; props.set(n, v) }, removeProperty: (n: string) => { props.delete(n); return '' } },
        setAttribute: (n: string) => { atributos.add(n) },
        removeAttribute: (n: string) => { atributos.delete(n) },
      },
    }),
    visualViewport: opcoes.vv === false ? null : vv,
    getComputedStyle: () => { contagem.estilos++; return { overflowY: opcoes.fixo ? 'hidden' : 'visible' } },
  })
  const rodarQuadro = () => { const fila = filas.splice(0); fila.forEach((cb) => cb()) }
  return { win, vv, props, atributos, contagem, rodarQuadro, filas }
}

describe('instalarViewport', () => {
  it('teclado = innerHeight - visualViewport.height - offsetTop, nunca negativo', () => {
    const { win, vv, props, rodarQuadro } = janela()
    instalar(win)
    expect(props.get('--bt-teclado-h')).toBe('403px')
    vv.height = 844
    vv.dispatchEvent(new Event('resize'))
    rodarQuadro()
    expect(props.get('--bt-teclado-h')).toBe('0px')
    vv.height = 400; vv.offsetTop = 40
    vv.dispatchEvent(new Event('scroll'))
    rodarQuadro()
    expect(props.get('--bt-teclado-h')).toBe('404px')
    vv.height = 900; vv.offsetTop = 0
    vv.dispatchEvent(new Event('resize'))
    rodarQuadro()
    expect(props.get('--bt-teclado-h')).toBe('0px')
  })

  it('zoom por pinça não é teclado', () => {
    const { win, vv, props, rodarQuadro } = janela()
    instalar(win)
    vv.scale = 2
    vv.dispatchEvent(new Event('resize'))
    rodarQuadro()
    expect(props.get('--bt-teclado-h')).toBe('0px')
    vv.scale = 1.005
    vv.dispatchEvent(new Event('resize'))
    rodarQuadro()
    expect(props.get('--bt-teclado-h')).toBe('403px')
  })

  it('não grava --bt-tela-h (vem dos tokens CSS)', () => {
    const { win, props, rodarQuadro } = janela()
    instalar(win)
    win.dispatchEvent(new Event('resize'))
    rodarQuadro()
    expect(props.has('--bt-tela-h')).toBe(false)
  })

  it('agrupa vários eventos num só quadro', () => {
    const { win, filas } = janela()
    instalar(win)
    win.dispatchEvent(new Event('resize'))
    win.dispatchEvent(new Event('resize'))
    win.visualViewport?.dispatchEvent(new Event('scroll'))
    expect(filas).toHaveLength(1)
  })

  it('é idempotente: a segunda chamada não duplica ouvintes', () => {
    const { win, contagem } = janela()
    const a = instalar(win)
    const adicionados = contagem.add
    const b = instalar(win)
    expect(b).toBe(a)
    expect(contagem.add).toBe(adicionados)
  })

  it('desfaz ouvintes, variáveis e marca; permite instalar de novo', () => {
    const { win, props, atributos, contagem } = janela()
    const desfazer = instalar(win)
    expect(atributos.has('data-bt-viewport')).toBe(true)
    desfazer()
    expect(contagem.remove).toBe(contagem.add)
    expect(props.size).toBe(0)
    expect(atributos.size).toBe(0)
    expect(instalar(win)).not.toBe(desfazer)
  })

  it('sem visualViewport não quebra e o teclado fica em 0', () => {
    const { win, props } = janela({ vv: false })
    expect(() => instalar(win)).not.toThrow()
    expect(props.get('--bt-teclado-h')).toBe('0px')
  })

  it('documento fixo volta a 0 quando o iOS o desloca; documento que rola não é mexido', () => {
    const fixo = janela({ fixo: true })
    fixo.win.scrollY = 47
    instalar(fixo.win)
    expect(fixo.contagem.scrollTo).toBe(1)
    fixo.win.scrollY = 20
    fixo.win.dispatchEvent(new Event('scroll'))
    fixo.rodarQuadro()
    expect(fixo.contagem.scrollTo).toBe(2)

    const livre = janela()
    livre.win.scrollY = 47
    instalar(livre.win)
    expect(livre.contagem.scrollTo).toBe(0)
  })

  it('só escreve a variável quando o valor muda e só lê o estilo quando há deslocamento', () => {
    const { win, contagem, rodarQuadro } = janela({ fixo: true })
    instalar(win)
    expect(contagem.escritas).toBe(1)
    win.dispatchEvent(new Event('resize'))
    rodarQuadro()
    expect(contagem.escritas).toBe(1)
    expect(contagem.estilos).toBe(0)
    win.scrollY = 10
    win.dispatchEvent(new Event('scroll'))
    rodarQuadro()
    expect(contagem.estilos).toBe(1)
  })
})
