// Teclado (--bt-teclado-h) e correção de rolagem do iOS. A altura da tela (--bt-tela-h) vem só dos tokens CSS. Sem React: serve também a páginas HTML puras.

type Alvo = EventTarget & {
  readonly innerHeight: number
  readonly scrollX: number
  readonly scrollY: number
  scrollTo(x: number, y: number): void
  requestAnimationFrame(callback: () => void): number
  cancelAnimationFrame(id: number): void
  readonly document: EventTarget & { readonly documentElement: { readonly style: Pick<CSSStyleDeclaration, 'setProperty' | 'removeProperty'>; setAttribute(nome: string, valor: string): void; removeAttribute(nome: string): void } }
  readonly visualViewport?: (EventTarget & { readonly height: number; readonly offsetTop: number; readonly offsetLeft: number; readonly scale: number }) | null
  getComputedStyle?(elemento: object): { readonly overflowY: string }
}

const instalados = new WeakMap<object, () => void>()

/** Mantém no `<html>` `--bt-teclado-h`, a marca `data-bt-viewport` e a correção de rolagem. Uma chamada por app; devolve a função que desfaz. */
export function instalarViewport(win: Alvo = window as unknown as Alvo): () => void {
  const existente = instalados.get(win)
  if (existente) return existente

  const raiz = win.document.documentElement
  const vv = win.visualViewport ?? null
  let quadro: number | null = null

  const medir = () => {
    quadro = null
    // Zoom por pinça também encolhe o visualViewport; não é teclado.
    const zoom = vv != null && Math.abs(vv.scale - 1) > 0.01
    const teclado = vv && !zoom ? Math.max(0, win.innerHeight - vv.height - vv.offsetTop) : 0
    raiz.style.setProperty('--bt-teclado-h', `${Math.round(teclado)}px`)

    // Documento que não rola (AppShell): qualquer deslocamento que o iOS deixa depois do teclado ou da volta ao app é o bug; volta a 0.
    const fixo = win.getComputedStyle?.(raiz)?.overflowY === 'hidden'
    if (fixo && (win.scrollX !== 0 || win.scrollY !== 0 || (vv != null && (vv.offsetTop !== 0 || vv.offsetLeft !== 0)))) win.scrollTo(0, 0)
  }
  const agendar = () => {
    if (quadro === null) quadro = win.requestAnimationFrame(medir)
  }

  const opcoes = { passive: true } as const
  const alvos: Array<[EventTarget, string]> = [
    [win, 'resize'], [win, 'scroll'], [win, 'orientationchange'], [win, 'pageshow'], [win, 'focusout'], [win.document, 'visibilitychange'],
    ...(vv ? ([[vv, 'resize'], [vv, 'scroll']] as Array<[EventTarget, string]>) : []),
  ]
  for (const [alvo, tipo] of alvos) alvo.addEventListener(tipo, agendar, opcoes)
  raiz.setAttribute('data-bt-viewport', '')
  medir()

  const desfazer = () => {
    for (const [alvo, tipo] of alvos) alvo.removeEventListener(tipo, agendar)
    if (quadro !== null) win.cancelAnimationFrame(quadro)
    raiz.style.removeProperty('--bt-teclado-h')
    raiz.removeAttribute('data-bt-viewport')
    instalados.delete(win)
  }
  instalados.set(win, desfazer)
  return desfazer
}
