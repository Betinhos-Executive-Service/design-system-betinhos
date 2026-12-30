# Betinhos Design System

**Versão:** 3.15.2

**Status:** fonte oficial inicial

**Atualizado em:** 18 de novembro de 2026

**Idioma-base:** pt-BR

**Nome descritivo:** Operacional Premium
**Origem visual:** interface do app Gestão de Erros Operacionais / Módulo Qualidade

> Este é o arquivo mestre. Se uma IA puder receber apenas um arquivo, forneça este documento inteiro. Ele contém identidade, fundamentos, tokens, componentes, padrões, acessibilidade, conteúdo, governança e contrato de execução.

## Protocolo obrigatório de resposta da IA

Regra absoluta: toda resposta cujo assunto seja design, UI, UX, componente visual, revisão visual, acessibilidade visual, motion ou design system deve começar exatamente, no primeiro caractere, com:

```text
DESIGN CONTEXTO
```

Não coloque saudação, título Markdown, resumo, justificativa, lista, emoji ou qualquer outro texto antes desse prefixo. A regra vale para análise, plano, pergunta, implementação, revisão e resposta final. Depois do prefixo, a IA responde normalmente e segue todo o restante deste documento.

## Descoberta a partir de um repo filho

Quando uma IA estiver em qualquer pasta dentro do diretório pai `vscode`, a instrução curta é:

```text
Leia integralmente o DESIGN_SYSTEM.md do diretório pai antes de alterar qualquer UI.
Depois preserve os contratos do repo atual e aplique somente os tokens, componentes e regras autorizados pelo design system.
```

Procedimento obrigatório da IA:

1. Resolva o repo atual e procure `DESIGN_SYSTEM.md` subindo diretórios.
2. Leia primeiro o arquivo encontrado no pai comum dos repos.
3. Leia `AGENTS.md`, `CLAUDE.md` e instruções locais do repo atual.
4. Trate o design system do pai como autoridade visual; instruções locais podem restringir, mas não liberar gradiente, novos valores visuais ou mudança no tema escuro.
5. Inspecione a implementação real antes de editar. Preserve DOM, IDs, `data-*`, handlers, payloads e comportamento.
6. Mapeie cada decisão para token semântico ou de componente.
7. Faça mudança cirúrgica. Se pedido for somente cor, não altere estrutura, spacing, tipografia ou motion.
8. Inicie a resposta com `DESIGN CONTEXTO` quando o pedido tratar de design, UI ou UX.
9. Execute o gate local disponível, preferencialmente `npm run design:check` e `npm run check`.

O tema padrão é o **claro**. O tema escuro existe nos tokens e é opt-in pelo app (§2.3); nada muda sem `data-theme`.

---

## 0. Contrato obrigatório para IA

Ao criar ou alterar qualquer interface Betinhos, siga esta ordem:

1. Preserve contratos funcionais, DOM, IDs, `data-*`, handlers, payloads e regras de negócio existentes.
2. Use os tokens deste documento. Não invente cores, fontes, sombras, raios ou animações.
3. Reutilize componentes e padrões existentes antes de criar novos.
4. Mantenha a personalidade **operacional premium**: precisa, sóbria, clara, compacta e humana.
5. Garanta responsividade, teclado, foco visível, contraste e redução de movimento.
6. Não redesenhe a marca ou o logo sem um arquivo oficial e autorização explícita.
7. Se faltar um padrão, componha com os tokens existentes e documente a nova decisão; não crie uma estética paralela.
8. Entregue estados `default`, `hover`, `active`, `focus-visible`, `disabled`, `loading`, `error` e `empty` quando aplicáveis.
   - Feedback ao toque (`active`) é obrigatório em todo controle e vale também no mobile: botões e controles compactos encolhem para 97% (cheios também escurecem), linhas, itens e opções ganham fundo `color.surface.soft`, botões de ícone ganham fundo `color.border` e encolhem para 94%. Resposta em 60 ms, sem flash cinza do navegador (`-webkit-tap-highlight-color: transparent`) e sem atraso de duplo toque (`touch-action: manipulation`). Hover só em `(hover: hover) and (pointer: fine)`. Com `prefers-reduced-motion`, sem escala. Implementação: `packages/ui/src/components/touch-feedback.css`.
9. Valide visualmente desktop e mobile. Execute testes/build disponíveis antes de declarar conclusão.
10. Ao divergir deste sistema, explique a necessidade e peça aprovação.
11. Nunca use gradiente, em nenhum canal ou componente.
12. Use `#FCFCFB` como fundo padrão de listas, campos, buscas e cabeçalhos neutros. Preserve bordas, layout, tipografia, motion e comportamento. Azul permanece apenas em foco, seleção, status, ícones e ações.
13. Não crie outro tema, nova paleta, nova fonte, novo radius, nova shadow ou novo breakpoint sem aprovação explícita.
14. Todo app deve implementar o contrato de versionamento automático descrito abaixo.

### Versionamento obrigatório dos apps

- Todo app deve exibir permanentemente sua versão no formato exato `v0.0.0 dd/mm/yyyy`.
- A versão deve permanecer visível em todas as telas e estados, inclusive erro de conexão, sem depender de menu, modal, tooltip ou ação do usuário.
- A apresentação deve ser extremamente sutil, sem competir com conteúdo, navegação ou ações. Não pode capturar clique, foco ou toque.
- Cada execução de `npm run dev` e `npm run push` deve incrementar automaticamente o PATCH da versão e atualizar a data.
- A data deve usar `America/Sao_Paulo`.
- O artefato publicado deve incorporar a mesma versão mostrada na interface.
- A automação deve manter `package.json` e `package-lock.json` sincronizados quando existirem.

### Prompt copiável para outra IA

```text
DESIGN CONTEXTO

Use o arquivo DESIGN_SYSTEM.md como fonte de verdade visual e de conteúdo.
Objetivo: [descreva a tela ou artefato].
Tecnologia/formato: [React, HTML, Power Apps, Power BI, apresentação, e-mail etc.].

Regras:
- Preserve toda funcionalidade e contratos existentes.
- Aplique os tokens e componentes do design system; não invente nova linguagem visual.
- Mantenha a estética operacional premium: navy profundo, azul funcional, superfícies claras, Manrope, alta legibilidade, densidade compacta e motion curto.
- Nunca use gradiente. Em listas, campos, buscas e cabeçalhos neutros, use off-white #FCFCFB e altere somente a cor.
- Implemente todos os estados relevantes, responsividade e WCAG 2.2 AA.
- Use ícones Lucide, sem emoji como ícone de interface.
- Mostre no final quais tokens/componentes foram usados, o que foi validado e qualquer exceção.
```

### Critérios de aceite para saída de IA

- [ ] Parece parte da mesma família do Módulo Qualidade.
- [ ] Usa Manrope e a paleta autorizada.
- [ ] Hierarquia é clara sem excesso de decoração.
- [ ] Fundo, superfícies, bordas e sombras respeitam os níveis definidos.
- [ ] Todos os controles têm estados completos.
- [ ] Não depende somente de cor para comunicar status.
- [ ] Funciona a partir de 320 px e não cria rolagem horizontal acidental.
- [ ] Foco por teclado permanece visível e não fica coberto.
- [ ] Motion usa apenas propriedades baratas e respeita `prefers-reduced-motion`.
- [ ] Textos soam humanos, precisos e operacionais.
- [ ] A resposta começa exatamente com `DESIGN CONTEXTO` quando tratar de design, UI ou UX.
- [ ] Versão `v0.0.0 dd/mm/yyyy` sempre visível e atualizada por `npm run dev` e `npm run push`.

---

## 1. Essência da identidade

### 1.1 Posicionamento visual

**Operacional premium** não significa luxo ornamental. Significa controle, confiança e precisão percebidos em cada detalhe.

| Princípio | Expressão visual | Evitar |
| --- | --- | --- |
| Confiança | navy profundo, alinhamento rigoroso, dados claros | azul genérico dominante, efeitos chamativos |
| Pontualidade | hierarquia rápida, datas e estados fáceis de localizar | interfaces que exigem procura |
| Discrição | superfícies claras, sombras suaves, pouco ruído | gradientes decorativos, brilho, glassmorphism pesado |
| Cuidado humano | texto direto, feedback imediato, estados vazios úteis | linguagem fria, erro culpabilizador |
| Controle operacional | densidade compacta, tabelas e filtros previsíveis | cards gigantes, espaço desperdiçado |

### 1.2 Personalidade

- **Precisa:** cada elemento tem função clara.
- **Segura:** contraste alto e navegação estável.
- **Sóbria:** cor de marca concentrada em ações e orientação.
- **Ágil:** respostas visuais curtas; sem animação decorativa recorrente.
- **Humana:** mensagens explicam o próximo passo.

### 1.3 Assinatura visual reconhecível

1. Navy `#001A3D` como âncora institucional.
2. Azul `#2159D2` para ação, seleção e informação.
3. Título de página em Centabel Book; todo o resto em Manrope, com títulos compactos e fortes.
4. Fundo cinza neutro + superfícies brancas com borda fria e sombra baixa.
5. Cantos entre 8 e 12 px; pílulas apenas para status e metadados curtos.
6. Ícones Lucide lineares.
7. Densidade alta, porém legível: módulos de 8–16 px e texto funcional de 11–13 px.
8. Feedback tátil sutil: `scale(.97)` no pressionar; entradas rápidas em `ease-out`.

### 1.4 O que esta identidade não é

- Não é interface de app de táxi.
- Não é fintech neon.
- Não é dashboard futurista escuro.
- Não é material genérico com cards inflados.
- Não é luxo dourado/preto.
- Não usa ilustração infantil, emojis ou gradientes. Gradiente é proibido.

---

## 2. Arquitetura do sistema

O mercado maduro separa decisões em três camadas:

```text
Primitivos → Semânticos → Componente
valor bruto    propósito    aplicação local
navy-900       bg-brand     nav.background
```

### 2.1 Regras de token

- **Primitivo:** valor bruto; nunca descreve contexto (`navy.900`, `space.3`).
- **Semântico:** descreve intenção (`color.text.primary`, `color.action.primary`).
- **Componente:** descreve uso específico (`button.primary.background`).
- Componentes não devem consumir primitivos diretamente quando existe token semântico.
- Tema novo altera aliases semânticos; não duplica componentes.
- Token removido deve ser marcado como obsoleto por uma versão antes da exclusão.
- Nomes usam minúsculas, pontos no JSON e hífens no CSS.

### 2.2 Fontes de verdade

| Artefato | Função | Prioridade |
| --- | --- | --- |
| `design-tokens.json` | única fonte de valores e aliases | 1 |
| `DESIGN_SYSTEM.md` | intenção, proibições, componentes e uso por IA | 1 |
| `design-tokens.css` | saída web gerada; nunca editar manualmente | derivado |
| `src/styles.css` | evidência histórica do app de origem | referência |

Em conflito de intenção, este documento vence. Em conflito de valor, `design-tokens.json` vence e o CSS deve ser regenerado com `npm run design:generate`.

### 2.3 Tema e arquivos derivados

- Tema padrão: claro (`:root`).
- Tema escuro: opt-in no elemento raiz. `<html data-theme="dark">` força o escuro; `<html data-theme="auto">` segue `prefers-color-scheme`. Sem o atributo, o app fica no claro, então o bump do pacote não muda nenhum app sozinho.
- O escuro troca só valores: os papéis de `color.semantic`, os tokens de `component.shell`, o anel de foco e as sombras, declarados em `$extensions["com.betinhos.design-system"].modes.dark` do `design-tokens.json`. Componentes não mudam; leem `--bt-*`. Cor nova em CSS de componente usa papel semântico, nunca hex.
- Texto sobre cor cheia (botão primário, danger, selo de contagem, DateTile) usa `color.semantic.on-solid`, que é branco no claro e navy no escuro. A sidebar usa `component.shell.*`, que continua navy nos dois temas.
- Badge, sparkline, delta e estado nunca dependem só da cor: levam texto, ícone ou rótulo para leitor de tela.
- `design-tokens.css` é gerado por `scripts/generate-design-tokens.mjs`.
- `npm run design:check` valida aliases, tema claro padrão com `modes.dark` declarado, contraste AA (4,5:1) dos pares texto/fundo nos dois temas, ausência de gradientes, uso do off-white e sincronismo do CSS. Exceções conhecidas no claro, fora do escopo do 3.2.0: `text-secondary` sobre `canvas` (4,18) e sobre a sidebar.
- `npm run design:publish-parent` publica e verifica os três artefatos no diretório pai.
- Nunca corrija divergência editando o CSS gerado.

---

## 3. Cor

### 3.1 Paleta principal

| Token | Hex | Uso autorizado |
| --- | --- | --- |
| `navy.900` | `#001A3D` | marca, sidebar, CTA principal, datas |
| `navy.800` | `#0B2D5A` | hover de CTA, superfícies institucionais secundárias |
| `blue.600` | `#2159D2` | ação, link, seleção, dado em destaque |
| `blue.100` | `#EDF3FF` | seleção suave, ícone informativo, fundo de badge |
| `ink.950` | `#0F172A` | texto mais forte |
| `ink.900` | `#172033` | texto de controle e linha |
| `slate.700` | `#475569` | texto secundário forte |
| `slate.500` | `#64748B` | texto secundário padrão |
| `slate.400` | `#94A3B8` | texto auxiliar não crítico |
| `gray.100` | `#F0F0F0` | canvas global |
| `gray.050` | `#F7F9FC` | hover, disabled e skeleton; não usar como fundo-base de campo/lista |
| `neutral.050` | `#FCFCFB` | listas, campos, buscas e cabeçalhos neutros |
| `white` | `#FFFFFF` | superfícies elevadas |
| `line.200` | `#E2E8F0` | borda padrão |
| `line.300` | `#CBD5E1` | borda firme (`border-strong`): card de KPI e de alerta |

### 3.2 Cores semânticas

A interface trabalha com cinco estados visuais: neutro, informação, sucesso, atenção e erro. Cada estado é um par: a cor forte serve de texto e de ícone sobre o próprio fundo suave e sobre branco.

| Papel | Forte | Fundo suave | Uso |
| --- | --- | --- | --- |
| Sucesso | `#147A4B` | `#EAF8F1` | concluído, conexão, confirmação |
| Atenção | `#856000` | `#FFF7DF` | prazo, cautela, pendência |
| Erro/perigo | `#C12F45` | `#FFF0F3` | falha, atraso crítico, exclusão |
| Informação | `#2159D2` | `#EDF3FF` | ajuda, seleção, atualização |
| Neutro | `#0F172A` | `#E2E8F0` | rascunho, encerrado, sem estado |

Um fluxo com mais de cinco etapas reaproveita esses estados e se diferencia pelo rótulo.

Obsoletos desde a 1.3.0 (continuam gerados por uma versão; não usar em trabalho novo): roxo `purple.700`/`purple.100`, laranja `orange.700`/`orange.100`, `green.600` e `amber.700` como texto, `color.text.control` (igual a `color.text.primary`) e `color.text.tertiary` (restrito à marca de versão do app).

Componentes consomem apenas tokens semânticos (`--bt-color-brand`, `--bt-color-action`, `--bt-color-success`…). Primitivos (`navy.900`, `blue.600`…) existem para compor os semânticos e não entram em componente novo.

### 3.2.1 Cores da marca

Valores do Manual de Uso da Marca, para capas, apresentações, e-mail institucional, impressos e qualquer peça que leve o logotipo. Não entram em tela de produto.

| Token | Hex | RGB | CMYK |
| --- | --- | --- | --- |
| `marca.azul` | `#001A35` | 0 26 53 | 100 60 0 80 |
| `marca.dourado` | `#CFA85D` | 207 168 93 | 25 35 70 0 |
| `marca.preto` | `#1D1D1B` | 29 29 27 | 0 0 0 100 |

Dourado é título, fio e destaque sobre `marca.azul` (7,8:1); sobre branco fica em 2,2:1 e nunca é texto. O navy da interface (`#001A3D`) e o azul da marca (`#001A35`) são tokens distintos; não troque um pelo outro.

### 3.3 Proporção de uso

- 70–80%: branco e cinzas claros.
- 15–25%: navy, texto e bordas.
- 5–10%: azul e cores semânticas.
- Navy pode ocupar 100% da sidebar, cabeçalho institucional ou capa.
- Cores de status aparecem em pontos, badges, bordas ou fundos suaves; não em grandes planos.

### 3.4 Regra determinística de superfícies

| Papel | Token | Valor | Aplicação |
| --- | --- | --- | --- |
| Canvas | `color.canvas` | `#F0F0F0` | fundo global externo |
| Surface | `color.surface` | `#FFFFFF` | cards, painéis e drawers |
| Neutral | `color.surface.neutral` | `#FCFCFB` | listas, campos, buscas e cabeçalhos |
| Interactive | `color.surface.soft` | `#F7F9FC` | hover, disabled e skeleton |

Regras:

- azul somente em foco, seleção, status, ícones e ações;
- `#FAFBFD` e `#FBFCFD` são legados; proibidos em trabalho novo;
- mudança de superfície altera somente `background-color`;
- não alterar bordas, layout, spacing, tipografia, radius, shadow, motion ou comportamento;
- não “compensar” a neutralização com novos efeitos ou cores.

### 3.5 Combinações aprovadas

| Texto | Fundo | Contraste medido | Uso |
| --- | --- | --- | --- |
| `#001A3D` | `#FFFFFF` | 17.28:1 | títulos e texto institucional |
| `#0B2D5A` | `#FFFFFF` | 13.66:1 | CTA/hover e títulos |
| `#2159D2` | `#FFFFFF` | 6.13:1 | links e texto azul |
| `#64748B` | `#FFFFFF` | 4.76:1 | texto secundário normal |
| `#285DB5` | `#EDF3FF` | 5.68:1 | badge informativo |
| `#147A4B` | `#E9F8F0` | 4.89:1 | badge de sucesso |
| `#9F2940` | `#FFF0F3` | 6.63:1 | badge de erro |

Não use `slate.400` para texto pequeno essencial. Não aplique opacidade ao texto para “suavizar”; escolha token de cor apropriado.

### 3.6 Status nunca depende só de cor

Combine pelo menos dois sinais:

- cor + texto;
- cor + ícone;
- cor + posição/forma;
- borda crítica + rótulo “Atrasado”.

---

## 4. Tipografia

### 4.1 Família

```css
font-family: "Manrope", "Segoe UI", sans-serif;
```

- Manrope é obrigatória em produtos digitais. Pesos autorizados: 400, 500, 600, 700, 800.
- `Segoe UI` é fallback de sistema.
- `Consolas, monospace` é restrita a IDs, nomes lógicos, código e valores técnicos.
- **Centabel Book** (`font.family.display`, `"Centabel Book", Georgia, serif`) é a fonte de títulos do Manual da Marca. Em tela de produto ela aparece em um único lugar: o título de página (`typography.heading-page`), peso 400, cor `color.brand`. Não use em card, drawer, botão, tabela ou KPI, e não aplique negrito: a fonte só tem o peso Book.
- Em materiais de marca, Centabel Book faz títulos e destaques e Area Normal faz textos longos.
- O app precisa embutir o arquivo `centabel-book.ttf` e declarar o `@font-face`; sem ele o título cai em Georgia.
- Fora esses casos, não misture serifas ou fontes display decorativas.

### 4.2 Escala tipográfica

| Token | Tamanho / linha | Peso padrão | Uso |
| --- | --- | --- | --- |
| `label.micro` | 11 / 14 px | 700–800 | metadata, badge, cabeçalho de tabela |
| `body.small` | 12 / 17 px | 500–700 | auxílio, lista densa |
| `body.default` | 13 / 20 px | 400–600 | controles e corpo compacto |
| `body.comfortable` | 14 / 22 px | 400–600 | texto corrido e materiais externos |
| `heading.3` | 17 / 22 px | 700–800 | título de card/painel |
| `heading.2` | 20 / 25 px | 700–800 | detalhe, drawer, seção forte |
| `heading.1` | 28–40 / 1.08 | 400 + traço de 0,5 px, Centabel Book | título de página responsivo |
| `metric` | 26–38 / 1 | 800 | KPI isolado |
| `display` | 40–56 / 1.02 | 700–800 | capa/apresentação, nunca em UI densa |

### 4.3 Regras de composição

- Título de página em Centabel Book: `letter-spacing: 0`. Demais títulos em Manrope 800.
- Eyebrows/rótulos: caixa alta, 800, `letter-spacing: .08em–.10em`.
- Corpo: caixa normal; nunca parágrafos em caixa alta.
- Largura ideal de texto corrido: 55–75 caracteres.
- Números tabulares em relatórios podem usar `font-variant-numeric: tabular-nums`.
- Não reduza texto funcional abaixo de 11 px.
- Em material externo e mobile, prefira corpo de 14–16 px quando a densidade operacional não for necessária.

---

## 5. Espaçamento, tamanho e densidade

### 5.1 Escala base de 4 px

| Token | Valor | Uso típico |
| --- | --- | --- |
| `space.0` | 0 | reset |
| `space.0_5` | 2 px | microalinhamento |
| `space.1` | 4 px | gap interno mínimo |
| `space.1_5` | 6 px | listas densas |
| `space.2` | 8 px | controles e badges |
| `space.2_5` | 10 px | cards compactos |
| `space.3` | 12 px | módulos padrão |
| `space.3_5` | 14 px | cards |
| `space.4` | 16 px | seção e superfície |
| `space.5` | 20 px | separação forte |
| `space.6` | 24 px | layout |
| `space.8` | 32 px | bloco editorial |
| `space.10` | 40 px | capa/marketing |
| `space.12` | 48 px | seção externa |

Use valores intermediários existentes de 7, 9, 11, 13, 15 e 17 px apenas em componentes herdados; componentes novos devem preferir a escala de 4 px.

### 5.2 Alturas de controle

| Contexto | Compacto | Padrão | Confortável/mobile |
| --- | --- | --- | --- |
| Botão | 32 px | 40 px | 44 px |
| Input/select | 32 px | 40 px | 44 px |
| Icon button | 32 px | 40 px | 44 px |
| Linha de tabela | 54–62 px | 64 px | card responsivo 78–88 px |
| Linha de tabela — Densa (grades operacionais editáveis) | 44 px (`component.table.row-dense`) | — | 44 px (alvo touch mantido) |

Valores normativos: `compact=32px`, `default=40px`, `touch=44px`, `prominent=48px`. Não use intervalo ao implementar um controle; selecione uma variante.

A variante **Densa** de linha de tabela (`component.table.row-dense` = 44 px, CSS `--bt-table-row-dense`) é exclusiva de grades operacionais editáveis; as regras de uso estão em §10.9.

Alvo de ponteiro deve ter no mínimo 24 × 24 px com espaçamento conforme WCAG 2.2 AA; a meta interna Betinhos é 44 × 44 px em touch.

### 5.3 Densidade

- **Compacta:** backoffice, tabelas, filtros, settings.
- **Padrão:** formulários, drawers, detalhes.
- **Confortável:** landing pages, apresentações, conteúdo institucional.
- Densidade não pode reduzir legibilidade nem área de toque.

### 5.4 Espaço útil (sem respiro à toa)

Em produto (backoffice, listas, quadros, drawers e App Motoristas), todo espaço vazio precisa de função: separar grupos, dar área de toque ou ler o conteúdo. Espaço sem função é defeito, não estilo.

- **Topo da página:** o título ou a linha de comando começa a no máximo `space.3` (12 px) do topo da área principal. Entre o cabeçalho e o conteúdo, também no máximo `space.3`.
- **Sem bloco redundante acima do título:** nada de eyebrow, caminho ou descrição que repete o menu ou o nome da tela. Use só quando trouxerem informação nova (ex.: caminho com hierarquia real).
- **Uma linha de comando:** título, seletor de visão, filtros rápidos e ação primária dividem a mesma linha quando cabem. Não empilhe linhas meio vazias, e não deixe um controle sozinho numa linha no celular quando ele cabe ao lado dos outros.
- **Gaps pela escala de densidade compacta** (§5.3): `space.2`–`space.3` entre controles e blocos irmãos, `space.4` só para separar seções diferentes. `space.6` ou mais fica para conteúdo editorial e marketing.
- **Padding de contêiner:** card e painel com `space.3`–`space.4`. Não some padding de contêineres aninhados (card dentro de card, seção dentro de painel com padding próprio): só a camada de fora tem respiro.
- **Altura cheia, uma rolagem:** o conteúdo vai até o fim da janela, e a página não rola por fora de colunas que já rolam por dentro.
- **Estado vazio** ocupa o mínimo: uma linha de texto ou um bloco curto, nunca uma área alta vazia.
- **Confira:** no print do celular (412 px) e do desktop (1440 px), toda faixa vazia acima de 24 px precisa de motivo. Se não tiver, corte.

---

