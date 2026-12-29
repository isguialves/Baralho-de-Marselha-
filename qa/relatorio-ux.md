# Relatório Contínuo de UI/UX & QA — Lâmina

- **Status:** Ativo (`auto-fix-commit-deploy`)
- **Gatilho:** A cada nova versão do app (`package.json`)
- **Última versão auditada:** `1.6.4`
- **URL ao vivo:** https://tarot-marselha-235509306814.us-west2.run.app
- **Comandos no chat:**
  - `/testeparar` — pausa o testador e retorna o relatório completo de tudo o que foi feito.
  - `/testeexecutar` — retoma a auditoria e correções exatamente do próximo item em `qa/state.json`.

## Diretrizes Internacionais Verificadas
1. **WCAG 2.2 AA** — contraste de texto/botões (temas Escuro Editorial e Claro Pergaminho), rótulos `aria-label`, foco visível, navegação por teclado e respeito a `prefers-reduced-motion`.
2. **10 Heurísticas de Nielsen** — feedback de estado, prevenção de erros, consistência, clareza de rótulos e estados vazios.
3. **iOS HIG / Material 3** — alvos de toque mínimos (`>= 44×44 px`), `safe-area-inset-*`, ausência de sobreposição com a barra inferior flutuante e rolagem fluida.
4. **Qualidade Técnica** — ausência de overflow horizontal (`390×844` e `1280×800`), build limpo, console sem erros e integridade de ativos.

## Fila de Auditoria (8/8 concluídos)
- [x] Home / Leitura: Carta do Dia (Tarot, Cigano, Prism) e seletor de baralho
- [x] Fluxo de tiragem: configuração, embaralhar/virar, layout de mesa e cartas predominantes
- [x] Modal 3D (`CardInspectModal`): contraste, fechamento acima da barra inferior, áudio 8D e mudo
- [x] Análise com IA: login + consentimento (10/dia), resumo no topo, conclusão destacada e TTS feminino/masculino
- [x] Exportação para Instagram Stories (Marselha, Lilifer, Lenormand, Prism + síntese IA)
- [x] Baralho (`DeckExplorer`): alinhamento do seletor de 4 baralhos, filtros e busca vazia
- [x] Diário (`JournalView`): tags de baralho, atualização com IA, exclusão e exportação
- [x] Estudos (`StudyView`) e Conta (`AccountView`): arquivos offline, créditos dos 4 baralhos e reset do app

## Histórico de Rodadas

### Rodada 1 — v1.6.3 (29/12/2026)
- **Itens auditados:** Home / Carta do Dia, `ReadingHub`, controles dos seletores de baralho, `TtsReaderBar` e `MarkdownView`.
- **Correções aplicadas automaticamente:**
  1. **Cache desatualizado (Baixo):** `DailyCardWidget.jsx` atualizado de `?v=len1` para `?v=len3`.
  2. **Alvo de toque reduzido (Médio · iOS HIG / Material 3):** `.tts-stop-btn` ampliado de `32×32 px` para `40×40 px`; `.daily-mode-switcher` e `.deck-explorer-switcher` receberam `min-height: 40px` / `42px`.
  3. **Foco por teclado (Médio · WCAG 2.2 AA):** adicionados anéis `:focus-visible` dourados em `.tts-voice-btn`, `.tts-play-btn`, `.tts-stop-btn` e `.ai-synthesis-copy-btn`.

### Rodada 2 — v1.6.4 (29/12/2026)
- **Itens auditados:** Modal 3D, Análise com IA & TTS, Stories, Baralho (`DeckExplorer`), Diário (`JournalView`), Estudos (`StudyView`) e Conta (`AccountView`).
- **Correções aplicadas automaticamente:**
  1. **Foco por teclado global (Médio · WCAG 2.2 AA):** anéis `:focus-visible` dourados estendidos para `.ed-segmented-btn`, `.color-filter-chip`, `.circle-btn` e `.mobile-nav-item`.
- **Verificações aprovadas:**
  - Todos os modais (`CardInspectModal`, `StoryShareModal`, `DeckPickerSheet`, `AiConsentModal`) renderizam via portal acima da barra inferior (`z-index: 140`).
  - Semântica acessível (`role="tablist"`, `role="tab"`, `role="radiogroup"`, `role="progressbar"`, `role="alert"`, `aria-label`) presente em todos os 6 fluxos.
  - Imagem decorativa de avatar em `AccountView.jsx` usa `alt=""` corretamente.
