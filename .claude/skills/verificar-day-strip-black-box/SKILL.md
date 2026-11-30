---
name: verificar-day-strip-black-box
description: "Verifica o DayStrip (§10.1.2) e o BlackBoxTimeline (§10.1.3) do @betinhos-executive-service/ui: faixa de 14/30 dias com estado por forma e aria-label, visor da caixa-preta com tempo relativo, filtro por tipo, retrato recolhível, Baixar JSON e Drawer, nos dois temas e em 390 px. Use após mudar DayStrip.tsx, BlackBoxTimeline.tsx, day-strip.css, black-box-timeline.css ou as seções DayStrip e BlackBoxTimeline da vitrine."
---
# Verificar DayStrip e BlackBoxTimeline

## Cobre
- Código: `packages/ui/src/components/DayStrip.tsx`, `day-strip.css`, `DayStrip.test.tsx`, `BlackBoxTimeline.tsx`, `black-box-timeline.css`, `BlackBoxTimeline.test.tsx`.
- Exemplo vivo: vitrine, seções `showcase-DayStrip` e `showcase-BlackBoxTimeline` (dados fictícios; o Drawer abre por `?caixapreta`).

## Preparar ambiente
- `pnpm install --frozen-lockfile` na raiz; `pnpm -C apps/vitrine dev`.
- Chromium: playwright-core com o chrome de `~/.cache/ms-playwright/chromium-*/chrome-linux/chrome`.

## Roteiro
1. `pnpm --filter @betinhos-executive-service/ui exec vitest run src/components/DayStrip src/components/BlackBoxTimeline` passa e `pnpm -r typecheck` sem erros.
2. Vitrine em 1440 px, `DayStrip`:
   - a faixa compacta tem 14 imagens e a normal 30; cada `role="img"` tem `aria-label` com data e estado;
   - os quatro estados se distinguem sem cor (cheio, vazio, cheio com ponto, vazio com traço; no compacto os 2 primeiros dias são `nodata`): conferir no print em tons de cinza;
   - nenhuma rolagem horizontal na página.
3. `BlackBoxTimeline`:
   - passos do mais antigo (-5 min 12 s) ao erro (0 s); o erro com fundo `danger-soft` e selo "Erro";
   - filtro "Rede" mostra só os passos de rede e "Mostrar todos" volta; o retrato abre e mostra o JSON formatado; no exemplo "Retrato acima de 200 KB" ele aparece cortado, com o aviso, e o JSON baixado vem inteiro;
   - "Baixar JSON" mostra "Baixou N KB" (callback da vitrine); sem callback baixa o Blob.
4. Abrir `?caixapreta`: o visor cabe no Drawer sem rolagem horizontal; Esc fecha.
5. Tema escuro (`document.documentElement.dataset.theme = 'dark'`): erro, passos de toque/rede, bordas do DayStrip e `pre` legíveis.
6. Em 390 px e num Drawer estreito (a regra é container query, não a janela): tempo estreito, selo na linha do texto, sem rolagem horizontal, retrato rola dentro do `pre`.
7. Console: zero erros, exceto o 404 conhecido de `/favicon.ico`.

## Casos de borda
- Tempo: `-12400` → "-12,4 s"; `-59960` → "-1 min 00 s" (sem "60,0 s"); `0` e `-0,3` → "0 s"; `-999,6` → "-1,0 s"; `t` ausente → "—".
- Tipo de passo desconhecido: ícone genérico, "Outro" para o leitor de tela, filtro "Outro".
- `passos` ausente/nulo, retrato com BigInt ou ciclo: nada derruba o visor.
- Data inválida no DayStrip (inclusive `2026-13-05`) volta o texto original no `aria-label`.
- `blackBox` nulo, sem passos ou filtro sem resultado: `EmptyState`.
- `retrato` ausente: aviso no bloco recolhível.