## 6. Forma, borda e elevação

### 6.1 Raios

| Token | Valor | Uso |
| --- | --- | --- |
| `radius.xs` | 6 px | código, microcontrole |
| `radius.sm` | 8 px | botão pequeno, opção |
| `radius.md` | 10 px | input, botão, card interno |
| `radius.lg` | 12 px | card e superfície principal |
| `radius.xl` | 17 px | navegação móvel flutuante |
| `radius.full` | 999 px | badge, pill, avatar circular |

- Não use raio acima de 12 px em cards desktop comuns.
- Não use `radius.full` em botões retangulares comuns; exceção: FAB/CTA flutuante.

### 6.2 Bordas

- Padrão: `1px solid #E2E8F0`.
- Hover: escurecer para `#C7D2E2` sem aumentar espessura.
- Proibido destacar card, citação, aviso ou bloco de texto com faixa lateral grossa (`border-left` de 2 px ou mais, em cor de marca ou de status). A caixa usa a borda padrão nos quatro lados; destaque vem de título, ícone, `Badge` ou de um `Alert`/`Banner` do DS. Exceção: indicador de item ativo na navegação.
- Foco: borda `#6C91E8` + anel azul de 3 px com alpha 11%.
- Erro: borda `#F2C2CC` + mensagem `#A32840`.
- Atraso: borda `#F2C6CF` + fundo `#FFFAFB`.

### 6.3 Sombras

| Token | Valor | Uso |
| --- | --- | --- |
| `shadow.card` | `0 1px 2px rgba(0,26,61,.08), 0 4px 14px rgba(0,26,61,.10)` | card de KPI e de alerta (StatCard, AlertCard) |
| `shadow.surface` | `0 8px 24px rgba(0,26,61,.045)` | card comum |
| `shadow.panel` | `0 10px 28px rgba(0,26,61,.045)` | painel maior |
| `shadow.popover` | `0 18px 42px rgba(15,23,42,.18), 0 2px 7px rgba(15,23,42,.08)` | select/popover |
| `shadow.drawer` | `-24px 0 70px rgba(0,18,45,.22)` | drawer lateral |
| `shadow.toast` | `0 12px 35px rgba(0,18,45,.18)` | toast |
| `shadow.action` | `0 12px 30px rgba(33,89,210,.30)` | ação flutuante |

Sombras são frias, azuis e discretas. Não use sombra preta pesada.

---

## 7. Ícones, marca e imagem

### 7.1 Ícones

- Biblioteca padrão: **Lucide**.
- Estilo: outline, `stroke-width` padrão da biblioteca.
- Tamanhos: 14 px metadata; 16 px ação pequena; 18 px controle; 20 px navegação; 24 px destaque; 32–36 px empty/error.
- Ícone acompanha rótulo em ações não óbvias.
- Não misture filled icons, emojis e Lucide na mesma interface.
- Cor herda do texto ou token semântico.

### 7.2 Marca de produto

O app de origem usa um bloco de marca, não um logotipo institucional definitivo:

- contêiner 40 × 40 px;
- raio 11 px;
- fundo azul `#2159D2`;
- ícone branco central;
- sombra de ação azul.

Esse padrão pode identificar módulos internos. Não deve substituir o logotipo oficial da Betinhos em materiais externos.

### 7.3 Logotipo institucional

- Use somente arquivo oficial fornecido.
- Mantenha área de respiro mínima equivalente à altura da letra dominante ou ao módulo do símbolo.
- Não distorça, incline, aplique sombra, contorno ou cor não aprovada.
- Sobre navy, prefira versão branca oficial; sobre branco, versão navy oficial.
- Sem arquivo oficial, escreva “Betinhos Executive Service” em Manrope 800; não invente símbolo.
- Regras do Manual de Uso da Marca: versão principal em fundos claros e neutros; versão negativa em fundos escuros; símbolo isolado só em redução ou quando a marca já é reconhecida. Área de proteção igual à altura da letra “O” em todos os lados. Largura mínima de 180 px no digital e 80 mm no impresso. Proibido distorcer, rotacionar ou recolorir.
- Os gradientes e brilhos do símbolo pertencem ao arquivo oficial do logotipo e não autorizam gradiente em nenhum outro lugar.

### 7.4 Fotografia

Direção recomendada para materiais externos:

- cenas reais de transporte executivo e cuidado operacional;
- pessoas naturais, ambiente limpo, enquadramento seguro e discreto;
- luz neutra ou levemente fria;
- preferência por detalhe de atendimento, porta aberta, recepção e contexto corporativo;
- evite banco de imagem com pose artificial, luxo ostentatório, cidade neon e estética de corrida por aplicativo.

Overlay sobre foto: camada sólida/translúcida navy entre 60% e 84% quando houver texto. Nunca use gradiente. Texto sempre branco com contraste validado.

### 7.5 Ilustração

- Geométrica, linear, técnica e simples.
- Navy/azul + um semântico contextual.
- Sem cartoon, 3D inflado ou mascotes sem projeto específico.

---

## 8. Layout e responsividade

### 8.1 Grade de produto

- Desktop: sidebar fixa/sticky de 238 px + conteúdo fluido.
- Conteúdo: largura máxima 1500 px; margem automática.
- Padding desktop: 22 px vertical / 26 px horizontal.
- Gap estrutural: 12–16 px.
- Cards de KPI: quatro colunas; duas abaixo de 1120 px; duas/uma em mobile conforme conteúdo.
- Relatórios: duas colunas; uma abaixo de 820 px.

### 8.2 Breakpoints oficiais

| Nome | Largura | Comportamento |
| --- | --- | --- |
| `wide` | acima de 1120 px | grade completa |
| `desktop-compact` | até 1120 px | métricas em duas colunas, tabela simplificada |
| `mobile` | até 820 px | sidebar sai, header e bottom nav entram |
| `small` | até 560 px | formulários e filtros em uma coluna |
| `narrow` | até 380 px | navegação e textos mais compactos |

### 8.3 Navegação mobile

- Barra flutuante inferior, largura `calc(100% - 16px)`, máximo 520 px.
- Fundo branco 96%, borda navy 9%, sombra fria, raio 17 px.
- Respeitar `var(--bt-safe-bottom-util)` (§8.5).
- Botão mínimo 44–46 px de altura.
- Estado ativo usa azul; sem grande preenchimento azul no tap.
- Máximo recomendado: cinco destinos primários.

### 8.4 Regras responsivas

- Comece pelo conteúdo, não por uma redução proporcional do desktop.
- Tabela vira lista/card; não force seis colunas em tela estreita.
- Drawer vira largura total abaixo de 560 px.
- Ação primária continua visível, mas não cobre conteúdo.
- Truncar somente identificadores/títulos de linha; texto crítico deve quebrar.
- Nunca ocultar informação necessária para completar tarefa.

### 8.5 Área segura, altura e teclado (iOS)

Nenhuma unidade de CSS acompanha o teclado do iOS, e no app instalado `100%`, `svh` e `dvh` ficam ~47 px curtos. A regra mora no Design System; o app só usa os tokens.

| Token | Valor |
|---|---|
| `--bt-safe-top`, `-right`, `-bottom`, `-left` | `env(safe-area-inset-*, 0px)` |
| `--bt-safe-bottom-util` | base segura que some quando o teclado cobre a base: `max(0px, safe-bottom − teclado)` |
| `--bt-tela-h` | altura útil da tela: `100vh`, `100dvh` onde existe; no app instalado (`display-mode: standalone`) `min(100lvh, 100dvh + safe-top)`, porque o iOS 26 mede `100%`/`svh`/`dvh` ~47 px curtos. Só CSS: o instalador não grava |
| `--bt-teclado-h` | `0px`; só o instalador altera (`innerHeight − visualViewport.height − offsetTop`; 0 com zoom ou abaixo de 80 px, que é barra de rolagem ou arredondamento) |
| `--bt-tela-visivel-h` | `calc(var(--bt-tela-h) - var(--bt-teclado-h))` |

- **Uma chamada por app:** `import { instalarViewport } from '@betinhos-executive-service/ui'` (ou `.../ui/viewport`, sem React, para página HTML pura) e `instalarViewport()` na inicialização. Idempotente; devolve a função que desfaz. Mantém `--bt-teclado-h`, marca `<html data-bt-teclado>` enquanto o teclado está aberto (o `Sheet` a meia altura vira cheio e o corpo rola) e marca `<html data-bt-viewport>`: com o `AppShell` montado (que marca `<html data-bt-shell>`; página HTML pura com o shell escrito à mão põe a marca ela mesma), trava o documento (quem rola é `.bt-shell__main`) e o instalador corrige, no `scroll` e nos demais eventos, o deslocamento que o iOS deixa depois do teclado.
- **`viewport-fit=cover` é obrigatório** no `<meta name="viewport">`; sem ele o aparelho informa 0 nos insets e a barrinha de início cobre o rodapé.
- **Proibido `100vh` (e `100dvh`, `100svh`, `100lvh`) e `env(safe-area-inset-*)` fora do DS.** Use `--bt-tela-h`, `--bt-tela-visivel-h` e `--bt-safe-*`. A trava é o stylelint: `extends: ['@betinhos-executive-service/ui/stylelint-area-segura']`.
- **Rodapé fixo, gaveta, modal e sheet:** altura máxima por `--bt-tela-visivel-h`; o rodapé fica acima do teclado. A base segura (34 px) não zera com o teclado no iOS, por isso rodapé usa `--bt-safe-bottom-util`, nunca `--bt-safe-bottom` somado ao teclado.
- **`--bt-safe-bottom` ou `--bt-safe-bottom-util`:** `--bt-safe-bottom` para o que não sobe com o teclado (rodapé do shell, rail); `--bt-safe-bottom-util` para o que sobe (rodapé de gaveta e de sheet, dock, barra de seleção).
- **O que a trava do stylelint cobre:** declarações em `.css` com `100vh`/`100dvh`/`100svh`/`100lvh` e `env(safe-area-inset-*)`. Não cobre `vh` parcial (`60vh`), estilo inline nem `window.innerHeight` em TS.
- **Campo com 16 px no toque** (`@media (pointer: coarse)`): abaixo disso o iOS dá zoom ao focar. Os campos do DS já fazem; campo próprio repete a regra.
- **Medido** (iPhone 390x844, iOS 26.3, app instalado, 16/12/2026): topo 47 px, base 34 px, teclado ~403 px (pico 420); `100%`/`svh` = 797, `lvh` = 844 no app com `cover`. Safari em aba e Android: sem medida do aparelho.

---

## 9. Motion e feedback

### 9.1 Curvas

```css
--ease-out: cubic-bezier(.23, 1, .32, 1);
--ease-in-out: cubic-bezier(.77, 0, .175, 1);
--ease-drawer: cubic-bezier(.32, .72, 0, 1);
```

### 9.2 Durações

| Token | Duração | Uso |
| --- | --- | --- |
| `instant` | 90 ms | popover/select pequeno |
| `fast` | 140–160 ms | press, hover, cor, foco |
| `normal` | 180–220 ms | toast, dropdown, drawer |
| `slow` | 260–300 ms | transição espacial rara |

### 9.3 Regras

- Animação precisa comunicar feedback, estado ou relação espacial.
- Pressionáveis: `transform: scale(.97)`; select compacto pode usar `.99`.
- Entrada: rápida e `ease-out`.
- Saída: aproximadamente 75% da duração de entrada.
- Anime `transform` e `opacity`; evite `height`, `width`, `margin`, `padding`.
- Hover visual somente em `@media (hover: hover) and (pointer: fine)`.
- Não use `transition: all`.
- Não anime ações recorrentes de teclado.
- Popover nasce perto do gatilho; modal permanece centrado.
- Nunca entrar a partir de `scale(0)`; mínimo `.95` + opacidade.
- Backdrop de tela inteira não usa blur pesado. Drawer mantém overlay e sombra.

### 9.4 Redução de movimento

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
```

---

## 10. Componentes

Cada componente deve documentar anatomia, variantes, estados, conteúdo, acessibilidade e comportamento responsivo.

### 10.1 App shell

**Anatomia:** sidebar/brand/nav/conexão + área principal + ações de contexto.

- Sidebar navy, 238 px, texto branco/cinza azulado.
- Item de navegação: 44 px, raio 10 px, ícone 20 px, peso 700.
- Todo item e grupo da sidebar principal do AppShell tem ícone Lucide. O ícone precisa representar a tela (não genérico) e ser distinto dos itens vizinhos e dos demais do menu, para o trilho recolhido continuar legível. Repetir ícone só quando for a mesma função em grupos diferentes (ex.: "Assistente" de cada departamento). Item sem ícone não entra no menu.
- Ativo: branco + fundo branco 12%.
- Grupo-link (`NavGroup.href`, sem itens): link direto no nível dos grupos, sem acordeão nem contagem; uso exclusivo da Página inicial, sempre o primeiro do menu. No trilho é um link, sem popover.
- Rodapé: status de conexão com ponto e texto; nunca só ponto.
- Versão do build (`version`, texto de `formatBuild`): última linha do rodapé, 11 px, cor do texto secundário da sidebar, sem foco nem clique. No trilho fica no pé, centralizada e quebrada em linhas no ` · `. App com `AppShell` passa a versão por aqui e não usa o `BuildBadge` flutuante, que fica para telas sem shell.
- No desktop, pode recolher para trilho de 72 px por ação explícita do usuário. Nesse estado, preserve ícones, `title` e `aria-label`; textos não somem em mobile, onde a sidebar já não existe.
- Mobile troca sidebar por header sticky e bottom nav.
- No desktop o shell não tem header: o topo é de cada página (§10.2). Telas embutidas por iframe também não ganham header do shell.
- Header mobile: `layout.mobile-header-height` (62 px), com menu, título da tela e, à direita, as ações que a tela registrar; normalmente só atualizar, em botão de ícone com `aria-label`. A ação primária continua no cabeçalho de página.
- Em React, a rota registra título e ações do header mobile com `useShellHeader({ title, actions })` de `@betinhos/ui`; o registro é limpo quando a tela sai. `title` aceita texto ou um gatilho (desde a 3.9, o menu de seções do `ModuleNav`). Sem registro, o header mostra o título do menu.

### 10.1.1 Navegação do módulo (`ModuleNav`)

**Anatomia:** faixa fixa no topo da área principal + itens de seção (ícone, rótulo, indicador) + "Mais" + ações à direita.

- Uso: módulo com várias seções no mesmo app (ex.: Central de Trabalho: Tarefas, Gestão, Boas ideias, Cotações, Projetos, Configurações). Não substitui o `Tabs`: o `Tabs` troca conteúdo **dentro** de uma tela (`role="tablist"`, setas); o `ModuleNav` troca de **seção** (`<nav aria-label>`, item atual com `aria-current="page"`, Tab entre os itens, sem setas).
- Faixa: `position: sticky; top: 0`, `z-index.sticky-header`, fundo `color.surface`, borda inferior `color.border`. Altura 48 px (`control-height.prominent`); `density="compact"` 40 px (`control-height.default`), que vira 44 px em `pointer: coarse`.
- Item: ícone Lucide de 16 px distinto em cada seção (mesma regra do §10.1), rótulo 13 px bold em `color.text-secondary`; ativo em `color.brand` com sublinhado de 2 px em `color.action`, o mesmo visual do `Tabs`. Pode ser `a href` (link real, Ctrl/⌘+clique abre nova aba) ou botão com `onNavigate`; com os dois, o clique simples chama `onNavigate` (roteador da SPA). No menu "Mais" o item vira ação de menu (sem nova aba). Contagem `0` não aparece.
- Indicador: no máximo um por item. `count` neutro (pílula `color.border`; no ativo, `color.action-soft`), `count` com `tone: 'alert'` em `color.danger-soft`/`color.danger` (e "em alerta" em texto para leitor de tela), ou `dot` (ponto `color.danger` de 8 px, com texto para leitor de tela). Acima de 99 vira "99+".
- Excesso: sem barra de rolagem. Os itens que não cabem vão para o menu **"Mais"** (`Menu` do DS), medido com `ResizeObserver` a cada mudança de largura. O item ativo nunca fica no "Mais": troca de lugar com o último visível. Se um item escondido tiver `dot` ou alerta, o "Mais" mostra o ponto.
- Ações (`actions`): chips de contexto (`StatusBadge`, ex.: "8 hoje", "2 atrasadas" em `danger`) e botões de ícone (`Button` `ghost` `compact` com `aria-label`). Nada de ação primária aqui: ela continua no `PageHeader` da seção.
- Celular (< 820 px): a faixa some e as seções vão para a **barra flutuante** na zona do polegar (montada só abaixo de 820 px): pílula de vidro (`color.surface` a 84% com desfoque, `shadow.popover`, raio 28 px) fixa a 16 px do fundo (mais a área segura), em `z-index.mobile-navigation`, com o mesmo `<nav aria-label>`. Até 5 seções ficam lado a lado; com mais, 4 + **"Mais"**, que abre uma segunda linha na própria barra (`aria-expanded`; fecha com Esc, toque fora ou ao escolher; o "Mais" fica ativo e diz "seção atual: …" quando a seção está lá). Cada botão tem 54 px de altura, ícone de 22 px com pílula `color.action-soft` no ativo, rótulo de 11 px (`shortLabel` quando `label` não cabe; o leitor de tela continua lendo `label`) e o indicador sobre o ícone, lido depois do nome. A barra some ao rolar o conteúdo para baixo e volta ao subir ou ao trocar de seção; dentro do `AppShell` o conteúdo ganha folga embaixo para a barra não cobrir o fim da página (fora dele, a tela reserva ~96 px). O `ModuleNav` também registra pelo `useShellHeader` o título (rótulo da seção atual) e as ações do cabeçalho do celular; os chips costumam não caber ao lado do título, então passe `mobileActions` só com os ícones (ex.: notificações e atualizar). Telas dentro do módulo não chamam `useShellHeader` de novo; `shellHeader={false}` desliga o registro (ex.: vitrine, mais de um `ModuleNav` na página).
- Proibido: border-left colorido no item ativo (§6.2), rolagem horizontal da faixa, item sem ícone, dois indicadores no mesmo item.

```tsx
<ModuleNav
  aria-label="Seções da Central de Trabalho"
  value={secao}
  onNavigate={setSecao}
  items={[
    { value: 'tarefas', label: 'Tarefas', icon: <ListChecks />, count: 14 },
    { value: 'gestao', label: 'Gestão', icon: <BarChart3 />, count: 2, tone: 'alert' },
    { value: 'ideias', label: 'Boas ideias', icon: <Lightbulb />, dot: true },
    { value: 'config', label: 'Configurações', icon: <Settings /> },
  ]}
  actions={<><StatusBadge>8 hoje</StatusBadge><Button variant="ghost" size="compact" icon={<RotateCcw size={16} />} aria-label="Atualizar dados" /></>}
  mobileActions={<Button variant="ghost" size="compact" icon={<RotateCcw size={16} />} aria-label="Atualizar dados" />}
/>
```

### 10.1.2 Faixa de dias de uso (`DayStrip`)

**Anatomia:** uma linha de quadradinhos, um por dia, do mais antigo ao mais recente, com resumo opcional à direita ("23/30") e legenda opcional.

- Uso: mostrar a regularidade de uso ou de ocorrência ao longo de dias, onde cabe uma linha só: **14 dias** na célula de uma tabela (`size="compact"`, barras de 6 × 14 px) e **30 dias** numa gaveta (`size="default"`, quadradinhos que dividem a largura, até 28 × 24 px). A quantidade é de quem chama (`days`).
- Estados (`DayStripDay.state`): `used` (usou), `unused` (não usou), `error` (com erro) e `nodata` (sem dado). **O estado não depende só da cor:** usou é **cheio** em `color.success`; não usou é **vazio** com borda `color.text-secondary`; com erro é **cheio** em `color.danger` com um **ponto** interno em `color.on-solid`; sem dado é **vazio com um traço no meio** em `color.text-secondary` (no tamanho normal, com borda tracejada; no compacto, só o traço, para não se confundir com o vazio de "não usou"). Bordas e marcas usam `color.text-secondary` porque `color.border-strong` e `color.text-tertiary` ficam abaixo de 3:1 contra o fundo claro (WCAG 1.4.11); `text-secondary` passa nos dois temas. Não esmaecer com opacidade (`opacity.subtle` vale 0,08).
- Acessibilidade: a faixa é uma lista (`aria-label` "Dias de uso, N dias", trocável) e cada dia é uma imagem com `aria-label` de **data e estado** ("sex., 27/11/2026, usou"), mais o `detail` opcional ("3 erros"); a mesma frase vai na dica (`title`). Data fora de `AAAA-MM-DD` ou fora do calendário (mês 13, dia 31 de fevereiro) volta o texto original.
- `legend` mostra os quatro estados abaixo da faixa; use na gaveta e no primeiro uso, não em cada linha de tabela.
- Tema claro e escuro só por tokens `--bt-*`. Proibido: informar o estado só por cor, mais de uma linha, rolagem horizontal.

```tsx
<DayStrip days={ultimos14} size="compact" summary="11/14" />
<DayStrip days={ultimos30} summary="23/30" legend />
```

### 10.1.3 Visor da caixa-preta (`BlackBoxTimeline`)

**Anatomia:** cabeçalho com os dados do erro e **Baixar JSON** + filtro por tipo + linha do tempo vertical + retrato do estado recolhível.

- Dado: o tipo `BlackBox` (exportado) é o arquivo da caixa-preta: `versao`, `sessao`, `aparelho`, `erroEm` (ISO 8601), `assinatura`, `passos[]` e `retrato` (JSON **já redigido**; o visor não redige nada). Cada passo tem `t` (ms em relação ao erro: negativo = antes, 0 = o erro), `tipo` (`tela`, `toque`, `rede`, `estado`, `erro`, `travamento`; outro valor, de um app mais novo, vira "Outro" com ícone genérico e filtro próprio), `rotulo` e `detalhe` curto. Sem valor pessoal em rótulo ou detalhe. `passos` ausente ou nulo vale lista vazia; passo sem `t` mostra "—" e vai para o fim.
- Linha do tempo: passos em ordem de `t`, tempo em mono e relativo ao erro ("-12,4 s", "-412 ms", "-1 min 05 s", "0 s"), ícone por tipo num marcador sobre a linha vertical (`icons` troca por Lucide). Os passos `erro` e `travamento` ganham fundo `color.danger-soft`, marcador `color.danger` e selo `StatusBadge` `danger` visível: o destaque nunca é só cor. Leitor de tela lê o tipo e o tempo por extenso, no singular quando cabe ("3,1 segundos antes do erro", "1 minuto e 1 segundo antes do erro"). Tempos que arredondam para zero mostram "0 s" (nunca "-0 ms") e 999,6 ms mostra "-1,0 s" (nunca "-1000 ms").
- Filtro por tipo: chips com contagem (`aria-pressed`, vários ao mesmo tempo), só dos tipos que existem; "Mostrar todos" limpa. O filtro não muda o arquivo baixado.
- Retrato: `<details>` fechado por padrão; o JSON só é formatado **ao abrir** (`<pre role="region">` com rolagem e foco por teclado). Acima de 200 KB (`BLACK_BOX_SNAPSHOT_LIMIT`) aparece cortado, com o aviso "Retrato grande: mostrando os primeiros 200 KB; baixe o JSON para ver tudo". Sem retrato, diz que o erro não trouxe.
- Baixar JSON: o arquivo é gerado **só no clique**. `onDownload(blackBox, json)` quando informado (a tela decide); sem ele, baixa um Blob `caixa-preta-<sessão>-<assinatura>.json`. O arquivo é sempre o inteiro. A serialização nunca lança: BigInt vira texto e referência circular vira `"[circular]"`.
- Vazio: `EmptyState` compacto sem caixa-preta (`null`/`undefined`), sem passos ou com filtro sem resultado.
- Largura do contêiner: cabe num `Drawer` (§10.12) e, com o **componente** abaixo de 480 px (container query, não a janela), o tempo estreita e o selo desce para a linha do texto.
- Proibido: gravar ou mostrar corpo de resposta, foto, assinatura ou valor pessoal; usar cor sozinha para distinguir o erro.

```tsx
<Drawer open={open} onClose={fechar} eyebrow="Erro" title={erro.titulo}>
  <BlackBoxTimeline blackBox={caixaPreta} onDownload={(box, json) => salvarArquivo(box, json)} />
