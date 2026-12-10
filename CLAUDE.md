# Design System Betinhos

Fonte oficial dos tokens e dos componentes (`packages/ui`, `packages/tokens`) e vitrine (`apps/vitrine`). Regras de design em `DESIGN_SYSTEM.md`; skills de verificação em `.claude/skills/`.

## Ambiente cloud (sessões cloud do Claude Code)

- Ambiente "Padrão" em claude.ai/code. O preparo da VM roda no hook SessionStart (`.claude/hooks/session-start.sh` → `scripts/cloud-setup.sh`, log em `/tmp/cloud-setup.log`): Node 24, pnpm do `packageManager`, `pnpm install --frozen-lockfile` e checagem (`validate-design-system.mjs` + `pnpm typecheck`). O repo não usa registro privado: não precisa de `NODE_AUTH_TOKEN`.
- Roda na VM: `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build:vitrine` e a vitrine (dados de exemplo) no Chromium headless.
- Não verificável na VM: gravação real do error-logger no Dataverse DEV e o fluxo de publicação (ficam locais ou no CI).
- Proibido na nuvem: `pnpm design:publish-parent`, publicação de pacotes, release/tag e qualquer escrita em Dataverse ou PROD.
- Nesta máquina (fora da nuvem), typecheck, lint, suíte de testes e build completos (pnpm, tsc, vitest, playwright test) são barrados pelo hook `block-heavy` e vão para o CI ou a sessão cloud; teste de um arquivo específico continua local.
- Vitrine na porta 36490. Na VM, `pnpm dev` não serve (o `dev-restart.mjs` usa `netstat` e PowerShell, do Windows): suba o Vite direto, em grupo próprio, e pare pelo PGID:
  `setsid bash -c 'echo $$ > /tmp/dev.pgid; exec pnpm --filter @betinhos/vitrine exec vite --port 36490 --strictPort' > /tmp/dev.log 2>&1 &`
  `kill -TERM -- -$(cat /tmp/dev.pgid)`
  Print e teste de UI: skill `print-nuvem`.
