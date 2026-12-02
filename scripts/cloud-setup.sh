#!/usr/bin/env bash
# Prepara a VM das sessões cloud do Claude Code (chamado por .claude/hooks/session-start.sh).
# Node na versão do CI, pnpm do packageManager, dependências e checagem final. Idempotente.
# O repo não usa registro privado: não precisa de NODE_AUTH_TOKEN.
set -euo pipefail
log() { printf '\n[cloud-setup] %s\n' "$*"; }

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

# ---------- Node (o CI usa 24) ----------
WANT=24
HAVE="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
if [ "$HAVE" -lt "$WANT" ]; then
  for d in "${NVM_DIR:-}" /opt/nvm "$HOME/.nvm"; do
    if [ -n "$d" ] && [ -s "$d/nvm.sh" ]; then export NVM_DIR="$d"; break; fi
  done
  if [ ! -s "${NVM_DIR:-}/nvm.sh" ]; then
    export NVM_DIR="$HOME/.nvm"
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
  fi
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh"
  if ! nvm use "$WANT" >/dev/null 2>&1; then
    log "Instalando Node $WANT (atual: $HAVE)"
    nvm install "$WANT" >/dev/null
  fi
  nvm alias default "$WANT" >/dev/null
  NODE_PATH_LINE="export PATH=\"$(dirname "$(nvm which "$WANT")"):\$PATH\"  # cloud-setup: node"
  for rc in "$HOME/.bashrc" "$HOME/.profile"; do
    sed -i '/# cloud-setup: node$/d' "$rc" 2>/dev/null || true
    echo "$NODE_PATH_LINE" >> "$rc"
  done
fi
log "Node $(node -v)"
# O shell da sessão não lê ~/.bashrc: o PATH vai pelo arquivo de ambiente da sessão.
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  echo "export PATH=\"$(dirname "$(command -v node)"):\$PATH\"" >> "$CLAUDE_ENV_FILE"
fi

# ---------- pnpm + dependências ----------
PM_FIELD="$(node -p 'require("./package.json").packageManager||""')"
corepack enable
if [[ "$PM_FIELD" == pnpm@* ]]; then corepack prepare "$PM_FIELD" --activate; else corepack prepare pnpm@latest --activate; fi
pnpm install --frozen-lockfile

# ---------- Chromium (vitrine) ----------
# A VM traz Chromium em $PLAYWRIGHT_BROWSERS_PATH e bloqueia o CDN do Playwright: só reaproveita.
if compgen -G "${PLAYWRIGHT_BROWSERS_PATH:-/nonexistent}/chromium*" >/dev/null; then
  log "Chromium da imagem em $PLAYWRIGHT_BROWSERS_PATH; use o playwright que casa com esse build"
else
  log "AVISO: sem Chromium na imagem; sem verificação visual nesta VM"
fi

# ---------- Checagem final (o mesmo que o CI roda primeiro) ----------
node scripts/validate-design-system.mjs >/dev/null
pnpm typecheck >/dev/null

log "Pronto."