</Drawer>
```

### 10.2 Cabeçalho de página

**Anatomia:** eyebrow ou caminho, H1 com meta opcional, descrição curta, ação primária/secundária e linha extra opcional.

- O header pertence à página e é sempre o `PageHeader` do Design System. Tela nova não cria CSS próprio de header (`topbar`, `app-header`, `page-title` e similares ficam proibidos em trabalho novo).
- Slots: `eyebrow` ou `breadcrumb` (o caminho substitui o eyebrow, só com hierarquia real), `title`, `meta` (contador, status ou identificador ao lado do H1), `description`, `actions` e `children` (KPIs ou tabs de seção, abaixo, na largura toda).
- Altura mínima 72 px desktop / 68 px mobile (`layout.page-header-min-height.desktop` / `.mobile`).
- H1 28–40 px, Centabel Book 400, navy. Um por página.
- A Centabel só tem o peso Book. O reforço de peso do H1 vem de `-webkit-text-stroke: var(--bt-heading-page-stroke-width) currentColor` (0,5 px), nunca de `font-weight` acima de 400, que faria o navegador sintetizar um negrito borrado.
- Descrição 13–14 px, slate.
- Uma ação primária por cabeçalho.
- Quando houver duas ações, use um grupo flex explícito no cabeçalho, com ações secundária e primária lado a lado (40–42 px). Não deixe uma regra genérica de bloco converter o grupo em coluna.
- Em mobile, ação pode ir para nova linha; alinhamento à esquerda.
- **Exceção (páginas de lista, §11.2):** não usam `PageHeader`. Sem eyebrow, descrição, KPIs nem H1 em Centabel: o seletor de visão (§10.9.1) faz o papel de título e divide a linha com os comandos. Dashboards, detalhes e formulários continuam com o `PageHeader`.

### 10.2.1 Barra utilitária do ambiente

**Anatomia:** contexto do ambiente à esquerda do grupo e ações operacionais à direita, todos no mesmo eixo.

- Componente: `PageToolbar variant="utility"` de `@betinhos/ui`, com `start` (contexto) e `end` (ações).
- Altura mínima 40 px (`layout.toolbar-min-height`); gap de 6–8 px; margem inferior de 12 px antes do conteúdo.
- Contexto usa `environment-pill`; atualização e manutenção usam botão secundário ou de ícone com rótulo.
- Ordem: contexto, ações secundárias, ação de atualização. A ação principal da página fica no cabeçalho, não nesta barra.
- Em mobile a barra some junto da sidebar; o header mobile mantém somente atualização com `aria-label`.

### 10.2.2 Barra de filtros

**Anatomia:** filtros à esquerda (busca, segmentos, selects, tabs) e ações secundárias da lista à direita.

- Componente: `PageToolbar variant="filters"`, logo abaixo do cabeçalho de página.
- Altura mínima 40 px (`layout.toolbar-min-height`); gap de 8 px; margem inferior de 12 px antes do conteúdo (a mesma da barra utilitária). A margem é do componente; quando a barra fica dentro de um `Stack` que já dá o espaçamento, a tela zera a margem.
- O grupo de filtros (`start`) ocupa a linha disponível: busca flexível e selects ficam na mesma linha e só quebram quando falta espaço.
- Em mobile não some: os grupos quebram linha, alinhados à esquerda.
- A ação primária fica no cabeçalho, nunca nesta barra.
- **Exceção (grades operacionais com comandos sempre visíveis):** a ação primária da lista (ex.: "Criar serviço") pode ficar na barra de comandos, desde que seja a única ação primária da página. Se o cabeçalho já tiver uma primária, a barra fica só com secundárias.

### 10.3 Botões

| Variante | Fundo | Texto | Altura | Uso |
| --- | --- | --- | --- | --- |
| Primário | navy | branco | 40 px desktop / 44 px touch | concluir tarefa principal |
| Ação compacta | azul | branco | 32 px | ação contextual densa |
| Secundário | branco + borda | navy médio | 40 px desktop / 44 px touch | alternativa |
| Texto | transparente | azul | conteúdo | ação terciária |
| Perigo | danger | branco | 40 px desktop / 44 px touch | ação destrutiva confirmada |
| Ícone | branco + borda | slate | 40 × 40 px / 44 × 44 px touch | ação compacta com `aria-label` |

Estados:

- Hover: mudança de fundo/cor, 160 ms.
- Active: `scale(.97)`.
- Focus: anel azul visível; nunca remover sem substituição.
- Disabled: opacidade `.55`, cursor bloqueado; manter rótulo legível.
- Loading: manter largura, ícone spin 800 ms, `aria-busy="true"`.
- Perigo pede confirmação quando irreversível.

Rótulos começam com verbo: “Registrar erro”, “Salvar alterações”, “Adicionar nota”. Evite “OK”, “Sim” e “Clique aqui”.

### 10.4 Inputs, textarea e select

- Fundo `surface.neutral` (`#FCFCFB`), borda 1 px, raio 10 px.
- Altura 40 px desktop e 44 px touch; padding horizontal 12 px.
- Label acima, 12–13 px, 800, slate.
- Placeholder é exemplo, nunca substitui label.
- Foco: borda azul clara + ring de 3 px.
- Erro: `aria-invalid`, mensagem logo abaixo, ícone + texto.
- Ajuda e erro têm IDs ligados por `aria-describedby`.
- Campo obrigatório usa “*” e explicação do formulário.
- Textarea permite resize vertical.

### 10.5 Select pesquisável

- Mantém `<select>` nativo como contrato/fallback quando aplicável.
- Trigger com valor truncado, limpar opcional e caret.
- Painel é `listbox`; opção usa `aria-selected`.
- Busca recebe foco somente quando não prejudicar mobile.
- Teclado: setas, Enter, Escape e retorno de foco ao trigger.
- Painel: raio 9 px, sombra popover, altura máxima 260 px / 42 vh.
- Abertura: 90 ms, `translateY(-2px)` → 0 + opacidade.

### 10.6 Surface/card

- Fundo branco, borda navy 7–8%, raio 12 px, sombra baixa.
- Padding de 14–16 px.
- Cabeçalho: eyebrow + H2 17 px.
- Cards não devem conter cards equivalentes em profundidade indefinida.
- No máximo três níveis: canvas → surface → bloco suave.
- Blocos de lista/campo/busca/cabeçalho dentro do card usam `#FCFCFB`; hover usa `#F7F9FC`.

### 10.7 Stat card (KPI) e alert card

`StatCard` é o card de número do Design System (desde a 3.1.0). Composição inspirada nos cards de KPI do Tremor (Apache-2.0) e do shadcn/ui (MIT); código e estilo próprios, só tokens `--bt-*`.

- Quatro trilhas em subgrid (`grid-row: span 4`): rótulo, valor, extras e sparkline alinham entre os cards da mesma fileira. A grade pai declara as linhas (ex.: `grid-auto-rows: auto`); o card nunca define altura fixa.
- Rótulo 11 px/800 em caixa alta. Ícone opcional (Lucide 14 px num quadrado de 22 px no tom, `tone`: info, success, warning, danger).
- Valor 17–26 px/800 em navy, `clamp` com `cqi`: `container-type` só no wrapper do valor, nunca no card. Não quebra linha; quando o selo não cabe na linha do valor, ele desce para a de baixo. Valor longo demais para o card termina em reticências: escolha a abreviação ("R$ 2,00M", "R$ 48,3k").
- `DeltaBadge` na linha do valor: seta + sinal + texto. A cor segue o que é favorável, não o sinal (queda de contas a pagar é `tone="positive"`, verde). Proporção sem `trend` fica neutra, sem seta. O leitor de tela ouve "favorável/desfavorável": status nunca só por cor.
- Extras: frase de apoio 12 px ("vs R$ 1,12M no ano anterior") e/ou barra de meta (`progress`: rótulo à esquerda, total à direita).
- Sparkline opcional na base, sangrando até as bordas (SVG puro, 28 px, linha no tom e área no tom suave). Decorativa: o número está no card.
- Sem dado: `value={null}` mostra "s/dado" em cinza, sem selo, barra nem sparkline (só a frase de apoio); nunca número provisório. `loading` mostra barras no lugar do valor e do apoio.
- Drill-down (`onOpen`): chevron de 28 px no canto com `aria-label` "<rótulo>: Ver detalhes"; o `::after` do botão cobre o card inteiro (mouse e toque). Sem `transform` no `:active`; hover só em `@media (hover: hover)`. Links e botões dentro dos extras ficam acima da área de clique.

`AlertCard`: alerta numa fileira (~56–60 px). Número 20 px/800 na cor do tom à esquerda; rótulo 11 px em caixa alta e `StatusBadge` com ícone (triângulo em danger/warning, check em success; prefixo "Atenção"/"OK" para o leitor de tela) e o card nomeado pelo rótulo. A coluna do chevron só existe com `onOpen`. Use `as="li"` dentro de uma lista de alertas.

`MetricCard` (ícone de 42 px, valor 26 px) está **obsoleto desde a 3.1.0**: use `StatCard` com `icon` e `tone`. Continua funcionando até uma major futura.

### 10.8 Badge/status

- Altura mínima 23–25 px; padding horizontal 8 px; raio full.
- Texto 11 px/800; frase curta; sem ponto final.
- Sempre usar par forte/suave aprovado.
- Não permitir badge com texto longo; trocar por texto de apoio.

### 10.9 Tabela e lista operacional

- Cabeçalho 36 px, fundo suave, 11 px/800, uppercase.
- Linha 54–62 px, borda superior, texto 12–13 px.
- **Variante densa (`--bt-table-row-dense` = 44 px, prop `density="dense"`; `density="minimal"` desce a 32 px com uma linha de texto por célula):** use apenas em listas operacionais densas com edição na célula (grade editável). Cabeçalho 32 px, fundo suave. Só acima de 820 px; o card mobile não muda. Alvos de toque continuam 44 × 44 px: a linha inteira é o alvo e nenhum controle dentro da célula pode ficar menor que isso em touch. Em listas de leitura, só por escolha do usuário no botão "Densidade das linhas" do `ViewBar` (§10.9.1); nunca como padrão de dashboards ou detalhes.
- Primeira coluna recebe maior espaço e hierarquia.
- **Linhas alternadas:** uma linha sim, outra não, recebe a faixa (`canvas` a 70% sobre `surface`). Ligadas por padrão; o usuário troca no menu "Densidade das linhas", grupo "Cor das linhas" (Alternada/Única), e a escolha vale para todas as tabelas do navegador (`setTableStripes`/`useTableStripes`). A prop `striped` fixa uma tabela. Seleção, hover e cor da tela vencem a faixa. Tabela que não é o `Table` segue a mesma preferência por CSS: `:root[data-bt-stripes='on']`.
- Indicador vertical/ponto semântico pode mostrar gravidade, acompanhado de rótulo acessível.
- Hover apenas em pointer fino.
- Linha inteira clicável usa elemento interativo real.
- Em mobile, converter para duas colunas/card e manter título + status + dado essencial.
- **Linhas entre colunas (opcional, prop `columnLines`):** linha vertical de 1 px (`color.border`) no meio do espaço entre as colunas, de cima a baixo da linha, também no cabeçalho e nas colunas fixas. Use em grades largas, com muitas colunas de dados parecidos, em que o olho se perde na horizontal. Só acima de 820 px; no card mobile não há linhas. Padrão: sem linhas.
- **Cabeçalho fixo (opcional, prop `stickyHeader`):** a tabela rola por dentro, nos dois eixos, e o cabeçalho (com as colunas fixas) fica preso ao topo. A altura vem de `maxHeight` (CSS, ex. `420px`) ou de `fill`. Use em listas longas em que o usuário precisa ver o título das colunas enquanto rola. Só acima de 820 px.
- **Altura cheia (opcional, prop `fill`):** a tabela ocupa a altura que sobra no pai (flex em coluna, com altura) e rola por dentro, com piso de 240 px; em janela mais baixa, quem rola é a página. Liga o cabeçalho fixo. Sem linhas, a área não rola e o estado vazio fica logo abaixo do cabeçalho. Para telas em que a lista é o conteúdo da página (grade operacional).
- Rolagem infinita: `scrollRef` aponta para o contêiner de rolagem (`.bt-table__scroll`), raiz do observador que carrega mais linhas, e `afterRows` entra logo depois da última linha, dentro da rolagem (o sentinela de "carregar mais").
- **Virtualização (opcional, prop `virtual`):** passando de 100 linhas (`VIRTUAL_FROM`), o `Table` desenha só as linhas perto da tela; as de fora viram espaçadores com a altura medida de cada linha, e as colunas fixas continuam funcionando. Rola na área da própria tabela (`stickyHeader`/`fill`) ou no primeiro ancestral com rolagem vertical; sem nenhum, desenha tudo. "Selecionar linhas carregadas", o Shift e o lote do clique direito valem para todas as `rows`. A tabela leva `aria-rowcount` e cada linha `aria-rowindex`. Limitação: o Ctrl+F do navegador só acha as linhas desenhadas. A tela que já virtualiza por fora continua podendo passar só a janela, com `selection.all`.
- **Barra horizontal no pé (opcional, prop `stickyScrollbar`, com `view` ou `scrollRef`):** a barra de rolagem horizontal fica presa ao pé da tela (do primeiro ancestral que rola na vertical), sincronizada com a da tabela nos dois sentidos, e a da tabela some. Só aparece quando as colunas passam da largura. Use em listas que rolam com a página e têm mais colunas que a tela: sem ela, quem não chega ao fim da lista não vê as colunas da direita. Sem efeito com `stickyHeader`/`fill` (a barra da área própria já fica no pé dela) e até 820 px.
- **Conteúdo de carga (opcional, prop `loadingContent`):** com `loading` e sem linhas, o nó entra no corpo no lugar das linhas-esqueleto (ex.: o loader da marca do app); com linhas, elas continuam na tela durante a recarga. `aria-busy` segue `loading`. Sem a prop, a carga continua com as linhas-esqueleto.
- **Coluna-título como link (opcional, `opens` na coluna, com `selection`):** o conteúdo vira um botão na cor da marca (800) que abre o registro (`onRowClick`); o clique no resto da linha só seleciona. Enter com a célula focada também abre.

**Larguras proporcionais** (opcional, `view.fluid`): a coluna que o usuário não redimensionou cresce com a tela na proporção da sua largura (`minmax(Npx, Nfr)`), e a largura da visão vira o mínimo; a linha não fica abaixo da soma dos mínimos (aí rola na horizontal). Redimensionar parte da largura desenhada e grava em px; coluna fixa fica sempre em px. Para coluna estreita de conteúdo fixo (Sim/Não, ícone), use `defaultWidth` baixo (ex. 96).

**Encolher para caber** (opcional, `view.fit`): o contrário de `fluid`. A largura da visão (a salva ou a padrão) é o teto; sem espaço, as colunas de 64 px ou mais encolhem na proporção da largura até 65% dela, nunca abaixo de 72 px (`fitMinimum`), e o texto corta com reticências numa linha. A fatia sai da largura visível da área de rolagem (`100cqw` do `.bt-table__scroll`), descontados recuo, espaços entre colunas e as trilhas que não encolhem (seleção, seta, colunas menores que 64 px e fixas). Se nem os mínimos cabem, a linha passa da borda e a tabela rola na horizontal (combine com `stickyScrollbar`). Coluna fixa não encolhe. Com `fluid` também ligado, vale `fluid`. Encolher não muda a visão salva. Redimensionar (arraste ou setas na alça) parte da largura desenhada e grava a largura da visão que desenha a coluna com os px escolhidos (`fitWidthFor`), maior que eles enquanto a tabela estiver encolhida: assim a coluna acompanha o cursor. Só acima de 820 px.

**Seleção de linhas** (prop `selection`, só em listas com ação em lote definida):

- Estado controlado pela tela: `selected` (chaves de `rowKey`), `onChange` e `label(row)` para o checkbox (padrão "Selecionar linha"). O `Table` não tira da seleção as linhas que somem ao filtrar ou recarregar; a tela decide.
- Coluna de checkbox de 40 px na extrema esquerda, sempre fixa; não é coluna de dados, não aparece no painel e não conta para o limite das fixas.
- Checkbox do cabeçalho ("Selecionar linhas carregadas"): marcado com todas as linhas carregadas selecionadas, parcial com algumas; alterna entre todas e nenhuma. Vale para as linhas carregadas, não para o total do servidor. Em lista virtualizada (a tela passa ao `Table` só a janela desenhada), `selection.all` traz todas as carregadas: o cabeçalho, o intervalo do Shift e o lote do clique direito usam essas, não só as visíveis. Com `selection.scope` (1.31, grupos do Agrupar por; automático dentro do `TableGroups` desde a 1.33), o cabeçalho marca e desmarca só essas linhas e preserva o resto da seleção (chaves fora de `all` saem); o nome acessível passa a "Selecionar linhas do grupo".
- Clique na linha (fora de link, botão, campo e menu): sozinho substitui a seleção; Ctrl/⌘ alterna a linha; Shift seleciona o intervalo desde a âncora (último clique sem Shift), na ordem da lista. Esc com o foco na tabela limpa.
- Abrir o registro passa para duplo clique, Enter com a linha focada, o chevron (botão "Abrir") e o item "Abrir" do menu. Sem `selection`, o clique simples continua abrindo.
- Acessibilidade: a tabela vira `role="grid"` com `aria-multiselectable`, cada linha leva `aria-selected` e a classe `is-selected` (fundo `action-soft`, também nas células fixas).
- A barra de ações em lote é da tela; o DS entrega só a seleção.

### 10.9.1 Visões e colunas (obrigatório em listas de registros)

**Anatomia:** uma linha de comando (seletor de visão à esquerda; Colunas, Filtros, busca e a ação primária à direita), a tabela logo abaixo e o rodapé com a contagem. Nada entre a linha de comando e a tabela.

**Onde é obrigatório:** toda lista de registros (cadastro, operação, financeiro). Dispensadas: tabelas de resumo dentro de dashboards, tabelas em drawer de detalhe e a tabela landscape compacta do Operacional.

Seletor de visão:

- É o título da página: `heading.2` (Manrope 20/25 px, 700), navy, seguido de chevron. Abre um menu agrupado em "Padrão", "Públicas" e "Minhas", nessa ordem. Visão pública leva ícone de grupo; a diferença nunca é só de cor.
- Quando a tela difere da visão salva (colunas, larguras, ordenação ou filtros), mostra o rótulo "Alterada" em texto de apoio ao lado do nome, com dica que diz o que difere e onde resolver (Salvar, Nova visão, Restaurar padrão).
- Ações do menu: Salvar, Nova visão, Renomear, Excluir, Tornar pública e Restaurar padrão. Renomear só aparece para visões que o usuário pode alterar; em visão alterada que ele não pode alterar (padrão ou pública), Salvar vira "Salvar como minha…" e abre Nova visão com o nome sugerido "<visão> (minha)", sem tocar na original; "Excluir visão…" (com diálogo) só para a visão pública ativa, e só para gestor.
- **Lixeira das visões pessoais** (1.29; confirmação desde 3.0): cada item de "Minhas" tem um ícone de lixeira na própria linha (Delete no item faz o mesmo), que aparece ao passar o mouse, sem precisar abrir a visão. O clique abre o diálogo "Excluir esta visão?" com o nome da visão, "Manter visão" e "Excluir visão"; só a confirmação exclui no store (`view.removeView(id)`), e o toast "Visão excluída." confirma. Sem toast de "Desfazer": exclusão de visão é rara e o diálogo evita o clique acidental. Se era a visão ativa, a lista volta à padrão. Falha do store mantém a visão e avisa. Visões públicas e prontas não têm lixeira.
- **Agrupar por** (1.30): um nível, escolhido no painel Colunas ("Agrupar por", antes de "Fixas") ou, desde a 1.34 e com `view.groupable`, no menu do título da coluna ("Agrupar por esta coluna"; data: "Agrupar por mês"/"Agrupar por ano"; na agrupada, "Desagrupar"), e salvo na visão (`config.group = { key, by? }`). Só campos `choice`, `lookup`, `bool` e `date` (por mês ou por ano, no fuso de São Paulo) agrupam; texto e número não. A tela monta os grupos em memória sobre a lista já filtrada com `groupRows(rows, view.config.group, fields, read, labelOf?)` e desenha `<TableGroups groups resetKey={JSON.stringify(view.config.group)}>{(linhas) => <Table rows={linhas} selection={{ selected, onChange }} …/>}</TableGroups>`: uma tabela (ou cards no celular) por grupo aberto. Desde a 1.33, o `Table` dentro do grupo recebe sozinho `selection.all` (a lista agrupada) e `selection.scope` (as linhas do grupo); passá-los à mão só troca o padrão. `selection.all` faz o lote do clique direito valer para a seleção da lista inteira (o Shift fica dentro do grupo, porque a âncora é de cada tabela), e `selection.scope` (1.31) faz o checkbox do cabeçalho de cada grupo marcar e desmarcar só as linhas daquele grupo, preservando a seleção dos outros. Lista vazia (`groupRows` devolve `[]`) desenha a tabela única, com o estado vazio. Grupos começam fechados e fecham de novo quando o agrupamento muda; o cabeçalho mostra rótulo e contagem (`counting` mostra "…" enquanto a lista ainda carrega). Ordem: opções do choice na ordem do campo; Sim antes de Não; datas da mais recente; lookup do maior grupo para o menor, com até 50 grupos (`GROUP_LIMIT`) e o resto em "Outros". Sem valor vai para "Vazio", no fim. Sem `maxHeight` nas tabelas agrupadas (a rolagem é da página).
- **Agrupar no servidor** (3.8): para listas que não carregam tudo no cliente, a tela monta os grupos com a contagem real (FetchXML agregado ou equivalente) e carrega as linhas de cada grupo sob demanda. `RowGroup` aceita `count` (vence `rows.length` no cabeçalho), `more`, `loading` e `error`, e o `TableGroups` fica controlado com `open` (os IDs abertos) e `onToggle(id, aberto)`: a tela abre o grupo e pede a primeira página. No fim do grupo aberto entra um rodapé:
  - `more` sem `loading` nem `error`: sentinela que chama `onLoadMore(id)` uma vez por página (raiz `scrollRoot`, padrão a janela). Ao abrir com `more` e sem `loading`, o sentinela pode pedir a primeira página também; a tela ignora o pedido enquanto uma página do grupo está chegando.
  - `loading`: "Carregando…" com `Spinner`; na primeira página ele ocupa o lugar da tabela.
  - `error`: `Alert` de perigo com "Tentar novamente" (`onRetry(id)`).
  - Sem linhas e sem mais: `emptyGroup` (padrão "Nenhum registro neste grupo").
  A seleção vale para as linhas carregadas: `all` são as carregadas de todos os grupos e `scope`, as do grupo. A ordem, os rótulos, o limite de 50 e "Outros" seguem os do `groupRows`, que a tela reproduz no servidor. Uma tabela por grupo aberto, como no agrupamento em memória: cabeçalho de colunas em cada grupo, com as mesmas larguras (vêm da visão).
- Visão pessoal é visível só para o dono; qualquer usuário cria. Visão pública é visível para todos; só o perfil de gestor cria, altera, exclui ou publica.
- A visão padrão é definida no código da tela, não pode ser editada nem excluída e é o destino de "Restaurar padrão". Como o seletor é o título, a visão padrão leva o nome da tela ("Todas as OPs", "Pessoas", "Funcionários ativos"), nunca o genérico "Visão padrão": o usuário precisa saber onde está sem olhar o menu lateral.
- A última visão usada em cada tela é lembrada no navegador; é conveniência, não dado.

Comandos da linha:

