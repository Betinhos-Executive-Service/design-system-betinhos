---
name: verificar-ambiente-cloud
description: "Verifica o preparo da VM das sessões cloud do Claude Code: hook SessionStart (.claude/hooks/session-start.sh + .claude/settings.json) que roda scripts/cloud-setup.sh. Use após mudar esses arquivos, package.json/packageManager, pnpm-lock.yaml de forma que afete a instalação, ou a seção 'Ambiente cloud' do CLAUDE.md."
---
# Verificar ambiente cloud

## Cobre
- `scripts/cloud-setup.sh`, `.claude/hooks/session-start.sh`, `.claude/settings.json` (SessionStart, matcher `startup|resume`, timeout 600 s), `package.json` (`packageManager`), `pnpm-lock.yaml`.
- O setup script do ambiente "Padrão" fica vazio; o hook roda o `cloud-setup.sh` a cada sessão (log em `/tmp/cloud-setup.log`) e não faz nada fora da nuvem (`CLAUDE_CODE_REMOTE` diferente de `true`). Sem `NODE_AUTH_TOKEN`: o repo não usa registro privado.

## Roteiro A, na própria sessão cloud (depois de mudar o script)
1. Sintaxe: `bash -n scripts/cloud-setup.sh && bash -n .claude/hooks/session-start.sh && node -e 'JSON.parse(require("fs").readFileSync(".claude/settings.json"))'` sem saída.
2. Fora da nuvem o hook não faz nada: `env -u CLAUDE_CODE_REMOTE bash .claude/hooks/session-start.sh; echo $?` → sem saída, `0`.
3. Na nuvem: `CLAUDE_CODE_REMOTE=true CLAUDE_ENV_FILE=$(mktemp) bash .claude/hooks/session-start.sh | tail -1` → `[cloud-setup] Pronto.`; rodar de novo dá o mesmo resultado (idempotente).

## Roteiro B, definitivo, numa sessão cloud nova (depois do merge na `main`)
Sessão no ambiente "Padrão", somente leitura, sem rodar o setup à mão:
- A mensagem `[cloud-setup] Pronto.` aparece no contexto inicial; `/tmp/cloud-setup.log` sem `ERRO`/`FALHOU`.
- `node -v` → v24; `pnpm -v` igual ao `packageManager`.
- `pnpm typecheck` e `pnpm test` verdes; `pnpm build:vitrine` ok.
- Vitrine sobe pela receita do CLAUDE.md (porta 36490) e responde; parar pelo PGID e confirmar que a porta fechou.

## Armadilhas
- `pnpm dev` não funciona na VM (netstat/PowerShell no `dev-restart.mjs`): use o Vite direto.
- O proxy bloqueia `cdn.playwright.dev`: use o Chromium da imagem.
- Nunca mate processo por nome ou padrão: só pelo PGID guardado.

## Evidência obrigatória
Saída do roteiro A (e do B, quando houver) no relato do PR.
