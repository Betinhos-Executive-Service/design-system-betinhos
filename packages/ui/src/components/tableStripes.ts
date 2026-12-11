import { useSyncExternalStore } from 'react'

/** Preferência de linhas alternadas (§10.9): uma só para todas as tabelas, lembrada no navegador. Sem escolha, ligada. */
const KEY = 'betinhos.linhas-alternadas'
const listeners = new Set<() => void>()

function read() {
  try { return window.localStorage.getItem(KEY) !== 'off' } catch { return true }
}

let on = read()

/** `data-bt-stripes` na raiz: tabela que não é o `Table` do DS segue a mesma preferência só com CSS. */
function apply(next: boolean) {
  on = next
  if (typeof document !== 'undefined') document.documentElement.dataset.btStripes = next ? 'on' : 'off'
  listeners.forEach((listener) => listener())
}

apply(on)
// Outra aba ou quadro do sistema trocou a preferência.
if (typeof window !== 'undefined') window.addEventListener('storage', (event) => { if (event.key === KEY || event.key === null) apply(read()) })

export function setTableStripes(next: boolean) {
  try { window.localStorage.setItem(KEY, next ? 'on' : 'off') } catch { /* sem armazenamento: só não lembra */ }
  apply(next)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useTableStripes() {
  return useSyncExternalStore(subscribe, () => on, () => true)
}