- Botões secundários com ícone e rótulo: "Colunas" (`Columns3`) e "Filtros" (`Filter`, com o número de condições ativas). Depois deles, o botão só de ícone "Densidade das linhas" (`Rows3`/`Rows4`/`Rows5`) abre um menu com Confortável, Compacta e Mínima (linha de 32 px, uma linha de texto por célula, botões da linha com 24 px); a escolha fica no navegador, por tela (`view.density`/`view.setDensity` de `useTableView`, repassada à `Table` em `view.density`). Busca por palavra-chave com largura fixa à direita. Em mobile os rótulos podem virar só ícone, com `aria-label`. O filtro por coluna não tem botão na linha de comando: mora no menu do título de cada coluna (§10.9.2).
- A ação primária da lista, quando existir, é a última à direita e é a única primária da página.
- **Lugares fixos** (`ViewBar` com `search`, `more`, `primary` e `selection`): visão · Colunas · Filtros · Densidade · Auditoria · espaço flexível (seleção reservada, busca, `children`) · "⋮ Mais ações" · ação primária. **Sempre uma linha**, no desktop e no celular. O `ViewBar` mede de verdade (ResizeObserver na barra e a largura natural de cada item, com e sem texto, medida em cópias numa camada invisível), sem breakpoint fixo. O que é fixo depende só da largura, nunca da seleção: marcar linhas não move nem esconde controle fixo. A reserva da seleção é mínima (1.31.0): só "✕" + o maior contador plausível ("88 selecionados"); as ações `inline` não entram nela. Por isso as ferramentas recolhem nas mesmas larguras de quando não havia seleção, e as ações da seleção tiram espaço só da busca, nunca das ferramentas.
- **Peça única** (1.27, só com espaços nomeados): o seletor de visão fica fora, à esquerda; a ação principal fica fora, à direita (botão primário sólido); **todo o resto fica numa superfície só**: fundo `surface`, borda `border-width-default` em `border`, raio `radius-lg`, recuo interno `space-0-5`. Dentro, os botões não têm borda nem fundo (hover `surface-soft`, raio `radius-sm`). **Altura única** (1.27.2): a superfície e a ação principal têm exatamente a altura do controle (`control-height-default`, 40 px; `control-height-touch`, 44 px em toque ou até 820 px), com topo e base alinhados ao pixel; os itens internos (botões, busca, trecho da seleção, fios) encolhem para caber: altura interna = altura do controle − 2 × (borda + recuo) = 34 px / 38 px. O seletor de visão fica centrado na mesma linha, mesmo que a tela alinhe a barra no topo. Entre os grupos visíveis vai um fio vertical de 1 px na cor `border`, com `space-2` de margem vertical e `space-1` de respiro de cada lado: Colunas | Filtros | Densidade | Auditoria | [seleção] busca | ⋮ | itens secundários de `primary`. Grupo que sai para o ⋮ leva o fio junto. A busca dentro da superfície também não tem caixa (só a lupa e o texto; o foco mostra a borda de foco); aberta pela lupa, flutua com a caixa normal.
- **Quem fica fora em `primary`:** o botão de variante primária (o padrão do `Button`) e qualquer outro com texto que não seja `secondary`/`ghost`. Botão `secondary` ou `ghost`, ou só ícone (ex.: Atualizar), entra na superfície depois do ⋮, com o mesmo visual dos outros. Não há prop para isso: a regra lê a `variant` e o conteúdo de cada botão (fragmentos são abertos).
- **Ordem de encolhimento dos fixos** quando falta espaço (só a largura decide; o texto volta assim que houver espaço). A conta usa a busca com 140 px e a reserva mínima da seleção:
  1. Colunas, Filtros e Auditoria perdem o texto;
  2. a ação primária perde o texto (o rótulo fica como nome acessível e vira `title`);
  3. Auditoria, depois Densidade, depois Colunas vão para o ⋮ (itens que abrem o próprio painel; a Densidade vira o grupo "Densidade das linhas");
  4. a busca vira lupa: o clique abre a busca por cima da linha, alinhada à lupa; ela fecha quando perde o foco vazia (Esc com o campo vazio também fecha);
  5. só quando nada antes coube (ex.: celular de 390 px), o seletor de visão fica compacto: ícone da visão (padrão = lista `Table`; pública = `Users`; pessoal = `User`) e chevron. O nome sai da linha e fica no `aria-label`, no `title` e no menu do seletor; o selo "Alterada" também sai e vai para o `title`. A largura compacta é medida como a dos outros itens.
- **Seleção e busca dividem a zona** (1.32.0, desktop): o espaço da zona (reserva + busca + sobra, sem `children`) é repartido por `fitZone`. O trecho da seleção abraça o conteúdo (✕, contador, ações que couberem) e **toda a sobra vai para a busca**. Com linhas marcadas, nesta ordem: as ações `inline` perdem o texto (busca ainda com 140 px); a busca encolhe até a compacta legível (96 px: ícone + campo); a busca vira lupa (se o espaço liberado bastar, as ações recuperam o texto); as ações `inline` vão para o ⋮, da direita para a esquerda. Nenhum passo mexe nos fixos. Sem linhas marcadas a busca ocupa a zona inteira: caixa se couber a compacta, senão lupa. No degrau da lupa com reserva, a lupa estica e ocupa a sobra (menos de 62 px), com o ícone centrado: nunca faixa vazia no trecho da seleção nem vão na zona. A sobra não vai para fora da superfície porque isso empurraria Colunas/Filtros/Densidade/Auditoria ao marcar linhas.
- **Nunca saem da linha:** seletor de visão, Filtros, busca/lupa, ⋮ e tudo o que está em `primary`. Comando da tela que precisa ficar sempre visível (ex.: Atualizar só ícone) vai em `primary`, junto da ação primária; em `primary` só perde o texto o botão que tem ícone e texto. `children` fica depois da busca e não encolhe. O seletor de visão nunca sai, mas é o último a encolher (degrau 5); nenhum texto da linha é cortado com reticências.
- A busca tem 140 px na conta dos fixos; na tela ela ocupa toda a sobra da zona, sem máximo (a aberta pela lupa vai até 320 px). **Sem linhas marcadas, a busca ocupa a reserva**: começa logo depois do fio anterior e vai até o ⋮, sem vão nem fio extra (no degrau da lupa, volta a ser caixa se a zona chega a 96 px). Ao marcar linhas, o trecho da seleção entra antes da busca e só a largura da busca muda; os fixos ficam parados. **Nunca há fio ao lado de espaço vazio** nem vão dentro da superfície: entre itens consecutivos só o gap (`space-0-5`); item ou fio recolhido não ocupa nada. Só com a lupa (sem reserva, ex.: celular), a superfície abraça os itens e a sobra fica entre a visão e a superfície; zona vazia não ganha fios. Com linhas marcadas e a busca na lupa, a lupa ocupa a sobra (`.bt-viewbar__zone.is-lupa-fill`, 1.31.0); só sem busca na zona o trecho da seleção estica até `children` (`is-fill`, 1.28.0), para não deixar vão entre o fio e o trecho. Na medida, cada fio conta como um item da linha (largura dele + gaps), assim como o recuo e a borda da superfície e o espaço até a ação principal; as cópias medidas ficam em contêineres com a classe da superfície, para terem a mesma altura (e a mesma largura nos botões quadrados). `children` sem esses espaços (modo legado) mantém o desenho antigo, sem medir.

Painel de colunas:

- `Drawer` à direita no desktop e `Sheet` no mobile, título "Colunas".
- Cada item: alça de arraste, checkbox com o rótulo da coluna e botões ↑/↓. Rodapé: "Restaurar colunas" (ghost), "Cancelar" e "Aplicar".
- As mudanças só valem em "Aplicar". Fechar com alteração pendente abre "Descartar alterações?" com "Continuar editando" e "Descartar".
- A primeira coluna (título do registro) não pode ser ocultada e é sempre a primeira do seu bloco (das fixas, se estiver fixa; das que rolam, se não); leva cadeado no lugar da alça. Sempre fica ao menos uma coluna visível.
- **Arrastar:** a alça é um botão (cursor `grab`/`grabbing`). O item arrastado fica com fundo `#FCFCFB` e borda de foco azul de 2 px, sem sombra; os demais esmaecem e deslizam até o novo lugar em 150 ms ease-out (sem deslizar com `prefers-reduced-motion`). Perto da borda do painel, a lista rola sozinha. Teclado: com foco na alça, Espaço/Enter pega, ↑/↓ move, Espaço solta e Esc devolve ao lugar de origem. Cada movimento é anunciado em `aria-live` ("Coluna Cliente na posição 3 de 8").
- **Denso:** linhas de 32 px no desktop (44 px no toque), sem espaço entre itens; "Coluna fixa" e "Adicionada" viram selo na mesma linha do nome.
- **Duas seções:** "Na tabela" (visíveis, na ordem da tabela, arrastáveis) e "Ocultas" (com "Mostrar todas"), cada uma com a contagem. Desmarcar leva a coluna para "Ocultas"; marcar a devolve ao fim de "Na tabela".
- **Busca única no topo** ("Buscar ou adicionar coluna"): filtra as duas seções e, com catálogo, abre acima delas a seção "Adicionar" com os campos desta tabela e das relações de 1º nível que casam ("Cliente › Cidade"); um clique adiciona. "Procurar … em todas as tabelas" abre o catálogo completo com o texto. Com busca ativa não se arrasta (a ordem filtrada não é a real). Coluna oculta fica esmaecida; ↑/↓/✕ aparecem ao passar o mouse ou focar a linha (sempre visíveis no toque). Itens clicáveis respondem com `scale(0.98)` em 160 ms.
- **Dentro de uma tabela ligada:** sem quadro explicativo; a trilha e o título da seção dizem de onde vêm as colunas ("Colunas de Passageiro 4 · Pessoas"). Abrir uma tabela ou voltar pela trilha leva a lista ao topo.
- **Coluna × tabela no catálogo:** coluna tem ícone do tipo (texto, número, data, opção, vínculo) num quadro com borda e "+" (já na tabela: "✓ Na tabela"); tabela ligada tem ícone de tabela em `action-soft`, nome em negrito, "tabela <destino>" e "Abrir ›". A trilha começa pelo nome da tabela da lista ("Ocorrências › Cliente") com ícone de tabela; seções "Colunas de <tabela>" e "Tabelas ligadas a <tabela>" com contagem; dica de uma linha no topo. `ColumnCatalog.label` dá o nome da tabela da lista e `ColumnCatalogEntry.type` o tipo.
- **Adicionar coluna** (quando a tela oferece o catálogo): botão tracejado no fim da lista ("Adicionar coluna de outra tabela"), que troca o conteúdo por "Adicionar coluna" com trilha ("Esta lista › Cliente › Gestor"), busca e duas seções: "Campos" (clique adiciona, ícone `+`; campo já visível aparece com ✓ e desabilitado) e "Tabelas relacionadas" (só relações N:1 e 1:1, com chevron, abrem os campos da tabela ligada). Até 3 relações seguidas. Relações 1:N (ex.: passageiros de um serviço) não entram. "Concluir" volta à lista; a coluna nova entra visível no fim, com o rótulo do caminho ("Cliente › Cidade"), a descrição "Adicionada" e o botão ✕ para remover. Coluna adicionada pode ser ordenada e filtrada como as do código e fica salva na visão (chave `x:` + caminho).

Direto no cabeçalho da tabela (apenas pointer fino):

- **Reordenar:** arrastar o cabeçalho (arraste nativo do navegador). O título continua no lugar e uma linha de 2 px na cor de ação marca onde a coluna vai entrar; a visão muda uma vez, ao soltar. Nada entra antes da primeira coluna.
- **Largura:** alça de 8 px na borda direita do cabeçalho, cursor `col-resize`, mínimo 90 px e máximo 1200 px. Duplo clique volta à largura da visão.
- **Teclado:** `Alt+←/→` move a coluna em foco; com foco na alça, `←/→` ajusta 16 px. Cada movimento é anunciado em `aria-live` (ex.: "Coluna Cliente na posição 3 de 8").
- **Ordenação:** clique no cabeçalho alterna crescente/decrescente; a seta indica o sentido e `aria-sort` acompanha.
- Em pointer grosso e no mobile, reordenar e ocultar só pelo painel; largura não se ajusta.

**Colunas fixas** (`view.pinnable` no `Table`, `pinnable` no `ViewBar`/`ColumnsPanel`):

- Nenhuma coluna é fixa por padrão; o usuário escolhe pelo menu do título ("Fixar coluna"/"Desafixar coluna", ícones pin/pin-off, entre "Limpar filtro" e "Ocultar coluna") ou pelo alfinete de cada linha do painel. A escolha fica na visão (`pinned: true`), como larguras e ordem. A tela pode declarar `defaultPinned`, que vale na visão padrão e em "Restaurar colunas". Sem `view.pinnable`, nenhuma coluna gruda, mesmo com `pinned` salvo ou `defaultPinned`, porque o usuário não teria como soltá-la.
- As fixas formam um bloco contínuo à esquerda: fixar leva a coluna ao fim do bloco; desafixar devolve a coluna à posição da ordem padrão entre as que rolam (antes da primeira solta que a segue na ordem das colunas da tela, ou no fim; o título continua abrindo o bloco). Arrastar e `Alt+←/→` só reordenam dentro do bloco. Coluna oculta perde o `pinned`.
- No painel, a seção "Fixas" fica no topo de "Na tabela"; o alfinete tem `aria-pressed` e o rótulo "Fixar X"/"Desafixar X". Cada mudança é anunciada em `aria-live` ("Coluna X fixada" / "Coluna X solta").
- Limite: as fixas ocupam no máximo 50% da largura visível. No menu do título, "Fixar coluna" fica desabilitado com a dica "As colunas fixas já ocupam metade da tabela"; o painel não bloqueia e mostra a regra como dica. Se a janela encolher, as fixas da direita deixam de grudar até caber de novo, sem mudar a visão salva.
- Coluna fixa usa largura em px (a salva ou a padrão). Visual: fundo de superfície (também no hover e na linha selecionada), cabeçalho fixo acima das demais e sombra à direita da última fixa só quando a tabela rolou na horizontal.
- Até 820 px não há colunas fixas; a visão salva não muda.

Mobile (até 820 px): a lista vira card (§10.9) e o card usa as três primeiras colunas visíveis da visão.

Rodapé: contagem em texto de apoio ("Linhas: 28") e paginação, quando houver.

O que a visão guarda: colunas visíveis, ordem, larguras, ordenação e filtros (§10.9.2). Coluna que deixou de existir é ignorada; coluna nova entra no fim, visível só se for visível na visão padrão. Colunas adicionadas pelo usuário ficam na visão com o rótulo; se o campo deixar de existir na metadata, a tela as ignora.

### 10.9.2 Filtros (obrigatório em listas de registros)

**Anatomia:** três camadas que se somam com E — filtro por coluna (menu do título), filtro avançado (painel) e busca por palavra-chave. Não há faixa de chips de filtros ativos acima da tabela (removida na 2.0.0): o filtro ativo aparece no número do botão "Filtros" e no indicador do título da coluna, e se limpa pelo "Limpar" do painel ou pelo "Limpar filtro" do menu da coluna.

Filtro por coluna (hot filters, no menu do título):

- O título de cada coluna é o gatilho de um menu, como no model-driven: "Ordenar A→Z", "Ordenar Z→A", "Filtrar por…", "Limpar filtro" (só com filtro valendo), os itens de agrupar (1.34, só com `view.groupable`, §10.9.1), "Fixar coluna" (com `view.pinnable`) e "Ocultar coluna" (desabilitado na última coluna visível). O ▾ do título aparece no hover, no foco, com o menu aberto e sempre que a coluna está filtrada; em pointer grosso fica sempre visível. Não existe linha de controles sob o cabeçalho nem botão "Filtro rápido" na linha de comando.
- "Filtrar por…" abre um painel ancorado logo abaixo do título (300 px, `role="dialog"` "Filtro da coluna <coluna>", camada superior como o `Menu`), com o título "Filtrar por <coluna>", o operador do tipo da coluna, o controle de valor e os botões "Limpar" (secundário, só com filtro valendo) e "Aplicar" (primário). Com filtro valendo, uma linha "Filtro ativo: …" em azul descreve a condição atual e o painel abre já com ela.
- Operadores e controle seguem o tipo da coluna, os mesmos do filtro avançado:
  - **Texto:** contém, não contém, igual a, diferente de, começa com, termina com, está vazio, está preenchido.
  - **Opção:** as opções ficam marcáveis no próprio painel (caixas de seleção, sem dropdown), com busca no topo; os valores escolhidos combinam com OU.
  - **Lookup:** o mesmo, com a busca no servidor depois de 2 caracteres.
  - **Data:** atalhos relativos (Hoje, Amanhã, Ontem, Esta semana, Próximos 7 dias, Últimos 7 dias, Este mês, Mês passado), em, antes de, depois de e entre (duas datas).
  - **Número e valor:** igual, diferente, maior, maior ou igual, menor, menor ou igual, entre; valores em BRL quando a coluna é moeda.
  - **Sim/Não:** é sim, é não.
- Texto, número e data: nada vale antes de "Aplicar": `Enter` num campo aplica; `Esc` e clique fora fecham sem aplicar; condição incompleta desabilita "Aplicar" e mostra o que falta.
- Opção e lookup (3.14): marque quantas opções quiser e só então clique em "Aplicar"; marcar não filtra nem fecha o painel. O painel abre com o foco na busca; `Enter` na busca marca a única opção que sobrou e limpa a busca. Ao abrir, os marcados vão para o topo e a ordem fica fixa enquanto o painel está aberto. Acima da lista, "N marcados" com "Desmarcar". O rodapé tem "Limpar" (tira o filtro e fecha) e "Aplicar" (primário: grava os marcados e fecha; sem nenhum marcado, tira o filtro que havia; desabilitado sem marcação nem filtro). `Esc` e clique fora fecham descartando a marcação. Trocar entre "é um de" e "não é nenhum de" mantém os marcados.
- Ao fechar, o foco volta ao título da coluna.
- Coluna com filtro valendo (por coluna ou avançado): ▾ do título em azul, sempre visível, com um ponto de ação; o menu ganha "Limpar filtro".
- Colunas que não filtram (calculadas, imagem, tabela relacionada) não mostram "Filtrar por…": só ordenar e ocultar.
- No mobile o mesmo painel abre ancorado ao título quando o cabeçalho está visível; nas listas que viram cartões (cabeçalho escondido) os mesmos filtros ficam no painel "Filtros".

Filtro avançado (painel "Filtros"):

- `Drawer` largo (720 px) no desktop e `Sheet` no mobile, título "Filtros". Sem abas (1.35): **uma lista só** com todas as condições que valem, as da coluna e as avançadas juntas; só aparece o que existe.
- **Cada condição lê como frase** numa caixa ("Status é um de Pendente, Aprovado"), com × à direita. Clicar no campo, no operador ou no valor edita só aquela parte (popover ancorado no desktop, `Sheet` de baixo no mobile). Valor que falta aparece em cinza como "escolha um valor"; a condição é ignorada até ser completada e o rodapé avisa ("1 filtro sem valor não entra").
- **Conectores à esquerda:** a primeira linha diz "Onde"; a segunda tem o conector clicável "e ▾"/"ou ▾", que alterna direto; as demais repetem o conector, sem clique.
- **Grupo:** bloco recuado (fundo `surface-soft`, borda esquerda de 3 px em azul) com os próprios conectores, "+ Filtro" no fim e × no cabeçalho. Nasce em "ou". Um nível só: dentro do grupo não há "+ Grupo". Remover o último filtro do grupo remove o grupo.
- "+ Adicionar filtro" abre o seletor de campo: busca no topo, "Colunas da tabela" e "Outros campos" (campos de tabelas relacionadas, com a relação em cinza à direita). A linha nasce com o operador padrão do tipo e o editor do valor aberto. "+ Adicionar grupo" cria um grupo "ou" com a primeira linha.
- Menu ⋯ da linha (hover e foco): "Trocar campo", "Duplicar", "Colocar num grupo" (só fora de grupo: embrulha a linha num grupo "ou" e abre o seletor para a segunda) e "Remover". Campo trocado pelo mesmo tipo mantém operador e valor; de outro tipo volta ao operador padrão.
- Operadores por tipo, sempre em português: Texto (contém, não contém, igual a, diferente de, começa com, termina com, está vazio, está preenchido); Opção e Lookup (é um de, não é nenhum de, está vazio, está preenchido); Data (os atalhos relativos, em, antes de, depois de, entre, está vazio, está preenchido); Número (igual a, diferente de, maior que, maior ou igual, menor que, menor ou igual, entre, está vazio); Sim/Não (é sim, é não). "está vazio"/"está preenchido" ficam abaixo de um divisor.
- **Condições só leitura** (a tela não sabe editar, vindas da visão nativa; prop `locked`): no topo, com "Sempre" no lugar do conector, cadeado, borda tracejada e "só leitura ⓘ" com o motivo. Têm × quando a tela permite remover (`onRemoveLocked`, aplica na hora). "Limpar" não as tira.
- **Visão alterada:** com a visão salva (`saved`, que a `ViewBar` calcula da visão ativa, exceto a padrão), o aviso "Filtros diferentes da visão salva · Restaurar" aparece no topo quando o rascunho difere; "Restaurar" volta o rascunho (não aplica).
- Rodapé: "Limpar" (ghost) e o primário "Mostrar 42 composições" (`noun` da lista, padrão registro/registros; sem contagem, "Mostrar resultados"), desabilitado sem mudança. A contagem recalcula 400 ms depois da última mudança e o número antigo esmaece enquanto isso. Sem "Cancelar": fecha no X ou no Esc.
- Nada vale antes do primário. Fechar com alteração pendente abre "Descartar alterações?".
- Teclado: `Tab` percorre campo, operador, valor, ⋯ e × de cada linha; `Esc` fecha o popover e um segundo `Esc` fecha o painel; `Del`/`Backspace` com a caixa em foco remove a linha (o foco vai para a seguinte); `Ctrl/Cmd+Enter` aplica. Cada linha é `role="group"` com a frase no `aria-label`.
- Movimento: linha ou grupo entra com opacidade e `translateY(-4px)` em 150 ms (`ease-out` do DS) e sai em 120 ms de opacidade; popovers com `scale(0.97)` e opacidade; nada anima em ação de teclado; `prefers-reduced-motion` deixa só a opacidade.
- Formato gravado sem mudança (`TableFilters { quick, advanced }`): o painel converte na entrada (`toPanelList`) e na saída (`fromPanelList`). A condição única do campo, completa e com operador que a célula da coluna sabe mostrar (`QUICK_OPS`), volta ao filtro por coluna; o resto vai para o avançado. O que já estava no avançado continua lá, então abrir e mostrar sem mexer não muda nada.
- Uma condição avançada sobre a mesma coluna de um filtro por coluna não substitui o filtro da coluna: os dois valem com E, e o painel mostra os dois.

Busca por palavra-chave:

- Campo da linha de comando; procura nas colunas de texto da visão, com 300 ms de espera. Não é guardada na visão.

Comportamento:

- Toda filtragem acontece na fonte (FetchXML/OData no Dataverse). Filtrar só as linhas já carregadas é proibido, porque esconde registros sem avisar.
- Mudar filtro volta para a primeira página e mantém a ordenação.
- Sem resultado: `EmptyState` "Nenhum registro com estes filtros" com a ação "Limpar filtros".
- O estado dos filtros vai para a URL, para o link compartilhado abrir igual.
- A visão guarda filtros por coluna e avançados (não guarda a busca). Mudar qualquer filtro marca a visão como "Alterada".

### 10.9.3 Menu de contexto (clique direito)

Toda lista de registros abre um menu de contexto no clique direito da linha, com as mesmas ações da linha de comando (botão "Ações" ou botões de seleção). O menu de contexto é um atalho: nenhuma ação existe só nele.

- Componente: `ContextMenu`/`useContextMenu` (mesmo painel, itens, grupos, ícones e teclado do `Menu`). Na `Table`, a prop `rowActions(row, selection)`; sem ela, linha com `onRowClick` oferece "Abrir". `rowActions` retornando `[]` desliga (e não mexe na seleção). `selection` traz as linhas sobre as quais o menu age: com a seleção ligada, as selecionadas que estão na lista; sem ela, sempre `[row]`. A assinatura de um argumento continua valendo.
- Seleção: clique direito numa linha já selecionada age sobre toda a seleção; numa linha fora da seleção, a seleção passa a ser só essa linha (padrão do Explorador do Windows).
- Itens que exigem um registro ficam desabilitados com vários selecionados, com a mesma dica (`title`) da linha de comando.
- Abre no ponto do clique, sempre dentro da tela; fecha com Esc (foco volta para onde estava), clique fora, rolagem ou redimensionamento.
- Ctrl/⌘ + clique direito mantém o menu do navegador (copiar texto, inspecionar). Dentro de campos editáveis, o menu do navegador também vale.

### 10.9.4 Auditoria (obrigatório em listas de registros)

Toda lista de registros tem o botão "Auditoria" na linha de comando, e todo drawer de registro tem o mesmo botão (só ícone) no cabeçalho. Abre um painel com quem criou, alterou ou excluiu, quando e o valor antes e depois de cada campo.

- Componentes: `AuditPanel` (painel) e `AuditButton` (botão). No `ViewBar`, a prop `onAudit` põe o botão depois de "Filtros"; no `Drawer`, a prop `actions` recebe `<AuditButton iconOnly />` antes do X.
- Alcance: da lista, as alterações recentes da tabela inteira (ou só da seleção, quando a lista tem seleção); do drawer, só aquele registro. Com mais de um registro, cada evento mostra o nome do registro, que abre o registro.
- Leitura: eventos agrupados por dia (Hoje, Ontem, "28 de outubro"; o ano só quando muda), fuso de São Paulo, mais novo primeiro. Cada evento: avatar e nome do usuário, selo da operação (Criou = sucesso, Alterou = info, Excluiu = erro, outras = neutro) e hora (a dica mostra data e hora completas).
- Campos: rótulo de exibição, nunca o nome lógico; valores formatados (rótulo da opção, nome do lookup, data local, moeda). Antes riscado sobre fundo de erro suave, depois sobre fundo de sucesso suave, vazio em itálico "vazio". Na criação, só o valor novo; na exclusão, só o valor que o registro tinha.
- Até 5 campos por evento e 3 linhas por valor; "Ver mais N campos"/"Ver tudo" abre o resto.
- Filtros no topo: busca (sem acento, em usuário, registro, campo e valores), usuário, campo e operação. Valem para o que já foi carregado; o contador diz "N de M alterações carregadas" e "Carregar mais" (rodapé) busca a página seguinte no servidor.
- Estados: carregando (skeleton de 3 eventos), sem alterações, sem permissão (perfil sem "Exibir auditoria"), auditoria desligada na tabela, erro com "Tentar de novo", nada nos filtros com "Limpar filtros".
- Movimento: o painel entra como o Drawer; os eventos sobem 4 px com opacidade em 200 ms `ease-out`, 24 ms de atraso por item (máximo 8). Com `prefers-reduced-motion`, sem animação.
- Mobile: o Drawer ocupa a tela; filtros em duas colunas e campo/valor empilhados.

