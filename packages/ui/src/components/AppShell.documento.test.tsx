// @vitest-environment jsdom
import { act, StrictMode, Suspense, use } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AppShell } from './AppShell'

beforeEach(() => { vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const marcado = () => document.documentElement.hasAttribute('data-bt-shell')
const montar = () => render(<StrictMode><AppShell brand={{ name: 'B' }} groups={[]} activeId="" title="T"><p /></AppShell></StrictMode>)

it('marca o <html> enquanto houver um AppShell na tela', () => {
  expect(marcado()).toBe(false)
  const [um, outro] = [montar(), montar()]
  expect(marcado()).toBe(true)
  um.unmount()
  expect(marcado()).toBe(true)
  outro.unmount()
  expect(marcado()).toBe(false)
})

it('mantém a marca quando um Suspense de fora esconde o shell', async () => {
  const Tela = ({ espera }: { espera?: Promise<void> }) => { if (espera) use(espera); return <p /> }
  const app = (espera?: Promise<void>) => <Suspense fallback="Carregando"><AppShell brand={{ name: 'B' }} groups={[]} activeId="" title="T"><Tela espera={espera} /></AppShell></Suspense>
  const tela = render(app())
  await act(async () => { tela.rerender(app(new Promise(() => {}))) })
  expect(tela.container.textContent).toContain('Carregando')
  expect(marcado()).toBe(true)
  tela.unmount()
  expect(marcado()).toBe(false)
})
