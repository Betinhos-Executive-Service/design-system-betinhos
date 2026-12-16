// Trava de área segura, altura e teclado (DESIGN_SYSTEM.md, "Área segura, altura e teclado (iOS)").
// Uso, no stylelint.config.cjs do app: module.exports = { extends: ['@betinhos-executive-service/ui/stylelint-area-segura'] }
// Só regras nativas do stylelint (>= 15), sem plugin.
const ALTURA_DE_TELA = '/(^|[^\\w.-])100[dsl]?vh\\b/'
const AREA_SEGURA = '/\\benv\\(\\s*safe-area-inset/'

module.exports = {
  rules: {
    'declaration-property-value-disallowed-list': [
      { '/.*/': [ALTURA_DE_TELA, AREA_SEGURA] },
      { message: (propriedade, valor) => `${propriedade}: ${valor} — use var(--bt-tela-h), var(--bt-tela-visivel-h) e var(--bt-safe-top|right|bottom|left) (Design System, área segura).` },
    ],
  },
  // O arquivo de tokens é o único lugar onde 100vh e env(safe-area-inset-*) podem existir.
  overrides: [
    { files: ['**/design-tokens.css', '**/tokens/design-tokens.css'], rules: { 'declaration-property-value-disallowed-list': null } },
  ],
}
