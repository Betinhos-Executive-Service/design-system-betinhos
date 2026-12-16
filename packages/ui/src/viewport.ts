// Teclado (--bt-teclado-h) e correção de rolagem do iOS. A altura da tela (--bt-tela-h) vem só dos tokens CSS. Sem React: serve também a páginas HTML puras.

const PISO_TECLADO_PX = 80
const instalados = new WeakMap<Window, () => void>()

/** Mantém no `<html>` `--bt-teclado-h`, as marcas `data-bt-viewport` e `data-bt-teclado` (teclado aberto) e a correção de rolagem. Uma chamada por app; devolve a função que desfaz. */
export function instalarViewport(win: Window = window): () => void {
  const existente = instalados.get(win)
  if (existente) return existente

  const raiz = win.document.documentElement
  const vv = win.visualViewport
  let quadro: number | null = null
  let ultimo = ''

  const medir = () => {
    quadro = null
    // Zoom por pinça também encolhe o visualViewport; não é teclado, e a rolagem ali é do usuário.
    const semZoom = !vv || Math.abs(vv.scale - 1) <= 0.01
    const diferenca = vv && semZoom ? win.innerHeight - vv.height - vv.offsetTop : 0
    // Abaixo do piso é barra de rolagem ou arredondamento do zoom do navegador, não teclado.
    const valor = `${diferenca >= PISO_TECLADO_PX ? Math.round(diferenca) : 0}px`
    if (valor !== ultimo) {
      raiz.style.setProperty('--bt-teclado-h', ultimo = valor)
      raiz.toggleAttribute('data-bt-teclado', valor !== '0px')
    }

    // Documento que não rola (AppShell): qualquer deslocamento que o iOS deixa depois do teclado ou da volta ao app é o bug; volta a 0.
    const deslocado = win.scrollX !== 0 || win.scrollY !== 0 || (vv != null && (vv.offsetTop !== 0 || vv.offsetLeft !== 0))
    if (semZoom && deslocado && win.getComputedStyle(raiz).overflowY === 'hidden') win.scrollTo(0, 0)
  }
  const agendar = () => {
    if (quadro === null) quadro = win.requestAnimationFrame(medir)
  }

  const alvos: Array<[EventTarget, string]> = [
    [win, 'resize'], [win, 'scroll'], [win, 'orientationchange'], [win, 'pageshow'], [win, 'focusout'], [win.document, 'visibilitychange'],
  ]
  if (vv) alvos.push([vv, 'resize'], [vv, 'scroll'])
  for (const [alvo, tipo] of alvos) alvo.addEventListener(tipo, agendar, { passive: true })
  raiz.setAttribute('data-bt-viewport', '')
  medir()

  const desfazer = () => {
    for (const [alvo, tipo] of alvos) alvo.removeEventListener(tipo, agendar)
    if (quadro !== null) win.cancelAnimationFrame(quadro)
    raiz.style.removeProperty('--bt-teclado-h')
    raiz.removeAttribute('data-bt-viewport')
    raiz.removeAttribute('data-bt-teclado')
    instalados.delete(win)
  }
  instalados.set(win, desfazer)
  return desfazer
}