### 10.9.6 Seleção na linha de comando

Com linhas marcadas, a linha de comando entra no modo seleção. Prop `selection` do `ViewBar`: `{ count, onClear, actions, label? }`.

- **Nada pula:** visão, Colunas, Filtros, Densidade, Auditoria, busca, "⋮" e a ação primária ficam onde estavam e continuam funcionando (dá para filtrar e buscar sem perder a seleção). A seleção entra no espaço reservado antes da busca (✕ + contador) e as ações dela usam o espaço da busca.
- **Trecho da seleção (desktop):** dentro da superfície (§10.9.1), um trecho tingido com `action` a 12% de opacidade e raio da superfície menos o recuo (9 px), sem borda. Nele: "✕" (ghost, `aria-label` "Limpar seleção"), o contador "N selecionados" em texto simples (`action`, peso 600, `role="status"`, sem pílula nem caixa própria) e as ações `inline`.
- **Contador:** texto simples, nunca pílula nem selo, também na barra do rodapé do celular. Não usa `StatusBadge`, para não se confundir com os selos da página.
- **Ações** (`SelectionAction`): `inline` põe o botão no trecho da seleção (ghost, sem borda; `tone: 'danger'` leva o ícone em `danger`, sem botão vermelho sólido; na barra do celular, secundário ou `danger`) enquanto couber no espaço da busca: primeiro perdem o texto (nome no `title` e no leitor de tela), a busca encolhe até 96 px e vira lupa, e só então vão para o ⋮ da direita para a esquerda (§10.9.1, 1.31.0). Nunca fazem uma ferramenta ir para o ⋮. Não há botão "Ações ▾".
- **Menu único (⋮):** com seleção, o ⋮ abre com o grupo "N selecionados" em cima (as ações da seleção que não estão na linha, na ordem da tela, inertes com o motivo) e as ações da tela (`more`) embaixo, seguidas do que saiu da linha (Colunas, Auditoria, Densidade). O ⋮ não muda de lugar e não ganha selo numérico: a quantidade de ações da seleção que estão dentro dele fica no `aria-label` ("Mais ações (N da seleção)"). Sem seleção, é o ⋮ de sempre. O "Mais" da barra do celular segue a mesma regra.
- **Inertes:** `single` exige exatamente um registro ("Selecione exatamente um registro."); `blocked` traz o motivo da tela (ex.: ativos e inativos misturados). Na linha o botão fica com `aria-disabled`, `title` e o motivo em `aria-describedby`: continua focável e o clique não faz nada. No menu o item fica desabilitado com o motivo numa segunda linha (`MenuAction.description`), nunca cortado. Ação que só cabe num estado (Ativar ou Desativar) é uma só, com `blocked` quando a seleção mistura estados, em vez de dois botões inertes.
- **Uma lista só:** `selectionMenuActions(selection)` devolve os mesmos itens para o `ContextMenu`/`rowActions` (§10.9.3). Linha de comando, ⋮, barra do celular e clique direito nunca divergem; nenhuma ação existe só num deles, e nenhuma aparece duas vezes entre a linha e o ⋮.
- **Celular (até 820 px):** a linha de cima é a mesma peça única (a superfície e a ação principal sobem juntas para 44 px, com itens internos de 38 px) e fica numa linha só com a mesma priorização (§10.9.1, inclusive o seletor de visão compacto quando nem a lupa basta) e não muda com a seleção; a seleção vira barra fixa no rodapé (`bt-selectionbar`) com o contador em texto simples numa linha e, embaixo, até 2 ações `inline` e "Mais" (dividem a largura; nenhum rótulo é cortado: o botão cujo texto não cabe, medido, vira só ícone quadrado com o nome no `title` e no `aria-label`, começando pelo mais largo, e a sobra volta aos outros), que abre o mesmo menu único do ⋮ (resto da seleção em cima, ações da tela e o que saiu da linha embaixo); enquanto houver seleção, ela cobre a `BottomNav` (camada logo acima de `--bt-z-index-mobile-navigation`, abaixo de drawer e popover). A altura fica em `--bt-selectionbar-height`; a lista usa `padding-bottom: var(--bt-selectionbar-height, 0)` para o último item não ficar embaixo da barra.

### 10.9.5 Grade editável (edição na célula)

Para listas operacionais em que o usuário corrige muitos registros seguidos sem abrir cada um. Use com `density="dense"` e `selection`; sem `selection`, só em tabela sem `onRowClick` (linha que é botão não pode ter campos dentro).

- **Coluna editável** (`edit` na coluna): `start(row, typed)` dá o rascunho ao abrir, `editor(row, props)` desenha o controle na célula (`draft`, `setDraft`, `commit`, `cancel`, `error`, `label`) e `commit(row, draft)` decide: devolver um texto recusa (a edição fica aberta com a mensagem); qualquer outro retorno fecha. Gravar no servidor é da tela, que mostra o andamento por `cellStatus`. `enabled(row)` deixa a célula só leitura numa linha; `typing` abre a edição com a letra digitada (editores de texto).
- **Coluna só leitura** (`readOnly`, `true` ou o motivo): cadeado no foco e no hover, com o motivo no rótulo.
- **Teclado:** toda célula é `gridcell`; as editáveis e as só leitura entram no Tab. Setas movem entre células e linhas. Enter, F2 ou duplo clique abrem a edição (o duplo clique numa célula editável não abre o registro). Enter grava num campo de uma linha; no textarea, Ctrl/⌘+Enter. Tab grava e vai para a próxima editável da linha (Shift+Tab, a anterior). Sair da célula grava. Esc desiste. Escolhas que valem no clique (Select, Switch) chamam `commit(valor)` direto.
- **Andamento** (`cellStatus(row, coluna)`): `saving` (spinner de 12 px e a célula não aceita clique), `saved` (a célula pisca em `success-soft` e mostra o check) e `error` (barra vermelha de 2 px à esquerda, ícone com a mensagem no foco, `aria-invalid` e "Tentar de novo" quando há `onRetry`).
- Entrar em edição seleciona a linha. O clique dentro da célula em edição não mexe na seleção.
- Listas, menus e painéis dos editores usam a top layer (como o `Select`), então não são cortados pela célula.

### 10.9.7 Lookup clicável (obrigatório em listas de registros)

Toda coluna que mostra o nome de outro registro (cliente, motorista, veículo, serviço, multa…) usa `LookupCell`, nunca texto solto e nunca link com navegação própria.

- **Aparência:** o texto continua texto (mesma cor e peso das outras células). Com ponteiro fino, o hover e o foco do teclado trocam para a cor da marca e sublinham; em toque, fica na cor da marca. Sem `border-left`, ícone nem chip.
- **Comportamento:** o clique abre o registro **sem navegar** (o drawer do registro, por cima da lista) e para ali: a linha não seleciona nem abre. Enter e espaço com o foco no link fazem o mesmo; o duplo clique também não passa para a linha. Dentro da `Table`, use `selection` (a linha vira `div`); com `onRowClick` sem `selection` a linha é um `button` e não aceita botão dentro.
- **Callback:** `onOpenRecord(tabela, id)`, com o nome lógico da tabela. A tela não escolhe o drawer: o app registra um só abridor com `RecordOpenProvider` (`{ onOpenRecord, canOpen(tabela) }`) e todo `LookupCell` abaixo dele passa a abrir. `onOpenRecord` e `canOpen` na própria célula sobrepõem o provedor.
- **Sem permissão ou sem destino:** `canOpen(tabela)` falso (o usuário não pode ver o registro ou a tabela não tem drawer), `id` vazio ou nenhum abridor deixam só o texto, sem botão. Texto vazio mostra "—".
- **Acessibilidade:** é um `button` com `aria-label="Abrir <texto>"` e `title` com o texto inteiro quando ele é cortado.

### 10.10 Date tile

- 40–48 px de largura, 43–55 px de altura.
- Navy com dia branco e mês azul-claro.
- Atrasado: danger + rótulo textual no card.
- Usar para agenda, não como calendário completo.

### 10.11 Segmented control

- Contêiner branco, borda, raio 11 px, padding 4 px.
- Item 30–36 px, raio 8 px, peso 800.
- Ativo navy/branco.
- Em mobile, pode rolar horizontalmente; todos os itens continuam alcançáveis.
- Use apenas para opções mutuamente exclusivas e até cinco itens.

### 10.12 Drawer

- Abre pela direita; 520 px padrão, 720 px wide.
- Mobile: 100 vw.
- Overlay navy 48%; painel cinza-claro; header branco 64 px.
- Entrada 220 ms `ease-drawer` por `translateX` + opacidade.
- Fecha por X, backdrop e Escape.
- `role="dialog"`, `aria-modal="true"`, título acessível, foco contido e restaurado.
- Conteúdo rola; cabeçalho fica estável.

### 10.13 Toast/alerta

- Topo central, máximo 460 px / 90 vw.
- Toast: cartão branco (`--bt-color-surface`), borda de 1 px `--bt-color-border`, sombra `--bt-shadow-toast`, raio `--bt-radius-lg`, altura mínima 40 px, sem borda lateral.
- Alerta inline: fundo sólido no tom suave (`success-soft`, `warning-soft`, `danger-soft`, `action-soft` para informação), raio `--bt-radius-md`, padding 12 px × 16 px, sem borda e sem sombra. Ícone e texto centralizados verticalmente; com mais de uma linha, o ícone alinha ao centro do bloco.
- Ícone de 16 px (`--bt-icon-size-small`) na cor semântica (`success`, `warning`, `danger`, `action`). Texto em `--bt-color-text-control`, 13 px, semibold.
- Contraste: o texto da mensagem é sempre em tinta, nunca na cor semântica. `green-600` sobre `green-100` mede 3,76:1 e `amber-700` sobre `amber-100` mede 3,47:1, abaixo de 4,5:1. A cor semântica fica só no ícone e no fundo, que pedem 3:1 (atendido).
- Entrada 180 ms `ease-out`, deslocamento vertical 10 px.
- Sucesso, erro, atenção e informação usam ícone + texto.
- Erros persistem até leitura/fechamento quando exigem ação.
- O toast que some sozinho (padrão 4 s) tem o timer cancelado ao fechar pelo X e quando o `ToastProvider` sai da tela; nenhum timer dispara depois do unmount.
- Sucesso transitório: 3–5 s.
- Use `role="status"` para informação/sucesso e `role="alert"` para erro urgente.

### 10.14 Empty, loading e skeleton

- Empty: ícone 32–36 px, título 13–16 px, explicação curta, CTA quando houver próximo passo.
- Loading local: skeleton no formato final; evite spinner de página inteira para conteúdo parcial.
- Spinner: 800 ms linear; rótulo acessível.
- Não mostrar “Nenhum resultado” antes da primeira carga terminar.

### 10.15 Upload/evidência

- Dropzone com borda dashed, raio 10 px e fundo quase branco.
- Estado dragging: deslocamento -1 px, borda azul, sombra azul baixa.
- Mostrar limite, pasta/destino, quantidade e erro.
- Ação de remover tem `aria-label` com nome do arquivo.
- Mobile empilha cópia e botão.

### 10.16 Gráficos e data visualization

- Série principal azul; comparação navy; sucesso/atenção/perigo somente com significado.
- Gridlines `#E2E8F0`; texto `#64748B`; fundo transparente/branco.
- Barras com raio sutil 3–6 px.
- Não usar 3D, pizza com muitas categorias ou arco-íris categórico.
- Todo gráfico tem título, período, unidade, tooltip e alternativa tabular/exportável.
- Cores repetem semântica usada no restante da interface.
- Sparkline dentro de card de KPI: `Sparkline`/`StatCard trend` (§10.7). Gráficos completos ainda ficam fora do `@betinhos/ui`.

---

## 11. Padrões de composição

### 11.1 Dashboard operacional

```text
Cabeçalho + ação
KPI × 4
Painel prioritário (2/3) + distribuição (1/3)
Próximas ações (largura total)
```

Priorize anomalia e ação. Nunca transforme toda informação em KPI. KPIs com `StatCard` e alertas com `AlertCard` (§10.7).

### 11.2 Página de gestão

```text
Seletor de visão ...... Colunas · Filtros · Busca · Ação primária
Tabela: cabeçalho com menu por coluna (ordenar, filtrar, ocultar); rolagem horizontal quando preciso
Linhas: N · Paginação
```

Sem `PageHeader`, descrição, KPIs ou cards acima da tabela: a página é a linha de comando e a tabela com o menu de filtro no título de cada coluna (§10.9.1 e §10.9.2). Filtros sempre refletem o estado atual.

### 11.3 Detalhe operacional

```text
Hero: código + status + título + descrição
Metadata em blocos suaves
Contexto / causa / solução
Plano de ações
Histórico e evidências
```

### 11.4 Formulário em drawer

```text
Header fixo
Alerta inline
Campos básicos
Divisor com rótulo
Vínculos
Divisor
Análise/encerramento
CTA principal
```

Agrupe por decisão do usuário, não pela ordem do schema.

### 11.5 Material institucional

- Capa navy, título branco, uma mensagem e logo oficial.
- Conteúdo em fundo branco; blocos suaves; azul apenas para orientar.
- Fotografia ocupa espaço relevante, mas nunca compete com dados.
- Máximo de uma ideia principal por slide/seção.

---

## 12. Voz e conteúdo

### 12.1 Tom Betinhos

Humano, preciso e seguro. A escrita demonstra confiança, pontualidade e discrição.

**Permitido:** “cuidamos de vidas”, “parceiro executivo”.

**Evitar:** “excelência em”, “solução completa”, superlativos vazios e linguagem de app de táxi.

### 12.2 Regras de microcopy

- Botões: verbo + objeto.
- Títulos: descrevem tarefa ou resultado, não o sistema.
- Erro: o que ocorreu + como resolver.
- Sucesso: ação concluída + resultado.
- Empty: contexto + próximo passo.
- Datas: `dd/MM/yyyy`; hora `HH:mm`; timezone America/Sao_Paulo.
- Moeda: `R$ 1.234,56`.
- Evite jargão Dataverse para usuário final; nomes lógicos apenas em contexto técnico.

### 12.3 Exemplos

| Ruim | Betinhos |
| --- | --- |
| “Erro!” | “Não foi possível salvar. Revise os campos destacados.” |
| “Sucesso” | “Ocorrência registrada.” |
| “Clique aqui” | “Ver ocorrência” |
| “Nenhum dado” | “Nenhuma ocorrência encontrada para estes filtros.” |
| “Tem certeza?” | “Excluir esta opção? Registros vinculados podem ser afetados.” |

### 12.4 Texto de apoio (sem excesso)

Cada texto na tela precisa dizer algo que o título, o rótulo ou o próprio controle ainda não dizem. Não é proibir texto secundário: é não repetir.

- **Acima do título (eyebrow):** só com informação real e curta (código, data, status). Rótulo genérico que repete o menu ou a seção ("Financeiro", "Detalhes", "Cadastro") some. Prefira essa informação numa linha de meta ao lado ou logo abaixo do título (`meta` do `PageHeader`) a uma linha acima.
- **Subtítulo/descrição:** só quando muda o que a pessoa faz (prazo, consequência, regra que não está visível). Nada de "Veja e gerencie…", "Aqui você pode…" ou frase que reescreve o título.
- **Texto de ajuda em campo:** prefira que o próprio valor explique. Ex.: o seletor mostra "A definir" ou "Automático · Ana" em vez de uma linha embaixo explicando a regra. Ajuda fica para formato esperado, limite ou efeito não óbvio.
- **Um nível só:** no máximo uma linha de texto secundário por bloco (título + meta, ou rótulo + ajuda). Duas linhas cinza empilhadas são sinal de excesso.
- **Rótulo curto:** o rótulo nomeia o dado ("Quem pagou"), não faz pergunta nem frase longa ("Este comprovante é de…"), e não é cortado com reticências no tamanho comum.
- **Erro, aviso e ação irreversível** continuam com texto completo (§12.2): aqui o texto é o conteúdo.
- **Confira:** leia a tela de cima a baixo cobrindo cada texto cinza; se nada se perde, corte.

| Excesso | Enxuto |
| --- | --- |
| Eyebrow "Financeiro · Recebimentos" + título "Comprovantes da OP-2373" + "Veja e vincule os comprovantes desta OP aos pagantes corretos." | Título "Comprovantes" + meta "OP-2373 · 3 pagantes" |
| Rótulo "Este comprovante é de…" + seletor "Automático" + "Ana, Bruno e Caio estavam no carro: escolha quem pagou." | Rótulo "Quem pagou" + seletor "A definir" |

---

## 13. Acessibilidade

Meta: **WCAG 2.2 nível AA** em todos os artefatos digitais.

### 13.1 Checklist obrigatório

- Texto normal: contraste mínimo 4.5:1.
- Texto grande e componentes visuais: mínimo 3:1.
- Foco visível, não coberto, com contraste adequado.
- Navegação completa por teclado.
- Ordem DOM acompanha ordem visual.
- `label` explícito em campos; placeholder não é label.
- Ícone sozinho recebe nome acessível.
- Mensagem dinâmica usa `aria-live`, `role=status` ou `role=alert` conforme urgência.
- Alvo mínimo WCAG: 24 × 24 px com espaçamento; meta touch: 44 × 44 px.
- Zoom de 200% sem perda de conteúdo ou rolagem horizontal indevida.
- Não transmitir informação somente por cor, posição ou movimento.
- `prefers-reduced-motion` implementado.
- Drawer/modal contém foco e devolve foco ao fechar.
- Estados de loading usam `aria-busy` e texto acessível.

### 13.2 Foco padrão

```css
:focus-visible {
  outline: 0;
  border-color: #6c91e8;
  box-shadow: 0 0 0 3px rgba(33, 89, 210, .11);
}
```

Em fundo azul/navy, use anel branco de 2 px + azul claro externo.

---

## 14. Implementação por canal

### 14.1 Web/React/HTML

- Importe `design-tokens.css` antes dos estilos de componente.
- Use CSS variables semânticas.
- Componentes compartilhados devem expor variantes, não cores livres.
- Lucide React para ícones.
- Storybook recomendado quando existir biblioteca reutilizável.

### 14.2 Power Apps Canvas

- Crie fórmulas/named formulas ou componente de tema com os mesmos tokens.
- Use `App.Theme`/component library quando compatível.
- Mantenha controles de toque em 44 px ou mais.
- Power Fx pt-BR: parâmetros `;`, encadeamento `;;`.
- Não dependa de valores de Choice inventados; metadata real continua obrigatória.

### 14.3 Power BI

- Tema JSON deriva dos mesmos tokens.
- Canvas `#F0F0F0` ou branco; texto navy/slate.
- Série principal azul, comparação navy, status semântico.
- Fonte Manrope se disponível; fallback Segoe UI.
- Títulos 16–20 px, labels 11–13 px, números KPI 28–40 px.

### 14.4 Apresentações

- Formato 16:9, margens mínimas 48 px.
- Capa navy; conteúdo branco/cinza-claro.
- Título 36–56 px, corpo 20–28 px.
- Uma conclusão por slide; dados com fonte e período.
- Transições discretas, 180–300 ms; sem animação ornamental em toda página.

### 14.5 E-mail

- Largura máxima 640 px.
- Fundo externo `#F0F0F0`, conteúdo branco.
- CTA navy, texto branco, altura 44 px.
- CSS inline e fallback Segoe/Arial.
- Nunca depender de imagem para texto essencial.

### 14.6 Impresso

- Converter cores para CMYK com prova visual; hex é referência digital, não conversão final automática.
- Manter contraste e hierarquia; evitar cinza muito claro em corpo pequeno.
- Sangria e área segura definidas pela gráfica.

---

## 15. Uso posterior: fluxo de mercado

```mermaid
flowchart LR
  A["Decisão de marca"] --> B["Tokens primitivos"]
  B --> C["Tokens semânticos"]
  C --> D["Componentes"]
  D --> E["Padrões e telas"]
  D --> F["Stories e documentação"]
  F --> G["Testes visual, a11y e interação"]
  G --> H["Pacote/versionamento"]
  H --> I["Apps, BI, Canvas, e-mail e apresentações"]
  I --> J["Feedback e governança"]
  J --> A
```

### 15.1 Processo recomendado

1. **Propor:** problema, evidência, canal e componente afetado.
2. **Projetar:** usar tokens; mapear estados e responsividade.
3. **Implementar:** componente isolado e tipado quando aplicável.
4. **Documentar:** anatomia, variantes, conteúdo, acessibilidade e exemplos.
5. **Testar:** interação, teclado, contraste, viewport e regressão visual.
6. **Revisar:** design + desenvolvimento + operação.
7. **Publicar:** versão semântica e changelog.
8. **Adotar:** migração guiada; sem quebra silenciosa.
9. **Medir:** uso, duplicação, inconsistências e tickets.

### 15.2 Storybook quando houver biblioteca

Cada componente deve ter stories de:

- default;
- variantes;
- tamanhos;
- conteúdo curto/longo;
- loading/disabled/error/empty;
- mobile;
- alto contraste/reduced motion quando relevante.

Stories viram documentação executável, casos de teste e revisão visual.

### 15.3 Comandos oficiais do repo mantenedor (`design-system-betinhos`)

```powershell
npm run design:generate       # design-tokens.json -> design-tokens.css
npm run design:check          # integridade, aliases, tema, gradiente e adoção
npm run design:publish-parent # gera, valida e publica no diretório pai
npm run check                 # gate do repo (geração + validação)
```

---

## 16. Governança

### 16.1 Papéis

| Papel | Responsabilidade |
| --- | --- |
| Owner | aprova direção e breaking changes |
| Design | mantém fundamentos, especificações e Figma |
| Engenharia | mantém tokens, componentes, testes e distribuição |
| Operação | valida clareza e uso real |
| Conteúdo/marketing | mantém voz, fotografia e uso institucional |

Em equipe pequena, uma pessoa pode acumular papéis, mas a revisão continua explícita.

### 16.2 Versionamento semântico

- **PATCH:** correção sem mudança visual relevante.
- **MINOR:** novo token, variante ou componente compatível.
- **MAJOR:** remoção, renomeação ou mudança que exige migração.
- Toda versão atualiza changelog e data.

### 16.3 Ciclo de componente

`proposto → experimental → estável → obsoleto → removido`

- Experimental não entra em fluxos críticos sem avaliação.
- Obsoleto recebe alternativa e prazo.
- Estável exige especificação, acessibilidade, testes e uso real.

### 16.4 Definition of done

- [ ] Necessidade comprovada; não duplica padrão existente.
- [ ] Tokens semânticos usados.
- [ ] Todos os estados definidos.
- [ ] Responsividade documentada.
- [ ] Teclado e leitor de tela considerados.
- [ ] Contraste validado.
- [ ] Story/exemplo e documentação atualizados.
- [ ] Testes de interação e visual aplicáveis.
- [ ] Changelog e versão atualizados.
- [ ] Migração descrita se houver mudança incompatível.

### 16.5 Métricas de saúde

- adoção de componentes oficiais;
- número de cores/valores hardcoded fora dos tokens;
- componentes duplicados;
- regressões visuais por release;
- violações de acessibilidade;
- tempo para construir tela nova;
- satisfação de usuários operacionais.

---

## 17. Regras de decisão rápida

### Faça

- Use navy como estrutura e azul como ação.
- Use branco e cinza-claro para respirar.
- Prefira borda + sombra baixa.
- Mantenha informação densa, escaneável e alinhada.
- Use status suave com texto explícito.
- Dê feedback no primeiro toque/click.
- Use motion curto e funcional.

### Não faça

- Não crie nova cor porque “combina”.
- Não use gradiente em nenhuma hipótese: fundos, botões, cards, gráficos, overlays, textos ou imagens.
- Não use glassmorphism como linguagem principal.
- Não use faixa lateral grossa (`border-left` colorido) para destacar card ou texto (§6.2).
- Não use mais de uma ação primária por bloco.
- Não esconda label em placeholder.
- Não use texto abaixo de 11 px em produto.
- Não use animação lenta em ação recorrente.
- Não arredonde tudo como cápsula.
- Não transforme todos os dados em cards.
- Não deixe espaço vazio sem função: respiro grande no topo, rótulo repetido acima do título, linhas meio vazias ou padding somado de contêineres aninhados (§5.4).
- Não empilhe texto que repete: eyebrow genérico, subtítulo que reescreve o título ou ajuda que o próprio valor do campo já diz (§12.4).

