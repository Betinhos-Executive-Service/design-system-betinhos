import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, it } from 'vitest'
// Ambiente node. Sem stylelint no repo: confere o CSS do pacote direto e valida as expressões da config exportada.
const dir = new URL('./', import.meta.url)
const cssDoPacote = () => readdirSync(dir, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.css'))
  .map((file) => ({ file, css: readFileSync(new URL(file, dir), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '') }))

it('CSS do pacote não usa 100vh nem env(safe-area-inset) (só os tokens)', () => {
  const arquivos = cssDoPacote()
  expect(arquivos.length).toBeGreaterThan(10)
  for (const { file, css } of arquivos) {
    expect(css, file).not.toMatch(/(^|[^\w.-])100[dsl]?vh\b/)
    expect(css, file).not.toMatch(/env\(\s*safe-area/)
  }
})

it('só o arquivo de tokens define --bt-tela-h, --bt-teclado-h e --bt-safe-*', () => {
  for (const { file, css } of cssDoPacote()) {
    expect(css, file).not.toMatch(/--bt-(tela-h|teclado-h|tela-visivel-h|safe-[\w-]+)\s*:/)
  }
})

it('nenhum seletor usa html:has() (refaz o estilo da página inteira) e a trava do documento depende da marca do AppShell', () => {
  for (const { file, css } of cssDoPacote()) expect(css, file).not.toMatch(/(\bhtml|:root)[^\s{,]*:has\(/)
  expect(cssDoPacote().find(({ file }) => file.endsWith('app-shell.css'))?.css).toContain('html[data-bt-viewport][data-bt-shell]')
})

it('config de stylelint barra 100vh e env(safe-area) e deixa passar o resto', () => {
  const config = createRequire(import.meta.url)('../stylelint-area-segura.cjs')
  const [mapa] = config.rules['declaration-property-value-disallowed-list'] as [Record<string, string[]>]
  const padroes = mapa['/.*/'].map((p) => new RegExp(p.slice(1, -1)))
  const barra = (valor: string) => padroes.some((p) => p.test(valor))
  for (const valor of ['100vh', 'calc(100vh - 8px)', '100dvh', '100svh', '100lvh', 'env(safe-area-inset-top)', 'calc(8px + env( safe-area-inset-bottom, 0px))']) {
    expect(barra(valor), valor).toBe(true)
  }
  for (const valor of ['100vw', '60vh', '1100vh', 'var(--bt-tela-h)', 'calc(var(--bt-tela-visivel-h) - 8px)', 'var(--bt-safe-top)']) {
    expect(barra(valor), valor).toBe(false)
  }
})
