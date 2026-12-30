---
name: verificar-area-segura
description: "Verifica os tokens de área segura, altura e teclado (--bt-safe-*, --bt-tela-h, --bt-teclado-h), instalarViewport() e a config de stylelint do @betinhos-executive-service/ui (§8.5). Use após mudar viewport.ts, os tokens safe/tela/teclado, AppShell, Drawer, Dialog, Sheet, Alert (toast) ou o tamanho de fonte dos campos."
---
# Verificar área segura, altura e teclado

## Cobre
- Código: `packages/ui/src/viewport.ts` (`instalarViewport`), `viewport.test.ts`, `AreaSegura.test.ts`, `packages/ui/stylelint-area-segura.cjs`, a marca `data-bt-shell` (`components/AppShell.tsx`, `AppShell.documento.test.tsx`), tokens `safe`, `tela`, `teclado`, `tela-visivel` em `design-tokens.json`, e os CSS de `app-shell`, `drawer`, `dialog`, `sheet`, `alert`, `field`.

## Roteiro
1. `node scripts/generate-design-tokens.mjs && node scripts/validate-design-system.mjs && node scripts/check-versions.mjs` sem erro.
2. `pnpm --filter @betinhos-executive-service/ui exec vitest run src/viewport.test.ts src/AreaSegura.test.ts src/components/AppShell.documento.test.tsx` verde; `pnpm typecheck` sem erro.
3. `rg -n "100[dsl]?vh|env\\(safe-area" packages/ui/src --glob "*.css" --glob "*.tsx"` sem resultado fora de comentário.
4. Chromium 390x844 na vitrine: forçar no `<html>` `--bt-safe-top:47px; --bt-safe-bottom:34px; --bt-teclado-h:403px` e abrir Drawer, Dialog e Sheet com campo: cabeçalho abaixo dos 47 px, botões do rodapé acima dos 403 px, sem faixa de 34 px somada ao teclado; toast abaixo dos 47 px. Com `--bt-teclado-h:0px` o rodapé volta a ter 34 px de base.
5. Campo em `pointer: coarse` (emulação de toque): `getComputedStyle(input).fontSize === '16px'`.

6. Trava do documento (desde a 3.15.2): com `AppShell` montado e `instalarViewport()`, `<html>` tem `data-bt-viewport` e `data-bt-shell`, e o `overflow` computado de `html` e `body` é `hidden`; sem o shell, a marca some e o documento rola.

## Casos de borda
- Sem aparelho no CI: iPhone real (app instalado e Safari) é a prova final; o instalador só é provado por janela falsa.
- `--bt-tela-h` vem só do CSS dos tokens (`100vh` → `100dvh` → `min(100lvh, 100dvh + safe-top)` em `display-mode: standalone`); o instalador não grava essa variável. Conferir no app instalado: valor igual à tela inteira (844 no iPhone medido).

## Evidência obrigatória
- Saída dos testes e prints do passo 4 (com e sem teclado) em `.verificacao/<data>-<branch>/`.