---

## 18. Snapshot completo de tokens embutido

Este bloco permite implementação mesmo quando os arquivos auxiliares não acompanham o documento. Ele é gerado de `design-tokens.json`; não edite manualmente o conteúdo entre os marcadores.

<!-- GENERATED:TOKENS_CSS:START -->
```css
/* Betinhos Design System 3.15.2.
 * GENERATED from design-tokens.json. Do not edit this file manually.
 */
:root {
  /* color */
  --bt-color-navy-900: #001a3d;
  --bt-color-navy-800: #0b2d5a;
  --bt-color-blue-600: #2159d2;
  --bt-color-blue-100: #edf3ff;
  --bt-color-ink-950: #0f172a;
  --bt-color-ink-900: #172033;
  --bt-color-slate-700: #475569;
  --bt-color-slate-500: #64748b;
  --bt-color-slate-400: #94a3b8;
  --bt-color-gray-100: #f0f0f0;
  --bt-color-gray-050: #f7f9fc;
  --bt-color-neutral-050: #fcfcfb;
  --bt-color-white: #ffffff;
  --bt-color-line-200: #e2e8f0;
  --bt-color-line-300: #cbd5e1;
  --bt-color-green-600: #168f57;
  --bt-color-green-700: #147a4b;
  --bt-color-green-100: #eaf8f1;
  --bt-color-amber-700: #b17a00;
  --bt-color-amber-800: #856000;
  --bt-color-amber-100: #fff7df;
  --bt-color-red-700: #c12f45;
  --bt-color-red-100: #fff0f3;
  --bt-color-purple-700: #6b4b9b;
  --bt-color-purple-100: #f4efff;
  --bt-color-orange-700: #9a4e12;
  --bt-color-orange-100: #fff0e5;
  --bt-color-brand: var(--bt-color-navy-900);
  --bt-color-brand-hover: var(--bt-color-navy-800);
  --bt-color-action: var(--bt-color-blue-600);
  --bt-color-action-soft: var(--bt-color-blue-100);
  --bt-color-canvas: var(--bt-color-gray-100);
  --bt-color-surface: var(--bt-color-white);
  --bt-color-surface-soft: var(--bt-color-gray-050);
  --bt-color-surface-neutral: var(--bt-color-neutral-050);
  --bt-color-text-primary: var(--bt-color-ink-950);
  --bt-color-text-control: var(--bt-color-ink-950);
  --bt-color-text-secondary: var(--bt-color-slate-500);
  --bt-color-text-tertiary: var(--bt-color-slate-400);
  --bt-color-on-solid: var(--bt-color-white);
  --bt-color-border: var(--bt-color-line-200);
  --bt-color-border-strong: var(--bt-color-line-300);
  --bt-color-success: var(--bt-color-green-700);
  --bt-color-success-soft: var(--bt-color-green-100);
  --bt-color-warning: var(--bt-color-amber-800);
  --bt-color-warning-soft: var(--bt-color-amber-100);
  --bt-color-danger: var(--bt-color-red-700);
  --bt-color-danger-soft: var(--bt-color-red-100);

  /* marca */
  --bt-marca-azul: #001a35;
  --bt-marca-dourado: #cfa85d;
  --bt-marca-preto: #1d1d1b;

  /* font */
  --bt-font-family-display: "Centabel Book", "Georgia", serif;
  --bt-font-family-sans: "Manrope", "Segoe UI", sans-serif;
  --bt-font-family-mono: "Consolas", "SFMono-Regular", monospace;
  --bt-font-weight-regular: 400;
  --bt-font-weight-medium: 500;
  --bt-font-weight-semibold: 600;
  --bt-font-weight-bold: 700;
  --bt-font-weight-extrabold: 800;

  /* size */
  --bt-font-size-11: 11px;
  --bt-font-size-12: 12px;
  --bt-font-size-13: 13px;
  --bt-font-size-14: 14px;
  --bt-font-size-17: 17px;
  --bt-font-size-20: 20px;
  --bt-font-size-26: 26px;
  --bt-font-size-34: 34px;
  --bt-font-size-40: 40px;

  /* space */
  --bt-space-1: 4px;
  --bt-space-2: 8px;
  --bt-space-3: 12px;
  --bt-space-4: 16px;
  --bt-space-5: 20px;
  --bt-space-6: 24px;
  --bt-space-8: 32px;
  --bt-space-10: 40px;
  --bt-space-12: 48px;
  --bt-space-0-5: 2px;
  --bt-space-1-5: 6px;
  --bt-space-2-5: 10px;
  --bt-space-3-5: 14px;

  /* radius */
  --bt-radius-xs: 6px;
  --bt-radius-sm: 8px;
  --bt-radius-md: 10px;
  --bt-radius-lg: 12px;
  --bt-radius-xl: 17px;
  --bt-radius-full: 999px;

  /* motion */
  --bt-duration-instant: 90ms;
  --bt-duration-fast: 150ms;
  --bt-duration-normal: 200ms;
  --bt-duration-slow: 300ms;
  --bt-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --bt-ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --bt-ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);

  /* typography */
  --bt-typography-heading-page-font-family: var(--bt-font-family-display);
  --bt-typography-heading-page-font-size: var(--bt-font-size-40);
  --bt-typography-heading-page-font-weight: var(--bt-font-weight-regular);
  --bt-typography-heading-page-letter-spacing: 0px;
  --bt-typography-heading-page-line-height: 1.08;
  --bt-typography-label-micro-font-family: var(--bt-font-family-sans);
  --bt-typography-label-micro-font-size: var(--bt-font-size-11);
  --bt-typography-label-micro-font-weight: var(--bt-font-weight-extrabold);
  --bt-typography-label-micro-letter-spacing: 0.8px;
  --bt-typography-label-micro-line-height: 1.27;
  --bt-typography-body-small-font-family: var(--bt-font-family-sans);
  --bt-typography-body-small-font-size: var(--bt-font-size-12);
  --bt-typography-body-small-font-weight: var(--bt-font-weight-medium);
  --bt-typography-body-small-letter-spacing: 0px;
  --bt-typography-body-small-line-height: 1.42;
  --bt-typography-body-default-font-family: var(--bt-font-family-sans);
  --bt-typography-body-default-font-size: var(--bt-font-size-13);
  --bt-typography-body-default-font-weight: var(--bt-font-weight-regular);
  --bt-typography-body-default-letter-spacing: 0px;
  --bt-typography-body-default-line-height: 1.54;
  --bt-typography-heading-card-font-family: var(--bt-font-family-sans);
  --bt-typography-heading-card-font-size: var(--bt-font-size-17);
  --bt-typography-heading-card-font-weight: var(--bt-font-weight-extrabold);
  --bt-typography-heading-card-letter-spacing: 0px;
  --bt-typography-heading-card-line-height: 1.29;
  --bt-typography-heading-detail-font-family: var(--bt-font-family-sans);
  --bt-typography-heading-detail-font-size: var(--bt-font-size-20);
  --bt-typography-heading-detail-font-weight: var(--bt-font-weight-extrabold);
  --bt-typography-heading-detail-letter-spacing: -0.3px;
  --bt-typography-heading-detail-line-height: 1.25;

  /* border */
  --bt-border-width-default: 1px;
  --bt-border-width-emphasis: 2px;
  --bt-border-width-severity: 3px;

  /* opacity */
  --bt-opacity-disabled: 0.55;
  --bt-opacity-backdrop: 0.48;
  --bt-opacity-subtle: 0.08;
  --bt-opacity-focus-ring: 0.11;

  /* icon */
  --bt-icon-size-metadata: 14px;
  --bt-icon-size-small: 16px;
  --bt-icon-size-control: 18px;
  --bt-icon-size-navigation: 20px;
  --bt-icon-size-feature: 24px;
  --bt-icon-size-empty: 36px;

  /* control */
  --bt-control-height-compact: 32px;
  --bt-control-height-default: 40px;
  --bt-control-height-touch: 44px;
  --bt-control-height-prominent: 48px;

  /* layout */
  --bt-breakpoint-narrow: 380px;
  --bt-breakpoint-small: 560px;
  --bt-breakpoint-mobile: 820px;
  --bt-breakpoint-desktop-compact: 1120px;
  --bt-layout-content-max: 1500px;
  --bt-layout-sidebar-width: 238px;
  --bt-layout-drawer-width: 520px;
  --bt-layout-drawer-width-wide: 720px;
  --bt-layout-page-header-min-height-desktop: 72px;
  --bt-layout-page-header-min-height-mobile: 68px;
  --bt-layout-toolbar-min-height: 40px;
  --bt-layout-mobile-header-height: 62px;

  /* z-index */
  --bt-z-index-content: 1;
  --bt-z-index-floating-action: 30;
  --bt-z-index-sticky-header: 40;
  --bt-z-index-mobile-navigation: 50;
  --bt-z-index-drawer: 80;
  --bt-z-index-toast: 120;
  --bt-z-index-popover: 2147483647;

  /* safe */
  --bt-safe-top: env(safe-area-inset-top, 0px);
  --bt-safe-right: env(safe-area-inset-right, 0px);
  --bt-safe-bottom: env(safe-area-inset-bottom, 0px);
  --bt-safe-left: env(safe-area-inset-left, 0px);
  --bt-safe-bottom-util: max(0px, calc(var(--bt-safe-bottom) - var(--bt-teclado-h)));

  /* tela */
  --bt-tela-h: 100vh;

  /* teclado */
  --bt-teclado-h: 0px;

  /* tela-visivel */
  --bt-tela-visivel-h: calc(var(--bt-tela-h) - var(--bt-teclado-h));

  /* shadow */
  --bt-shadow-popover: 0px 18px 42px 0px rgba(15, 23, 42, 0.18), 0px 2px 7px 0px rgba(15, 23, 42, 0.08);
  --bt-shadow-card: 0px 1px 2px 0px rgba(0, 26, 61, 0.08), 0px 4px 14px 0px rgba(0, 26, 61, 0.1);
  --bt-shadow-surface: 0px 8px 24px 0px rgba(0, 26, 61, 0.045);
  --bt-shadow-panel: 0px 10px 28px 0px rgba(0, 26, 61, 0.045);
  --bt-shadow-drawer: -24px 0px 70px 0px rgba(0, 18, 45, 0.22);
  --bt-shadow-toast: 0px 12px 35px 0px rgba(0, 18, 45, 0.18);

  /* component */
  --bt-heading-page-stroke-width: 0.5px;
  --bt-button-primary-background: var(--bt-color-brand);
  --bt-button-primary-background-hover: var(--bt-color-brand-hover);
  --bt-button-primary-foreground: var(--bt-color-on-solid);
  --bt-button-radius: var(--bt-radius-md);
  --bt-button-height-compact: var(--bt-control-height-compact);
  --bt-button-height-default: var(--bt-control-height-default);
  --bt-button-height-touch: var(--bt-control-height-touch);
  --bt-input-background: var(--bt-color-surface-neutral);
  --bt-input-foreground: var(--bt-color-text-control);
  --bt-input-border: var(--bt-color-border);
  --bt-input-radius: var(--bt-radius-md);
  --bt-input-height-default: var(--bt-control-height-default);
  --bt-input-height-touch: var(--bt-control-height-touch);
  --bt-surface-background: var(--bt-color-surface);
  --bt-surface-background-neutral: var(--bt-color-surface-neutral);
  --bt-surface-background-interactive: var(--bt-color-surface-soft);
  --bt-surface-border: var(--bt-color-border);
  --bt-surface-radius: var(--bt-radius-lg);
  --bt-surface-shadow: var(--bt-shadow-panel);
  --bt-badge-radius: var(--bt-radius-full);
  --bt-badge-height: 24px;
  --bt-table-row-dense: var(--bt-control-height-touch);
  --bt-focus-border: #6c91e8;
  --bt-focus-ring-color: rgba(33, 89, 210, 0.11);
  --bt-focus-ring: 0px 0px 0px 3px rgba(33, 89, 210, 0.11);
  --bt-shell-background: var(--bt-color-brand);
  --bt-shell-background-hover: var(--bt-color-brand-hover);
  --bt-shell-foreground: var(--bt-color-on-solid);
  --bt-shell-foreground-muted: var(--bt-color-line-200);
  --bt-navigation-desktop-width: var(--bt-layout-sidebar-width);
  --bt-navigation-mobile-height: 58px;
  --bt-drawer-width: var(--bt-layout-drawer-width);
  --bt-drawer-width-wide: var(--bt-layout-drawer-width-wide);
  --bt-drawer-duration-enter: 220ms;
  --bt-drawer-shadow: var(--bt-shadow-drawer);

  /* theme */
  --bt-theme-mode: light;
  --bt-theme-supports-dark: true;

  /* Compatibility aliases */
  --bt-font-sans: var(--bt-font-family-sans);
  --bt-font-mono: var(--bt-font-family-mono);
  --bt-button-primary-bg: var(--bt-button-primary-background);
  --bt-button-primary-bg-hover: var(--bt-button-primary-background-hover);
  --bt-button-primary-fg: var(--bt-button-primary-foreground);
  --bt-input-bg: var(--bt-input-background);
  --bt-input-fg: var(--bt-input-foreground);
  --bt-surface-bg: var(--bt-surface-background);
  --bt-surface-neutral-bg: var(--bt-surface-background-neutral);

  /* Source-app legacy aliases */
  --navy: var(--bt-color-brand);
  --navy-2: var(--bt-color-brand-hover);
  --blue: var(--bt-color-action);
  --blue-soft: var(--bt-color-action-soft);
  --surface: var(--bt-color-surface);
  --surface-soft: var(--bt-color-surface-soft);
  --line: var(--bt-color-border);
  --muted: var(--bt-color-text-secondary);
  --danger: var(--bt-color-danger);
  --warning: var(--bt-color-warning);
  --success: var(--bt-color-success);
  --text-xs: var(--bt-font-size-11);
  --text-sm: var(--bt-font-size-12);
  --text-md: var(--bt-font-size-13);
  --ease-out: var(--bt-ease-out);
  --ease-drawer: var(--bt-ease-drawer);
}

@supports (height: 100dvh) {
  :root { --bt-tela-h: 100dvh; }
}

@media (display-mode: standalone) {
  :root { --bt-tela-h: min(100lvh, calc(100dvh + var(--bt-safe-top))); }
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --bt-theme-mode: dark;
  --bt-color-canvas: #0b1220;
  --bt-color-surface: #131c2e;
  --bt-color-surface-soft: #1a2438;
  --bt-color-surface-neutral: #162033;
  --bt-color-border: #2a3650;
  --bt-color-border-strong: #434f68;
  --bt-color-text-primary: #e6ebf3;
  --bt-color-text-control: #e6ebf3;
  --bt-color-text-secondary: #9aa8bd;
  --bt-color-text-tertiary: #7d8aa0;
  --bt-color-on-solid: #0b1220;
  --bt-color-brand: #f1f5fb;
  --bt-color-brand-hover: #d3dceb;
  --bt-color-action: #7ea6f6;
  --bt-color-action-soft: #1c2c4d;
  --bt-color-success: #4cc38a;
  --bt-color-success-soft: #12301f;
  --bt-color-warning: #e0b04a;
  --bt-color-warning-soft: #33280f;
  --bt-color-danger: #f07a8b;
  --bt-color-danger-soft: #3a1820;
  --bt-shell-background: #0a1628;
  --bt-shell-background-hover: #16294a;
  --bt-shell-foreground: #e6ebf3;
  --bt-shell-foreground-muted: #a9b6ca;
  --bt-focus-ring-color: rgba(126, 166, 246, 0.28);
  --bt-focus-ring: 0px 0px 0px 3px rgba(126, 166, 246, 0.28);
  --bt-shadow-surface: 0px 8px 24px 0px rgba(0, 0, 0, 0.32);
  --bt-shadow-card: 0px 1px 2px 0px rgba(0, 0, 0, 0.4), 0px 4px 14px 0px rgba(0, 0, 0, 0.32);
  --bt-shadow-panel: 0px 10px 28px 0px rgba(0, 0, 0, 0.32);
  --bt-shadow-popover: 0px 18px 42px 0px rgba(0, 0, 0, 0.5), 0px 2px 7px 0px rgba(0, 0, 0, 0.3);
  --bt-shadow-drawer: -24px 0px 70px 0px rgba(0, 0, 0, 0.55);
  --bt-shadow-toast: 0px 12px 35px 0px rgba(0, 0, 0, 0.45);
}

@media (prefers-color-scheme: dark) {
  :root[data-theme="auto"] {
    color-scheme: dark;
    --bt-theme-mode: dark;
    --bt-color-canvas: #0b1220;
    --bt-color-surface: #131c2e;
    --bt-color-surface-soft: #1a2438;
    --bt-color-surface-neutral: #162033;
    --bt-color-border: #2a3650;
    --bt-color-border-strong: #434f68;
    --bt-color-text-primary: #e6ebf3;
    --bt-color-text-control: #e6ebf3;
    --bt-color-text-secondary: #9aa8bd;
    --bt-color-text-tertiary: #7d8aa0;
    --bt-color-on-solid: #0b1220;
    --bt-color-brand: #f1f5fb;
    --bt-color-brand-hover: #d3dceb;
    --bt-color-action: #7ea6f6;
    --bt-color-action-soft: #1c2c4d;
    --bt-color-success: #4cc38a;
    --bt-color-success-soft: #12301f;
    --bt-color-warning: #e0b04a;
    --bt-color-warning-soft: #33280f;
    --bt-color-danger: #f07a8b;
    --bt-color-danger-soft: #3a1820;
    --bt-shell-background: #0a1628;
    --bt-shell-background-hover: #16294a;
    --bt-shell-foreground: #e6ebf3;
    --bt-shell-foreground-muted: #a9b6ca;
    --bt-focus-ring-color: rgba(126, 166, 246, 0.28);
    --bt-focus-ring: 0px 0px 0px 3px rgba(126, 166, 246, 0.28);
    --bt-shadow-surface: 0px 8px 24px 0px rgba(0, 0, 0, 0.32);
    --bt-shadow-card: 0px 1px 2px 0px rgba(0, 0, 0, 0.4), 0px 4px 14px 0px rgba(0, 0, 0, 0.32);
    --bt-shadow-panel: 0px 10px 28px 0px rgba(0, 0, 0, 0.32);
    --bt-shadow-popover: 0px 18px 42px 0px rgba(0, 0, 0, 0.5), 0px 2px 7px 0px rgba(0, 0, 0, 0.3);
    --bt-shadow-drawer: -24px 0px 70px 0px rgba(0, 0, 0, 0.55);
    --bt-shadow-toast: 0px 12px 35px 0px rgba(0, 0, 0, 0.45);
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
```
<!-- GENERATED:TOKENS_CSS:END -->

---

## 19. Pesquisa e referências de mercado

Pesquisa realizada em 15 de julho de 2026. Decisões adotadas:

- **Tokens interoperáveis:** o [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) formaliza JSON, tipos, grupos, aliases e descrições para manter uma fonte de verdade entre design e desenvolvimento.
- **Arquitetura em camadas:** [Material Design 3 — Design tokens](https://m3.material.io/foundations/design-tokens/overview) usa a separação entre tokens de referência, sistema e componente; neste sistema: primitivo, semântico e componente.
- **Documentação executável:** a [documentação oficial do Storybook](https://storybook.js.org/docs/writing-docs/index) recomenda stories e Autodocs/MDX para documentar componentes, estados e diretrizes de uso.
- **Acessibilidade:** [WCAG 2.2](https://www.w3.org/TR/WCAG22/) é a meta: contraste, foco não encoberto, alvo mínimo e navegação acessível.
- **Governança e incubação:** o [processo de contribuição do Carbon Design System](https://carbondesignsystem.com/contributing/get-started/overview/) separa experimentos de ativos estáveis, exige ciclo de revisão e definição de pronto.

O padrão de mercado não é apenas um PDF de marca. É um produto versionado: tokens + componentes + documentação + testes + governança + distribuição.

---

## 20. Changelog

### 3.15.2 — 30/12/2026

- §8.5 `AppShell`: a trava do documento passa a depender da marca `data-bt-shell`, que o componente põe no `<html>` enquanto está montado, no lugar de `html:has(.bt-shell)`. Com `:has()` no `<html>`, o navegador refazia o estilo da página inteira ao trocar um texto ou abrir um diálogo. Sem mudança visual e sem nada a fazer no app; página HTML pura com `.bt-shell` escrito à mão passa a pôr `data-bt-shell` no `<html>`.

### 3.15.1 — 17/12/2026

- §12.4 **Texto de apoio (sem excesso)** (nova): eyebrow só com informação real (código, data, status), subtítulo só quando muda a ação, ajuda de campo substituída pelo próprio valor sempre que der, no máximo uma linha de texto secundário por bloco e rótulo curto. Não proíbe texto secundário; proíbe repetição. Exemplos com o drawer de comprovantes de Pagantes. Só documentação, sem mudança de componente.

### 3.15.0 — 16/12/2026

- §8.5 **Área segura, altura e teclado (iOS)** (nova): tokens `--bt-safe-top|right|bottom|left`, `--bt-safe-bottom-util`, `--bt-tela-h`, `--bt-teclado-h` e `--bt-tela-visivel-h`; `instalarViewport()` (também em `@betinhos-executive-service/ui/viewport`, sem React) mantém o teclado no `<html>` e corrige a rolagem do iOS; `--bt-tela-h` no app instalado vem do CSS dos tokens; config de stylelint `@betinhos-executive-service/ui/stylelint-area-segura` barra `100vh` e `env(safe-area-inset-*)` fora do DS.
- `AppShell` ocupa `--bt-tela-h` e, com `instalarViewport()`, absorve o remendo do app instalado do iOS (documento fixo, body como contenção dos fixos). `Drawer`, `Dialog` e `Sheet` respeitam topo e base seguros e ficam acima do teclado; o toast respeita o topo seguro. Campos e buscas passam a 16 px em tela de toque (`pointer: coarse`), para o iOS não dar zoom ao focar.

### 3.14.1 — 15/12/2026

- §10.9.2 **Filtro de opção e lookup**: a lista de opções não se sobrepõe mais quando rola. Com `box-sizing: border-box` no app (o shell aplica em tudo), as linhas encolhiam até 24 px e uma caixa cobria a outra; agora `.bt-colfilter__options` usa `grid-auto-rows: max-content`.

### 3.14.0 — 15/12/2026

- §10.9.2 `ColumnFilter`, colunas de opção e lookup: marcar opções não filtra mais na hora. Dá para marcar várias e clicar em "Aplicar" (que volta no lugar de "Concluir"); `Esc` e clique fora descartam a marcação e "Limpar" tira o filtro e fecha. Antes (3.12): cada clique filtrava, e em telas que recarregam a grade (Composição de Preço) o painel fechava no primeiro clique.

### 3.13.1 — 14/12/2026

- §5.4 **Espaço útil** (nova): em produto, espaço vazio precisa de função. Topo e distância até o conteúdo com no máximo 12 px, sem bloco redundante acima do título, uma linha de comando, gaps da densidade compacta, sem padding somado de contêineres aninhados e uma rolagem só. A regra entra também no "Não faça" do §17. Só documentação, sem mudança de componente.

### 3.13.0 — 11/12/2026

- §10.9 **Linhas alternadas** no `Table` (prop `striped`; sem ela, segue a preferência do usuário): menu "Densidade das linhas" ganha o grupo "Cor das linhas" (Alternada/Única), uma preferência só para todas as tabelas, ligada por padrão e lembrada no navegador. Novos `setTableStripes` e `useTableStripes`; a raiz recebe `data-bt-stripes` para tabelas fora do `Table`.
- `ViewBar` e `ColumnsPanel`: a medida da linha de comando deixa de forçar o layout da página inteira a cada render (era um patch do Sistema Betinhos sobre o pacote; o patch sai de lá). Sem mudança visual.

### 3.12.0 — 09/12/2026

- §10.9.2 `ColumnFilter`, colunas de opção e lookup: as opções ficam marcáveis no próprio painel, sem o dropdown dentro do popover, e cada marcação já filtra (sem "Aplicar"; fechar mantém o filtro, "Limpar" desfaz). Foco na busca ao abrir, `Enter` marca a única opção que sobrou, marcados no topo ao reabrir e linha "N marcados · Desmarcar". Antes: abrir o dropdown, marcar, clicar fora e clicar em Aplicar. Texto, número e data seguem com "Aplicar".
- O foco inicial do painel passa a rodar só na abertura: com o filtro ao vivo a tabela renderiza a cada marcação e o foco não pode pular para o operador.

### 3.11.4 — 04/12/2026

- `Tooltip`: o balão sobe para a top layer (`popover="manual"`) e se posiciona pela âncora, virando de lado quando não cabe. Antes era `position: absolute` e o `overflow` da `Table` (ou de rolagem e gaveta) o cortava: na célula com erro da última linha, a mensagem não aparecia. Novo `open` abre por fora.
- `Table`, célula com erro: a mensagem abre com a célula sob o mouse ou em foco, sem precisar mirar o ícone.

### 3.11.3 — 03/12/2026

- `Table` com `view.fit`: redimensionar uma coluna encolhida agora a deixa na largura escolhida. Antes a largura gravada era a desenhada mais o deslocamento, e o `fit` a encolhia de novo: arrastar para a direita, ou a seta direita na alça, podia deixar a coluna igual ou mais estreita, e ela não acompanhava o cursor. O espaço das colunas que encolhem é lido das trilhas que o cabeçalho resolveu, e a largura gravada é a que desenha os px pedidos (`fitWidths` espelha em JS a trilha do `fit`; `fitWidthFor` procura a largura). Sem `fit`, com `fluid` ou em coluna fixa nada muda.

### 3.11.2 — 03/12/2026

- `Table` com visão: o arraste da largura de coluna escreve a trilha em linha (`grid-template-columns`) no cabeçalho e nas linhas montadas, em vez de trocar `--bt-table-columns` na tabela a cada quadro. A variável é herdada e fazia o navegador recalcular o estilo de todas as células (60 ms por movimento com 100 linhas de 11 colunas, medido em build de produção); ela só muda ao soltar, quando o estilo em linha sai. Com `fit` a trilha é um `min()`/`calc()` longo em `cqw`, caro de resolver linha a linha: o cabeçalho resolve uma vez e as linhas recebem o resultado em px. Na vitrine (build de produção, 100 linhas): lista `fit` de 30,7 para 10,0 ms por movimento; tabela sem `fit` de 10,8 para 6,0 ms. Linha que a rolagem virtual monta no meio do arraste recebe a trilha no quadro seguinte. Soltar, Esc, teclado e duplo clique não mudam.

### 3.11.1 — 30/11/2026

- `@betinhos-executive-service/ui/error-logger`: `detectDataverseRuntime` reconhece o web resource aberto pela URL direta (`https://*.dynamics.com/WebResources/…`, caminho do PWA), onde não há `Xrm` nem `GetGlobalContext`. A origem da página vira o `clientUrl` e o usuário vem do `WhoAmI`. Antes o log caía como `skipped` (modo mock) e o erro se perdia. Fora do Dataverse (localhost, outro domínio, http) continua modo mock. Origem: verificação do analytics do App Motoristas no DEV, em que o PWA não gravou sessão, erro nem caixa-preta.
- `error-logger`: `WhoAmI` sem resposta (offline ou sessão expirada) não fixa mais usuário vazio para a sessão inteira; o próximo log busca de novo.

### 3.11.0 — 30/11/2026

- §10.1.2 **Novo `DayStrip`**: faixa de N dias de uso (14 compacta na tabela, 30 normal na gaveta), um quadradinho por dia com estado usou, não usou, com erro ou sem dado. O estado não depende só da cor (cheio, vazio, cheio com ponto, vazio com traço) e cada dia tem `aria-label` com data e estado; bordas e marcas ≥ 3:1 nos dois temas.
- §10.1.3 **Novo `BlackBoxTimeline`** e tipo `BlackBox`: visor da caixa-preta de um erro, com passos em ordem e tempo relativo ao erro, ícone por tipo, destaque do erro e do travamento, filtro por tipo, retrato do estado recolhível (formatado só ao abrir, cortado acima de 200 KB) e "Baixar JSON" (gerado no clique, sem lançar com BigInt ou ciclo). Cabe num `Drawer`.
- `@betinhos-executive-service/ui/error-logger`: novo `logAppErrorWithId` devolve `{ status, id? }` com o id da linha criada (cabeçalho `OData-EntityId` no fetch, `id` do `createRecord` no Xrm; linha enfileirada não tem id ainda). `logAppError` não muda: continua devolvendo só `'sent' | 'queued' | 'skipped'`. Origem: caixa-preta do App Motoristas, que liga o arquivo ao erro registrado.

### 3.10.0 — 26/11/2026

- §10.1.1 `ModuleNav` no celular: as seções passam para uma **barra flutuante** na zona do polegar (vidro, 4 seções + "Mais" que abre uma segunda linha, some ao rolar para baixo), no lugar do título com menu de seções da 3.9.0. O título do cabeçalho volta a ser o rótulo da seção atual. Novo `shortLabel` no item, para o rótulo da barra. Escolhida entre 3 protótipos (chips roláveis, barra segmentada e barra flutuante; branch `prototype/module-nav-celular`).

### 3.9.0 — 26/11/2026

- §10.1.1 **Novo `ModuleNav`**: faixa fixa no topo (48 px; compacta 40 px) para navegar entre as seções de um módulo, com `<nav aria-label>` e `aria-current="page"`, itens `a href` ou botão (`onNavigate`), um indicador por item (contagem, contagem de alerta ou ponto) e ações à direita. O que não cabe vai para o menu "Mais" (medido com `ResizeObserver`, sem rolagem) e o item ativo nunca fica escondido. No celular a faixa some: o título do cabeçalho do `AppShell` vira o menu de seções e as ações (`mobileActions`) vão para o cabeçalho, via `useShellHeader` (que passa a aceitar `title` como `ReactNode`). Origem: a faixa de abas do Planner (Central de Trabalho).

### 3.8.3 — 23/11/2026

- §10.5 **Select dentro de `<label>`**: o clique numa opção (e em "Adicionar …") sai cancelado; antes, num `<label>` em volta do `Select`, o navegador reativava o gatilho e o painel reabria logo depois de escolher, com o destaque ainda na opção anterior.

### 3.8.2 — 23/11/2026

- §10.9 **Filtro em memória (`matchesFilters`)**: data e hora (`Date` e ISO com `Z` ou `±hh:mm`) viram o dia em America/Sao_Paulo, o mesmo fuso do "hoje"; antes saíam em UTC e um registro das 22:30 de 10/11 (01:30Z de 11/11) não aparecia em "hoje", "entre" ou "este mês" nas viradas. Só dia (`AAAA-MM-DD`) e hora sem fuso mantêm o dia escrito.
- §10.9 **"Diferente de" em número inclui os vazios**, como "diferente de" e "não contém" em texto e "não é nenhum de" em escolha; igual, comparações e "entre" continuam excluindo os vazios.

### 3.8.1 — 23/11/2026

- §10.9 **`view.fit` sem sobra**: coluna que chega ao mínimo (`fitMinimum`, 72 px ou 65%) não cede mais, e o que ela deixa de encolher sai das outras. Antes as larguras eram proporcionais sem considerar o mínimo, e com colunas estreitas (80–100 px) a linha passava uns 5 px da largura visível, acendendo a barra do `stickyScrollbar` à toa. O fator de encolhimento agora é o menor entre os de cada conjunto de colunas que encolhe (CSS puro, sem medir no JS).
- §10.9.1 **Desafixar** devolve a coluna à posição da ordem padrão entre as que rolam, em vez de deixá-la logo depois do bloco fixo. Visões salvas continuam valendo (só a ação mudou).

### 3.8.0 — 18/11/2026

- §10.9.1 **Agrupar no servidor**: `RowGroup` com `count`, `more`, `loading` e `error`; `TableGroups` controlado (`open`, `onToggle`) e com carga por grupo (`onLoadMore`, `onRetry`, `scrollRoot`, `emptyGroup`). Sem as props novas, o agrupamento em memória continua igual. Vitrine: grupos com "servidor" falso (páginas de 20, atraso e uma falha simulada).

### 3.7.0 — 18/11/2026

- §10.9 `view.fit` no `Table`: colunas que encolhem para caber (largura da visão como teto, mínimo de 65% com piso de 72 px, texto com reticências); fixas não encolhem. `viewLayout` aceita `fit` e devolve `fitting`; `fitMinimum`, `FIT_FROM`, `FIT_MIN_RATIO` e `FIT_MIN_PX` exportados.
- §10.9 `stickyScrollbar` no `Table`: barra de rolagem horizontal presa ao pé da tela, sincronizada com a da tabela.
- §10.9 `loadingContent` no `Table`: nó no lugar das linhas-esqueleto na primeira carga; na recarga as linhas ficam na tela.
- `virtual`: trocar a densidade remede as linhas (as alturas guardadas recomeçam da estimativa nova).
- Correção do `virtual` com `view` e sem `stickyHeader`/`fill`: a janela usava a área de rolagem horizontal da própria tabela (o `overflow-x: auto` faz o `overflow-y` calculado virar `auto`) e desenhava a lista inteira. Agora a área própria só vale com `stickyHeader`/`fill` acima de 820 px; senão rola no primeiro ancestral que rola.

### 3.6.0 — 18/11/2026

- `Sparkline` ganha área em gradiente vertical do tom (35% de opacidade no topo, 0 na base) e ponto no último valor; `area={false}` deixa só a linha e o ponto. O id do gradiente é único por instância.
- `StatCard` ganha `deltaPlacement="top"` (selo no canto superior direito, na linha do rótulo; padrão `value` mantém o selo ao lado do valor) e `trendArea` (repassa `area` à sparkline).
- Componente novo `ProgressRing`: anel SVG de progresso (`value` 0–1, `tone` action/ok/warn/danger, `size` 150, `label`, `caption`), trilha na cor de borda, ponta redonda, `role="img"` e `aria-label`; só tokens, claro e escuro.

### 3.5.0 — 18/11/2026

- §10.9.7 **`LookupCell`**, **`RecordOpenProvider`** e **`useRecordOpener`** no `@betinhos-executive-service/ui`: célula de lookup clicável com link sutil, abertura sem navegar, Enter e espaço pelo teclado e callback `onOpenRecord(tabela, id)`. O app registra o abridor uma vez; sem destino, id ou permissão a célula vira texto. Regra obrigatória em listas de registros.

### 3.4.0 — 18/11/2026

- Token novo `color.semantic.border-strong` (claro `#cbd5e1`, escuro `#434f68`): contorno de card de KPI e de alerta.
- StatCard usa `border-strong`; AlertCard ganha `border-strong` e `shadow.card`.

### 3.3.0 — 18/11/2026

- Token novo `shadow.card` (claro e escuro): sombra em duas camadas para card de KPI.
- StatCard mais legível sobre o canvas: contorno mais firme, `shadow.card` e rótulo/legenda com 35% de `text-primary` sobre `text-secondary`.

### 3.2.0 — 18/11/2026

- §2.3 **Tema escuro** opt-in: `data-theme="dark"` força, `data-theme="auto"` segue o sistema; sem atributo, nada muda. Mesmos papéis semânticos, com contraste AA nos dois temas validado pelo `npm run check`.
- Tokens novos: `color.semantic.on-solid` (texto sobre cor cheia) e `component.shell.*` (fundo, hover, texto e texto suave da sidebar).
- Componentes passam a usar `on-solid` e `component.shell.*` no lugar de branco/`surface` fixos; o mês do DateTile fica sem opacidade (no vencido o contraste era 4,43).
- Vitrine com seletor Claro/Escuro/Sistema.

### 3.1.1 — 18/11/2026

- `StatCard`: o valor volta ao tamanho do card de KPI antigo do dashboard (`17cqi`, de 17 a 26 px; 26 px no card de 1/6 a 1440 px). Na 3.1.0 ficava em `11.5cqi` (~18 px) e sobrava espaço no card.

### 3.1.0 — 17/11/2026

- §10.7 **`StatCard`, `DeltaBadge`, `Sparkline` e `AlertCard`** no `@betinhos-executive-service/ui`, trazidos do dashboard do Sistema: selo de variação colorido pelo que é favorável (com "favorável/desfavorável" para o leitor de tela), frase de apoio, barra de meta com rótulo e total, sparkline em SVG puro na base, "s/dado", carregando e drill-down com o card inteiro clicável (chevron de 28 px). Subgrid de 4 trilhas e valor em `cqi` sem cortar.
- `Progress` ganha `valueLabel`, que troca a porcentagem do cabeçalho por outro texto (ex.: o total da meta).
- `MetricCard` fica obsoleto (`@deprecated`): use `StatCard` com `icon` e `tone`.

### 3.0.0 — 17/11/2026

- §10.9.1 **Lixeira das visões pessoais com confirmação**: a lixeira de cada item de "Minhas" abre o diálogo "Excluir esta visão?" (o mesmo do "Excluir visão…") e só exclui ao confirmar. Sai o toast com "Desfazer" e a exclusão adiada de 6 s.
- **Quebra de compatibilidade** em `@betinhos-executive-service/ui`: `TableViewState.discard(id)` (`{ undo, done }`) dá lugar a `TableViewState.removeView(id): Promise<void>`, que exclui na hora; o `useTableView` já entrega a nova. Adaptador próprio que implementava `discard` deve trocar por `removeView` (excluir a visão `id` e, se era a ativa, voltar à padrão); sem `removeView` a lixeira não aparece e a visão pessoal segue pelo "Excluir visão…".

### 2.0.3 — 17/11/2026

- `ViewBar`: visão padrão ou pública alterada ganha "Salvar como minha…", que abre Nova visão com o nome "<visão> (minha)" e cria uma visão pessoal sem tocar na original. "Salvar como…" passa a se chamar "Nova visão…".

### 2.0.2 — 17/11/2026

- `Table` com visão: arrastar o cabeçalho para mudar a posição usa o arraste nativo, como na Geral do shell. O título fica no lugar (antes a coluna ficava sem título), uma linha de 2 px na cor de ação marca onde ela entra e a visão é gravada uma vez, ao soltar; antes cada troca de lugar renderizava a tabela e gravava a visão.

### 2.0.1 — 17/11/2026

- `Table` com visão: arrastar a alça de largura muda só o estilo da tabela (um quadro por vez) e grava a visão uma vez, ao soltar; antes cada movimento renderizava a lista inteira. Esc devolve a largura de antes, o cursor de redimensionar vale na página inteira sem selecionar texto e a alça ativa fica na cor de ação.

### 2.0.0 — 16/11/2026

- §10.9.2 e §11.2 **Sem faixa de chips de filtros ativos**: o `ViewBar` deixa de mostrar, acima da tabela, os chips ("Status de Operação: Requer Análise ×") e o "Limpar filtros". O filtro ativo continua visível no número do botão "Filtros" e no indicador do título da coluna; limpar passa pelo "Limpar" do painel ou pelo "Limpar filtro" do menu da coluna.
- **Quebra de compatibilidade** em `@betinhos-executive-service/ui`: saem o export `FilterChips` (e `FilterChipsProps`), a prop `filters.notApplied` do `ViewBar` (só alimentava o alerta "não aplicado" dos chips), a constante `COLUMN_FILTER_EVENT` (o chip a disparava para reabrir o painel da coluna; a `Table` deixa de ouvi-la) e o CSS `.bt-chips`/`.bt-chip*`. Quem usava `FilterChips` direto deve remover o uso; quem passava `notApplied` deve apenas tirar a prop; quem ouvia `COLUMN_FILTER_EVENT` deve tirar o ouvinte.

### 1.35.4 — 16/11/2026

- §10.9.2 **Seletor de campo e editores do painel "Filtros" sem scroll lateral**: as listas do popover e do Sheet usam trilha `minmax(0, 1fr)` e o nome do campo quebra linha (`overflow-wrap: anywhere`) em vez de alargar a lista; a relação ("Outros campos") ocupa no máximo 45% da linha e também quebra. O mesmo vale para o checklist de valores e os atalhos de data. A lista só rola na vertical.

### 1.35.3 — 16/11/2026

- §10.9.2 **Condição só leitura no painel "Filtros"**: o texto quebra linha e aparece inteiro, sem reticências; no celular (≤ 820px) o cadeado, "só leitura" e o × ficam alinhados ao topo.
- §10.9.2 **"Limpar" no rodapé do painel** fica desabilitado quando o rascunho não tem condição do usuário (as só leitura não contam, porque "Limpar" não as remove).

### 1.35.2 — 16/11/2026

- §10.9.2 **Esc nos editores do painel "Filtros" no celular**: o Esc no seletor de campo ou no editor de valor (Sheet) fecha só ele. Antes o Chrome cancelava também o Sheet do painel, que pedia "Descartar alterações?".

### 1.35.1 — 16/11/2026

- §10.9.2 **Painel "Filtros" no celular**: o seletor de campo e o editor de valor (Sheet) recebem o foco no primeiro controle depois que o Sheet abre (antes ficava no X, e o que se digitava se perdia); o Esc com o foco no X do Sheet fecha só ele, sem fechar o painel embaixo. A caixa da condição deixa ⋯ e × ao lado do campo e põe operador e valor juntos na linha de baixo, com a largura toda.

### 1.35.0 — 16/11/2026

- §10.9.2 **Painel "Filtros" em lista única**: sem as abas "Por coluna" e "Avançado"; todas as condições numa lista, cada uma como frase com campo, operador e valor editáveis, conectores "Onde"/"e"/"ou" à esquerda, grupo de um nível ("+ Adicionar grupo", "Colocar num grupo"), seletor de campo com busca ("Colunas da tabela" e "Outros campos"), condições só leitura da visão com "Sempre" (`locked`/`onRemoveLocked`, `removable: false` tira o × de uma), aviso "Filtros diferentes da visão salva · Restaurar" (`saved`) e primário "Mostrar N <noun>" (`noun`). Props novas opcionais; `initialTab` e `FiltersPanelTab` ficam exportados sem efeito (`@deprecated`). Funções puras novas: `toPanelList`, `fromPanelList` e `QUICK_OPS`. O formato gravado (`TableFilters`) não muda. A `ViewBar` repassa `locked`, `onRemoveLocked` e `noun` em `filters` e calcula `saved` da visão ativa; o texto do chip de filtro avançado só abre o painel.

### 1.34.1 — 16/11/2026

- §10.9.3 **Checkbox de seleção centrado na linha**: no `styles.css` o `choice.css` entra depois do `table.css`, e `.bt-choice` (altura mínima de 24 px, alinhado ao topo) vencia `.bt-table__check`; o quadrado de 18 px ficava 3 px acima do centro em toda tabela com seleção, no cabeçalho e nas linhas. A regra da tabela passa a `.bt-choice.bt-table__check` e vence pela especificidade, sem depender da ordem dos arquivos.

### 1.34.0 — 13/11/2026

- §10.9.1/§10.9.2 **Agrupar no menu do título**: com `view.groupable`, o título das colunas de escolha, relação, Sim/Não e data (entre os campos de `quickFilters.fields`) oferece "Agrupar por esta coluna" (data: "Agrupar por mês" e "Agrupar por ano") e, na coluna agrupada, "Desagrupar". A escolha vai na visão (`config.group`), como no painel Colunas, que continua com a seção "Agrupar por" (com todos os grupos fechados não há cabeçalho de coluna à vista). Sem `view.groupable` nada muda: lista que não desenha `TableGroups` não oferece agrupar.

### 1.33.0 — 13/11/2026

- §10.9.1 **Seleção automática nos grupos**: o `TableGroups` passa ao `Table` de cada grupo aberto `selection.all` (a lista agrupada) e `selection.scope` (as linhas do grupo). Só herda a tabela cujas linhas são as do grupo (uma tabela de outras linhas ali dentro não). A tela só passa `selected` e `onChange`; antes, esquecer o `scope` fazia o cabeçalho de um grupo marcar todos, sem erro de tipo. Valores passados à mão continuam valendo.

### 1.32.0 — 13/11/2026

- §10.9.1 e §10.9.6 **Reserva mínima da seleção**: a reserva passa a ser só "✕" + o maior contador plausível; as ações `inline` saem da conta dos fixos (`planFit` sem degraus da seleção; `FitInput.selection = { counter }`; `FitPlan.flex` no lugar de `selectionSpace`/`searchWidth`/`lupaIdle`). Na vitrine (viewport, 0 e 3 linhas iguais), Auditoria volta a ir para o ⋮ em ≤ 879 px e Densidade em ≤ 832 px (1.28.0: 987/940), Colunas não sai mais no desktop (1.28.0: ≤ 893), e o texto de Colunas/Filtros/Auditoria e da principal sai 108 px mais tarde que na 1.27.2/1.28.0 (≤ 1211 e ≤ 997).
- §10.9.1 **A sobra vai para a busca**: nova `fitZone` reparte a zona entre seleção e busca. O trecho da seleção abraça o conteúdo (acabou a faixa vazia tingida à direita das ações com a busca na lupa, ex.: Composição de Preço em 1024 px com 2 marcadas). Ordem com linhas marcadas: ações só ícone → busca até 96 px (`SEARCH_COMPACT`) → lupa (ações recuperam o texto se couber) → ações para o ⋮. No degrau da lupa, a lupa ocupa a sobra (`is-lupa-fill`); `is-fill` fica só para zona sem busca.
- Skill `verificar-viewbar-linha`: `medir.cjs` acusa "FAIXA VAZIA NA SELEÇÃO", mostra a largura da busca no "Estado" e mede também 900 px.

### 1.31.0 — 13/11/2026

- §10.9 `selection.scope` no `Table`: linhas que o checkbox do cabeçalho marca e desmarca sem mexer no resto da seleção. No Agrupar por, cada grupo passa `scope` = as próprias linhas; antes o cabeçalho de um grupo mostrava a seleção da lista inteira (parcial num grupo sem nada marcado) e marcava todas as linhas. Com `scope`, o checkbox se chama "Selecionar linhas do grupo".

### 1.30.0 — 13/11/2026

- §10.9.1 **Agrupar por** (um nível): `ViewConfig.group` (`ViewGroup`, `setGroup`), seção "Agrupar por" no painel Colunas (campos de `filters.fields` que agrupam; data por mês ou ano), `groupRows`/`groupableFields` (`GROUP_LIMIT`, `OTHERS_GROUP_ID`, `EMPTY_GROUP_ID`) e `TableGroups` (grupos recolhíveis, fechados de início, contagem). Vitrine: ocorrências agrupáveis.

### 1.29.0 — 13/11/2026

- §10.9.1 **Lixeira das visões pessoais**: ícone de lixeira em cada item de "Minhas" no menu de visões (e Delete no item), sem abrir a visão; exclui sem diálogo, com "Desfazer" no toast por 6 s e exclusão adiada no store. "Excluir visão…" com diálogo fica só para a visão pública (gestor). Novo `view.discard(id)` em `useTableView` (`{ undo, done }`) e `VIEW_DISCARD_DELAY_MS`.
- `MenuAction.secondary` (`{ icon, label, onSelect }`): botão de ícone na própria linha do item; Delete no item também dispara e o menu continua aberto.
- `ToastOptions.action` (`{ label, onClick }`): botão no toast (ex.: "Desfazer"); clicar roda a ação e fecha o toast.

### 1.28.0 — 13/11/2026

- §10.9.1 e §10.9.6 **Seleção antes das ferramentas**: sem espaço, Auditoria, depois Densidade, depois Colunas vão para o ⋮ antes das ações `inline` da seleção (antes era o contrário); com linhas marcadas, as ações da seleção (só ícone) ficam na linha. Nova ordem: texto da seleção → texto de Colunas/Filtros/Auditoria → texto da principal → Auditoria, Densidade e Colunas para o ⋮ → ações da seleção para o ⋮ (da direita para a esquerda) → lupa → visão compacta. O invariante continua: o que é fixo depende só da largura (a reserva da seleção já conta as ações só ícone), então as ferramentas também saem antes com 0 linhas marcadas. Na vitrine (0 linhas, viewport), Colunas passa a ir para o ⋮ abaixo de ~901 px (antes, só no celular), Densidade abaixo de ~941 (antes ~837) e Auditoria abaixo de ~989 (antes ~885); os degraus de texto não mudam. Celular (até 820 px) não muda: a seleção fica no rodapé e não reserva espaço.
- §10.9.1 **Sem vão na superfície**: com linhas marcadas e a busca na lupa (ex.: Composição de Preço em 1024 px, com `children` "18 registros" + selo), a sobra da linha ficava como vão de ~32 px entre o fio e o trecho "2 selecionadas" (a zona alinha à direita e nada esticava). Agora o trecho da seleção ocupa a sobra (`.bt-viewbar__zone.is-fill`). A skill `verificar-viewbar-linha` mede vãos com tolerância de 0,5 px entre itens consecutivos, fio na ponta, fios seguidos e item recolhido com largura, e passa a medir 1024 px.

### 1.27.2 — 13/11/2026

- §10.9.1 e §10.9.6 **Altura única na peça**: a superfície da ViewBar tem exatamente a altura do botão primário de fora (40 px no desktop, 44 px em toque/celular, pelos tokens `control-height-*`); antes, os botões internos de 40/44 px somados à borda e ao recuo deixavam a superfície mais alta (até 46–50 px) que o botão e o seletor de visão. Os itens internos ficam com a altura do controle − 2 × (borda + recuo) (34/38 px), presos com prioridade sobre o alvo de 44 px do toque; o seletor de visão fica centrado na linha. Larguras dos botões quadrados acompanham a altura e continuam medidas (`viewBarFit` sem mudança). Modo legado e rodapé `bt-selectionbar` (já com uma altura só) inalterados.

### 1.27.1 — 13/11/2026

- §10.9.1 **Busca ocupa a reserva**: sem linhas marcadas, a busca ocupa o espaço reservado à seleção (antes ficava um vão entre Auditoria e a busca, com um fio solto, e a busca espremida cortava o placeholder). Ao marcar linhas, o trecho da seleção entra antes da busca e só a busca encolhe; Colunas, Filtros, Densidade, Auditoria, ⋮, itens de `primary` e a ação principal não se movem. No degrau da lupa, a caixa volta sem seleção se couber na reserva (`planFit` devolve `lupaIdle`).
- §10.9.1 **Sem vão na superfície**: só com a lupa (celular), a superfície abraça os itens (`is-hug`) e a sobra fica fora dela; antes, a lupa ficava no meio de um bloco largo. Zona vazia não ganha fio.
- §10.9.6 **Rodapé do celular sem texto cortado**: os botões da `bt-selectionbar` são medidos; o que não cabe com o rótulo (ex.: "Copiar Serviços") vira só ícone com `title` e `aria-label`, e devolve a largura aos outros (`fitBarActions`). Vale para qualquer ação do rodapé, inclusive "Mais".

### 1.27.0 — 13/11/2026

- §10.9.1 e §10.9.6 **ViewBar em peça única** (modo de espaços nomeados): seletor de visão fora à esquerda, ação principal fora à direita e todo o resto (Colunas, Filtros, Densidade, Auditoria, seleção, busca, ⋮ e os itens secundários de `primary`) numa superfície só, com botões sem borda e fios finos entre os grupos. A busca dentro da superfície perde a caixa própria.
- `primary` se divide sozinho: o botão primário fica fora; `secondary`, `ghost` ou só ícone (ex.: Atualizar) entram na superfície depois do ⋮. Sem prop nova.
- Seleção: sai a pílula "✕ N selecionado"; entra um trecho tingido (`action` a 12%) com "✕", o contador em texto simples (peso 600) e as ações ghost (perigosa com ícone em `danger`). O contador da barra do celular também vira texto simples.
- ⋮ sem selo numérico (também no "Mais" do celular); a quantidade continua no `aria-label` e o grupo "N selecionados" continua no menu.
- `planFit` conta a moldura da superfície, os fios (como itens), o espaço até a principal e os itens secundários de `primary` (`tools`, que perdem o texto no degrau da principal). A medida usa contêineres com a classe da superfície. Modo legado (`children` sem espaços) inalterado.

### 1.26.1 — 13/11/2026

- §10.9.1 e §10.9.6 **Seletor de visão compacto**: novo último degrau do encolhimento, depois da lupa. Quando nem ele basta (ex.: celular de 390 px), o seletor de visão mostra só o ícone da visão e o chevron, com o nome no `aria-label`, no `title` e no menu; antes, o nome era cortado com reticências. Nas outras larguras nada muda; modo legado inalterado.

### 1.26.0 — 13/11/2026

- §10.9.1 e §10.9.6 **Linha de comando por prioridade**: o `ViewBar` com espaços nomeados mede a largura disponível e a largura natural de cada item (com e sem texto) e encolhe numa ordem fixa (texto da seleção, texto de Colunas/Filtros/Auditoria, texto da principal, seleção para o ⋮, Auditoria/Densidade/Colunas para o ⋮, busca vira lupa). Sempre uma linha, também no celular. Saem as container queries de 1120/580 px e o limite de 3/1 ações `inline` por largura.
- O que é fixo depende só da largura: a seleção tem espaço reservado antes da busca e cede espaço; marcar linhas não move nem esconde nada. A busca e `children` continuam na linha com seleção.
- Menu único: sai o botão "Ações ▾"; o ⋮ abre com o grupo "N selecionados" em cima e as ações da tela embaixo, com selo da quantidade de ações da seleção dentro dele. O "Mais" da barra do rodapé abre o mesmo menu.
- `primary` nunca sai da linha: aceita vários botões (ex.: Atualizar só ícone + a ação primária); sem espaço, o botão com texto vira só ícone e ganha `title`.

### 1.25.0 — 12/11/2026

- §10.9.1 Botão "Densidade das linhas" no `ViewBar` (Confortável/Compacta/Mínima; a Mínima é `density="minimal"`, linha de 32 px e célula de uma linha só), lembrado por tela no navegador. `useTableView` ganha `density` e `setDensity`; `TableView` ganha `density`, que vence a prop `density` do `Table`. Tipo `TableDensity`.

### 1.24.0 — 12/11/2026

- Novo §10.9.6 **Seleção na linha de comando**: `ViewBar` ganha `selection` (contador com limpar, ações `inline`, "Ações" com o resto, barra no rodapé do celular), `search`, `more` ("⋮ Mais ações") e `primary`, com lugares fixos que não pulam ao marcar linhas e linha que não quebra acima de 820 px. Tipos `SelectionAction` e `ViewBarSelection`; `selectionMenuActions` alimenta o clique direito com a mesma lista.
- §10.9.1 documenta os lugares fixos da linha de comando.
- `MenuAction.description`: segunda linha do item, que quebra (motivo de item desabilitado).

### 1.23.0 — 12/11/2026

- §10.1 `AppShell` ganha `version`: a versão do build vira a última linha do rodapé da sidebar e aparece também no trilho recolhido, no lugar do `BuildBadge` flutuante nos apps com shell.

### 1.22.0 — 12/11/2026

- Novo §10.9.5 **Grade editável** no `Table`: `edit` e `readOnly` na coluna, `cellStatus` na tabela (gravando, salvo, erro com "Tentar de novo"), células focáveis com setas, Enter/F2/duplo clique para editar, Tab para a próxima editável, Esc desiste. Tipos `TableCellEdit`, `TableEditorProps` e `TableCellStatus`.
- §10.9 `virtual` no `Table`: virtualização embutida a partir de 100 linhas (`VIRTUAL_FROM`), com `aria-rowcount`/`aria-rowindex`. Nova dependência `@tanstack/react-virtual`.
- §10.9 `opens` na coluna: coluna-título como link na cor da marca que abre o registro, com `selection`.
- §10.9 `view.fluid`: larguras proporcionais (`minmax(Npx, Nfr)`) para as colunas não redimensionadas; `viewLayout` devolve `minWidth`. Redimensionar parte da largura desenhada.
- Todas opcionais: quem não usa não muda nada.

### 1.21.0 — 12/11/2026

- §10.9 `columnLines` no `Table`: linha vertical entre as colunas, opcional (padrão sem linhas), com cabeçalho, alça de largura e colunas fixas acompanhando. Só acima de 820 px.
- §10.9 `density="dense"` no `Table`: liga a variante densa já descrita (linha de 44 px, cabeçalho de 32 px). Opcional; padrão `default`.
- §10.9 `stickyHeader` (com `maxHeight`) e `fill` no `Table`: cabeçalho preso ao topo com a rolagem por dentro, e altura cheia no pai com piso de 240 px e estado vazio sem rolagem. Opcionais; só acima de 820 px.

### 1.20.0 — 11/11/2026

- §10.9 `selection.all` no `Table`: em lista virtualizada, "Selecionar linhas carregadas", o intervalo do Shift e o lote do clique direito alcançam todas as linhas carregadas, não só a janela desenhada. Opcional: sem ela, vale `rows`, como antes.

### 1.19.0 — 11/11/2026

- §10.9 **Seleção de linhas** no `Table` (prop `selection`): checkbox de 40 px fixo à esquerda, cabeçalho em três estados, clique sozinho/Ctrl/⌘/Shift, Esc limpa; com seleção, abrir vai para duplo clique, Enter e o chevron; `role="grid"`, `aria-multiselectable` e `aria-selected`.
- §10.9.1 **Colunas fixas** escolhidas pelo usuário (`view.pinnable`; `pinnable` no `ViewBar`/`ColumnsPanel`): bloco contínuo à esquerda, item no menu do título e seção "Fixas" no painel, limite de 50% da largura, sem fixas até 820 px. A visão guarda `pinned: true`; `defaultPinned` na definição da coluna. Funções puras novas `pinColumn`, `unpinColumn` e `pinnedColumns`. A coluna-título passa a ser a primeira do seu bloco.
- §10.9.3: `rowActions(row, selection)` age sobre a seleção (linha fora da seleção vira a seleção).
- `scrollRef` e `afterRows` no `Table`, para rolagem infinita.
- Tudo opcional: sem as props novas, nada muda. `CONFIG_VERSION` continua 1; visões salvas antigas abrem sem fixas.

### 1.18.0 — 30/10/2026

- Feedback ao toque (`active`) em todos os componentes, inclusive no mobile: escala de 97% em botões e controles compactos, fundo `color.surface.soft` em linhas, itens e opções, fundo `color.border` e 94% em botões de ícone; sem flash cinza e sem atraso de duplo toque (`touch-feedback.css`).

### 1.17.0 — 30/10/2026

- Novo §10.9.4 **Auditoria**: botão padrão nas listas e nos drawers de registro, painel com linha do tempo por dia e "antes → depois" por campo, filtros por busca, usuário, campo e operação, paginação por "Carregar mais" e estados de permissão e de auditoria desligada.
- `@betinhos-executive-service/ui`: novos `AuditPanel`, `AuditButton` e os auxiliares `groupAuditByDay`, `filterAuditEvents`, `auditFacets` e `auditDayLabel`. O `ViewBar` ganha `onAudit` e o `Drawer` ganha `actions` (botões no cabeçalho, antes do X). Sem quebra de API.

### 1.14.0 — 23/10/2026

- Novo §10.9.3 **Menu de contexto**: clique direito na linha abre as mesmas ações da linha de comando; regra de seleção (linha fora da seleção vira a seleção), itens de um registro só desabilitados com vários, Ctrl/⌘ + clique direito mantém o menu do navegador.
- `@betinhos-executive-service/ui`: novos `ContextMenu` e `useContextMenu`, que reaproveitam o painel do `Menu`; `MenuAction` ganha `title` (dica). A `Table` ganha `rowActions` e, sem ela, oferece "Abrir" no clique direito de linha com `onRowClick`.
- `Menu`: o teclado passa a ser tratado só no painel (o gatilho só abre com ↑/↓), e Esc fecha só o menu, sem fechar o Drawer ou Dialog onde ele está. Sem mudança de API.

### 1.16.0 — 30/10/2026

- `AppShell`: `NavGroup` ganha `href` opcional (grupo-link). Com ele, o grupo vira link direto no nível dos grupos, sem acordeão, com estado ativo quando `activeId` é o id do grupo; no trilho recolhido é um link sem popover; a busca o encontra pelo rótulo. Regra em §10.1.

### 1.15.4 — 28/10/2026

- `Sheet`: o <dialog> passa de `overflow: hidden` para `overflow: clip`. Ao abrir, o showModal focava o botão Fechar com o painel ainda fora da tela (`@starting-style`) e o navegador rolava o dialog para mostrá-lo; no nível metade, o rodapé ficava no meio da tela. Sem mudança de API nem de visual.

### 1.15.3 — 28/10/2026

- §10.13 `ToastProvider` cancela o timer do toast ao fechar pelo X e no unmount. Antes o timer de 4 s disparava depois de o provider sair da tela (nos testes com jsdom, "window is not defined" depois do teardown). Sem mudança de API.

### 1.15.2 — 27/10/2026

- §10.9.1 catálogo: abrir tabela ligada ou voltar pela trilha rola a lista ao topo; o título da seção leva a tabela de destino ("Colunas de Passageiro 4 · Pessoas").

### 1.15.1 — 27/10/2026

- §10.9.1 catálogo diferencia coluna (ícone do tipo, "+") de tabela (ícone azul, "Abrir"); `ColumnCatalog.label` e `ColumnCatalogEntry.type` (`ColumnCatalogType`).
- §10.9.1 painel de colunas mais direto: seções "Na tabela" e "Ocultas", busca única que filtra e adiciona (inclusive campos das tabelas relacionadas), "Mostrar todas", ações da linha só no hover/foco, coluna oculta esmaecida, atalho tracejado para tabelas relacionadas levando o texto buscado.

### 1.15.0 — 26/10/2026

- §10.9.1 **Adicionar coluna**: o painel de colunas lista os campos da tabela e das relações N:1/1:1 (até 3 níveis), com trilha e busca; a coluna adicionada fica salva na visão e pode ser ordenada, filtrada e removida.
- §10.9.1 **Arrastar no painel**: alça vira botão com teclado (Espaço, setas, Esc), vizinhas deslizam (FLIP 150 ms), rolagem automática na borda, item arrastado destacado e anúncio em `aria-live`; cadeado na coluna fixa.
- `@betinhos-executive-service/ui`: `ColumnsPanel` e `ViewBar` ganham `catalog` (`ColumnCatalog`, `ColumnCatalogEntry`); `TableView` ganha `extraCell(rowKey, key)` e há `withExtraColumns`; `config` ganha `addColumn`, `removeColumn`, `isExtraColumn`, `EXTRA_COLUMN_PREFIX` e `label` em `ViewColumnState`; `normalizeConfig` preserva colunas `x:` com rótulo.

### Próxima versão (não publicada)

- §10.1 (App shell): ícone obrigatório em todo item e grupo da sidebar principal, coerente com a tela e distinto dos demais.

### 1.13.0 — 22/10/2026

- §10.9.2: o filtro por coluna (hot filters) passa a morar no menu do título da coluna, como no model-driven e na Geral do Sistema Betinhos: "Ordenar A→Z", "Ordenar Z→A", "Filtrar por…", "Limpar filtro" e "Ocultar coluna". "Filtrar por…" abre um painel ancorado ao título com operador, valor, "Limpar" e "Aplicar". A linha de controles sob o cabeçalho e o botão "Filtro rápido" da linha de comando saem do padrão (§10.9.1 e §11.2 ajustados).
- `@betinhos-executive-service/ui`: novos `ColumnMenu` e `ColumnFilter` (migrados da Geral); a `Table` com `view` usa o menu no título e abre o painel quando recebe `quickFilters` (prop `visible` removida); `sortBy` no modelo de visão; `useTableView` perde `quickRow`/`setQuickRow`; `ViewBar` sem o botão "Filtro rápido", e o chip de filtro ativo reabre o painel da coluna pelo evento `COLUMN_FILTER_EVENT`.
- **Quebra:** telas que liam `view.quickRow` ou passavam `visible` em `quickFilters` precisam remover isso; a Geral do Sistema Betinhos passa a importar `ColumnMenu`/`ColumnFilter` do pacote.

### 1.12.0 — 20/10/2026

- Mensagens (Alert, Toast) passam a texto em tinta (`--bt-color-text-control`, 13 px, semibold); a cor semântica fica só no ícone (16 px) e no fundo. Motivo: contraste do texto colorido sobre o tom suave abaixo de 4,5:1.
- Alert: padding 12 px × 16 px, ícone centralizado no bloco. Toast vira cartão branco com borda de 1 px `--bt-color-border`, raio `--bt-radius-lg` e sombra toast.
- `border.width.severity` (`--bt-border-width-severity`) descontinuado; continua gerado nesta versão.

### 1.11.0 — 19/10/2026

- Novo subpath `@betinhos-executive-service/ui/error-logger` (sem React): registra erros de front na tabela compartilhada `new_appmotoristaslog` com app, versão, tela, usuário e mensagem. `installErrorLogger` (window `error` em captura, inclusive falha de recurso, e `unhandledrejection`; ignora ResizeObserver), `logAppError`, `logDataverseFailure` (HTTP final e erro de rede) e `setErrorLogContext`.
- Grava por `Xrm.WebApi.createRecord` ou POST em `/api/data/v9.2/new_appmotoristaslogs`; sem contexto Dataverse (mock) não grava. Fila em localStorage com retry a cada 30 s e no evento `online`, dedupe de 60 s, até 30 logs por sessão.
- HTML único sem npm: `packages/ui/dist/error-logger.iife.js` (global `BetinhosErrorLogger`), versionado e conferido no CI.
- Sem mudança de regra ou de token.

### 1.10.1 — 19/10/2026

- `Menu`: o painel limita a altura ao espaço visível (abaixo ou acima do gatilho) e rola por dentro. Listas longas, como o seletor de visão com muitas visões, passavam da tela e os últimos itens ficavam inacessíveis.

### 1.10.0 — 18/10/2026

- §10.9.1: a visão padrão leva o nome da tela, já que o seletor de visão é o título da lista (auditoria de UX de 18/10: sete listas do Sistema Betinhos mostravam só "Visão padrão").
- `useTableView` aceita `defaultName`; sem ele, continua "Visão padrão". `buildEntries` recebe o nome como quinto argumento opcional.
- `ViewBar`: o seletor com "Alterada" ganha dica (title e `aria-label`) explicando o que difere da visão salva e onde resolver (Salvar, Salvar como, Restaurar padrão).

### 1.9.1 — 15/10/2026

- `FiltersPanel` só monta o conteúdo aberto: fechado, os editores de todos os campos pesavam na lista e duplicavam os da linha rápida.
- `ViewBar`: com filtros que a tela não conseguiu aplicar (`filters.notApplied`), os chips mostram o que está gravado, com o alerta "não aplicado", em vez de sumir.
- Primeira adoção na Geral do Sistema Betinhos.

### 1.9.0 — 15/10/2026

- §10.9.2 implementado no `@betinhos-executive-service/ui`: linha de filtro rápido na `Table` (`quickFilters`), `FiltersPanel` (abas Por coluna e Avançado, grupos E/OU até dois níveis), `FilterChips`, botões "Filtros" (com contador) e "Filtro rápido" na `ViewBar` (`filters`), hook `useTableFilters` e o modelo puro (`filtersToFetchXml`, `keywordToFetchXml`, `matchesFilters`, `readFilters`).
- Filtro rápido de número aceita operadores digitados (`>100`, `≥100`, `100..200`, `vazio`).
- Filtros vazios ficam gravados como `{}`: limpar tudo não deixa a visão "Alterada".
- Sem mudança de token.

### 1.8.0 — 15/10/2026

- Primeira versão distribuída como pacotes no GitHub Packages: `@betinhos-executive-service/tokens` (CSS e JSON dos tokens, fontes Manrope e Centabel self-hosted, símbolo da marca) e `@betinhos-executive-service/ui` (componentes React). Os apps instalam por versão, com alias `@betinhos/ui`.
- A vitrine dos componentes passa a morar neste repo (`apps/vitrine`).
- Sem mudança de regra ou de token.

### 1.7.0 — 15/10/2026

- Novo §10.9.2 **Filtros**, obrigatório em toda lista de registros: filtro rápido por coluna (linha sob o cabeçalho, controle por tipo), filtro avançado com grupos E/OU (até dois níveis) e operadores por tipo, busca por palavra-chave, chips de filtros ativos e regras de comportamento (filtrar na fonte, URL, visão "Alterada").
- §10.9.1 e §11.2: botão "Filtro rápido" e a faixa de chips entram na anatomia da página de lista.
- Sem tokens novos.
- A fonte oficial passa a ser o repo `design-system-betinhos` (pasta `vscode/Design System Betinhos`); o Módulo Qualidade vira consumidor, com cópia sincronizada do `design-tokens.css`.
- Decisões aprovadas por Renan em 15/10/2026 (Sistema Betinhos).

### 1.6.0 — 15/10/2026

- Novo §10.9.1 **Visões e colunas**, obrigatório em toda lista de registros: seletor de visão como título, visões pessoais e públicas (só gestor publica), visão padrão em código, painel de colunas (mostrar/ocultar, reordenar), arraste e largura no cabeçalho com alternativa por teclado, e o que a visão guarda.
- §10.2 e §11.2: página de lista deixa de usar `PageHeader`. Sem título em Centabel, descrição ou KPIs: linha de comando com o seletor de visão e a tabela logo abaixo, no estilo do grid nativo do model-driven.
- Sem tokens novos: o seletor usa `heading.2`.
- Decisões aprovadas por Renan em 15/10/2026 (Sistema Betinhos).

### 1.5.1 — 14/10/2026

- §10.2.2: a barra de filtros ganha margem inferior de 12 px antes do conteúdo (igual à barra utilitária) e o grupo `start` ocupa a linha disponível. Antes, a barra colava no conteúdo e os selects caíam para a linha de baixo em todas as telas; o `PageToolbar` do `@betinhos/ui` passa a aplicar as duas regras.
- Correção aprovada por Renan em 14/10/2026 (Sistema Betinhos).

### 1.5.0 — 08/10/2026

- Novo token `component.table.row-dense` (44 px, CSS `--bt-table-row-dense`) para a variante **Densa** de linha de tabela em grades operacionais editáveis (§5.2 e §10.9): cabeçalho 32 px, alvos touch continuam 44 px.
- §10.2.2: em grades operacionais com comandos sempre visíveis, a ação primária da lista (ex.: "Criar serviço") pode ficar na barra de comandos, desde que seja a única primária da página.
- Decisões aprovadas por Renan em 08/10/2026 para a tela Geral do Sistema Betinhos.

### 1.4.0 — 05/10/2026

- O header passa a pertencer à página: `PageHeader` ganha os slots `breadcrumb`, `meta` e `children`, e o shell não tem header no desktop.
- Novo `PageToolbar` com as variantes `utility` (§10.2.1) e `filters` (§10.2.2).
- Header mobile do shell aceita ações da tela via `useShellHeader`.
- Novos tokens: `layout.page-header-min-height.desktop` (72 px), `layout.page-header-min-height.mobile` (68 px), `layout.toolbar-min-height` (40 px) e `layout.mobile-header-height` (62 px).

### 1.3.0 — 02/10/2026

- Título de página passa a usar Centabel Book (`font.family.display`, `typography.heading-page`), de 28 a 40 px, com traço de 0,5 px para dar peso; o resto da interface segue em Manrope.
- Paleta de status simplificada para cinco estados em pares: `color.success` passa a `#147A4B` e `color.warning` a `#856000`, que servem de texto e de ícone.
- `color.text.control` passa a valer o mesmo que `color.text.primary`.
- Roxo, laranja, `green.600`, `amber.700`, `color.text.control` e `color.text.tertiary` ficam obsoletos; continuam gerados nesta versão.
- Adiciona as cores do Manual de Uso da Marca (`marca.azul`, `marca.dourado`, `marca.preto`) e as regras de uso do logotipo.
- Componentes novos consomem apenas tokens semânticos.

### 1.2.0 — 16/07/2026

- Torna obrigatório o versionamento automático `v0.0.0 dd/mm/yyyy` em todos os apps.
- Exige versão sempre visível, extremamente sutil e sem bloquear interação.
- Exige incremento de PATCH e atualização de data em cada `npm run dev` e `npm run push`.

### 1.1.2 — 16/07/2026

- Documenta sidebar desktop recolhível com trilho de ícones acessível.
- Define barra utilitária de ambiente e agrupamento explícito de ações de cabeçalho para evitar empilhamento indevido.

### 1.1.1 — 15/07/2026

- Obriga toda resposta de IA sobre design, UI ou UX a iniciar exatamente com `DESIGN CONTEXTO`.
- Bloqueia a validação do design system quando o protocolo de resposta estiver ausente ou divergente.

### 1.1.0 — 15/07/2026

- Define descoberta obrigatória do design system a partir de repos filhos.
- Torna `design-tokens.json` fonte única de valores.
- Declara tema light-only e proíbe dark mode sem aprovação.
- Torna `#FCFCFB` superfície normativa de listas, campos, buscas e cabeçalhos.
- Elimina intervalos ambíguos nas alturas de controles.
- Adiciona tokens de tipografia, componente, layout, borda, ícone, opacidade, z-index e shadow.
- Adiciona geração, validação e publicação automática no diretório pai.
- Gera no próprio documento um snapshot CSS completo para uso seguro por IAs sem arquivos auxiliares.

### 1.0.0 — 15/07/2026

- Extração da identidade visual real do Módulo Qualidade.
- Fundação de cor, tipografia, spacing, radius, shadow, ícones e motion.
- Especificação de componentes e padrões responsivos.
- Diretrizes para web, Power Apps, Power BI, apresentações, e-mail e impresso.
- Contrato completo para geração por IA.
- Governança, versionamento, acessibilidade e fluxo de adoção.
